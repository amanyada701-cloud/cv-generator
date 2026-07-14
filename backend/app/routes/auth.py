from datetime import datetime, timedelta
from uuid import uuid4
from flask import Blueprint, current_app, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from database import db
from app.models import User, ActivityLog

auth_bp = Blueprint('auth', __name__)
LOCKOUT_THRESHOLD = 5
LOCKOUT_DURATION = timedelta(minutes=15)


def _normalize_email(email):
    return (email or '').strip().lower()


def record_audit(user_id, action, details=None):
    log = ActivityLog(user_id=user_id, action=action, details=details)
    db.session.add(log)


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = (data.get('name') or '').strip()
    email = _normalize_email(data.get('email'))
    password = data.get('password') or ''

    if not name or not email or not password:
        return jsonify({'error': 'name, email, and password are required'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already registered'}), 400

    user = User(
        name=name,
        email=email,
        password=generate_password_hash(password),
        role='user',
        is_verified=False,
        verification_token=uuid4().hex,
    )
    db.session.add(user)
    db.session.commit()

    record_audit(user.id, 'register', f'User registered with email {email}')
    db.session.commit()

    access_token = create_access_token(identity=str(user.id), fresh=True)
    refresh_token = create_refresh_token(identity=str(user.id))
    return jsonify({
        'access_token': access_token,
        'refresh_token': refresh_token,
        'user': {'id': user.id, 'name': user.name, 'email': user.email, 'role': user.role, 'is_verified': user.is_verified},
        'verification_token': user.verification_token,
    }), 201


@auth_bp.route('/verify-email', methods=['POST'])
def verify_email():
    data = request.get_json() or {}
    token = (data.get('token') or '').strip()
    if not token:
        return jsonify({'error': 'Verification token is required'}), 400

    user = User.query.filter_by(verification_token=token).first()
    if not user:
        return jsonify({'error': 'Invalid verification token'}), 404

    user.is_verified = True
    user.verification_token = None
    db.session.commit()
    return jsonify({'message': 'Email verified successfully'})


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = _normalize_email(data.get('email'))
    password = data.get('password') or ''

    if not email or not password:
        return jsonify({'error': 'email and password are required'}), 400

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'error': 'Invalid credentials'}), 401

    if user.locked_until and user.locked_until > datetime.utcnow():
        return jsonify({'error': 'Account temporarily locked due to multiple failed attempts'}), 403

    if not check_password_hash(user.password, password):
        user.failed_login_attempts += 1
        if user.failed_login_attempts >= LOCKOUT_THRESHOLD:
            user.locked_until = datetime.utcnow() + LOCKOUT_DURATION
            record_audit(user.id, 'account_locked', 'Too many failed login attempts')
        db.session.commit()
        return jsonify({'error': 'Invalid credentials'}), 401

    user.failed_login_attempts = 0
    user.locked_until = None
    db.session.commit()
    record_audit(user.id, 'login', 'User logged in successfully')
    db.session.commit()

    access_token = create_access_token(identity=str(user.id), fresh=True)
    refresh_token = create_refresh_token(identity=str(user.id))
    return jsonify({
        'access_token': access_token,
        'refresh_token': refresh_token,
        'user': {'id': user.id, 'name': user.name, 'email': user.email, 'role': user.role, 'is_verified': user.is_verified},
    })


@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    access_token = create_access_token(identity=str(user.id), fresh=False)
    return jsonify({'access_token': access_token, 'user': {'id': user.id, 'name': user.name, 'email': user.email, 'role': user.role, 'is_verified': user.is_verified}})


@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    return jsonify({'message': 'Logged out successfully'})


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json() or {}
    email = _normalize_email(data.get('email'))
    if not email:
        return jsonify({'error': 'email is required'}), 400

    user = User.query.filter_by(email=email).first()
    if user:
        otp_code = f'{(datetime.utcnow().microsecond % 900000) + 100000:06d}'
        user.reset_code = otp_code
        user.reset_code_expires_at = datetime.utcnow() + timedelta(minutes=15)
        db.session.commit()
        if current_app.config.get('TESTING'):
            return jsonify({'message': 'Reset code generated', 'reset_code': otp_code})

    return jsonify({'message': 'If an account exists for that email, reset instructions were sent.'})


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json() or {}
    email = _normalize_email(data.get('email'))
    otp_code = (data.get('otp') or '').strip()
    password = data.get('password') or ''

    if not email or not otp_code or not password:
        return jsonify({'error': 'email, otp, and password are required'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.reset_code or not user.reset_code_expires_at:
        return jsonify({'error': 'Invalid reset request'}), 400

    if user.reset_code_expires_at < datetime.utcnow() or user.reset_code != otp_code:
        return jsonify({'error': 'Invalid or expired reset code'}), 400

    user.password = generate_password_hash(password)
    user.reset_code = None
    user.reset_code_expires_at = None
    db.session.commit()
    return jsonify({'message': 'Password reset successfully'})


@auth_bp.route('/google', methods=['POST'])
def google_login():
    data = request.get_json() or {}
    email = _normalize_email(data.get('email'))
    name = (data.get('name') or 'Google User').strip()
    if not email:
        return jsonify({'error': 'email is required'}), 400

    user = User.query.filter_by(email=email).first()
    if not user:
        user = User(
            name=name,
            email=email,
            password=generate_password_hash(uuid4().hex),
            role='user',
            is_verified=True,
            verification_token=None,
        )
        db.session.add(user)
        db.session.commit()

    user.is_verified = True
    user.name = name if name else user.name
    db.session.commit()

    access_token = create_access_token(identity=str(user.id), fresh=True)
    refresh_token = create_refresh_token(identity=str(user.id))
    return jsonify({
        'access_token': access_token,
        'refresh_token': refresh_token,
        'user': {'id': user.id, 'name': user.name, 'email': user.email, 'role': user.role, 'is_verified': user.is_verified},
    })
