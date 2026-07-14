import os
import re
from io import BytesIO
from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from uuid import uuid4
import qrcode
from app.models import User, Resume, Portfolio, PortfolioView, AnalyticsEvent, ActivityLog

user_bp = Blueprint('user', __name__)

@user_bp.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({
        'id': user.id,
        'name': user.name,
        'email': user.email,
        'profile_image': user.profile_image,
        'created_at': user.created_at.isoformat()
    })

@user_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    data = request.get_json() or {}
    user.name = data.get('name', user.name)
    user.profile_image = data.get('profile_image', user.profile_image)
    db.session.commit()

    return jsonify({'message': 'Profile updated successfully'})

@user_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def dashboard():
    user_id = int(get_jwt_identity())
    resume_count = Resume.query.filter_by(user_id=user_id).count()
    recent_resumes = Resume.query.filter_by(user_id=user_id).order_by(Resume.created_at.desc()).limit(5).all()
    portfolio = Portfolio.query.filter_by(user_id=user_id).first()
    views_query = PortfolioView.query.filter_by(portfolio_id=portfolio.id).all() if portfolio else []
    view_stats = [{
        'date': view.viewed_at.strftime('%Y-%m-%d'),
        'views': 1,
    } for view in views_query]

    event_count = AnalyticsEvent.query.filter_by(user_id=user_id, event_type='resume_view').count()
    average_score = Resume.query.filter_by(user_id=user_id).with_entities(db.func.avg(Resume.score)).scalar() or 0

    data = [
        {'id': resume.id, 'title': resume.title, 'score': resume.score, 'created_at': resume.created_at.isoformat()}
        for resume in recent_resumes
    ]
    return jsonify({
        'total_resumes': resume_count,
        'recent_resumes': data,
        'completion_percentage': 45,
        'resume_score': int(average_score),
        'profile_strength': 62,
        'portfolio_views': len(views_query),
        'view_statistics': view_stats,
        'resume_view_events': event_count,
    })

@user_bp.route('/portfolio', methods=['GET'])
@jwt_required()
def get_portfolio():
    user_id = int(get_jwt_identity())
    portfolio = Portfolio.query.filter_by(user_id=user_id).first()
    if not portfolio:
        return jsonify({'public_url': None, 'view_count': 0})

    view_count = PortfolioView.query.filter_by(portfolio_id=portfolio.id).count()
    return jsonify({'public_url': portfolio.public_url, 'view_count': view_count})


@user_bp.route('/portfolio', methods=['POST'])
@jwt_required()
def create_portfolio():
    user_id = int(get_jwt_identity())
    portfolio = Portfolio.query.filter_by(user_id=user_id).first()
    if not portfolio:
        public_url = f'user-{user_id}-{uuid4().hex[:10]}'
        portfolio = Portfolio(user_id=user_id, public_url=public_url)
        db.session.add(portfolio)
        db.session.commit()

    view_count = PortfolioView.query.filter_by(portfolio_id=portfolio.id).count()
    return jsonify({'public_url': portfolio.public_url, 'view_count': view_count})


@user_bp.route('/portfolio/qr', methods=['GET'])
@jwt_required()
def portfolio_qr():
    user_id = int(get_jwt_identity())
    portfolio = Portfolio.query.filter_by(user_id=user_id).first()
    if not portfolio:
        return jsonify({'error': 'Portfolio not created'}), 404

    upload_dir = os.path.join(os.getcwd(), 'uploads', 'qr')
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f'portfolio-{portfolio.public_url}.png')
    qr = qrcode.QRCode(box_size=8, border=2)
    qr.add_data(f'{request.host_url.rstrip("/")}/portfolio/{portfolio.public_url}')
    qr.make(fit=True)
    img = qr.make_image(fill_color='black', back_color='white')
    img.save(file_path)
    return send_file(file_path, mimetype='image/png', as_attachment=True, download_name='portfolio-qr.png')


@user_bp.route('/resume/qr', methods=['GET'])
@jwt_required()
def resume_qr():
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(user_id=user_id).order_by(Resume.created_at.desc()).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    portfolio = Portfolio.query.filter_by(user_id=user_id).first()
    if not portfolio:
        return jsonify({'error': 'Portfolio not created'}), 404

    upload_dir = os.path.join(os.getcwd(), 'uploads', 'qr')
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f'resume-{resume.id}.png')
    qr = qrcode.QRCode(box_size=8, border=2)
    qr.add_data(f'{request.host_url.rstrip("/")}/portfolio/{portfolio.public_url}')
    qr.make(fit=True)
    img = qr.make_image(fill_color='black', back_color='white')
    img.save(file_path)
    return send_file(file_path, mimetype='image/png', as_attachment=True, download_name='resume-qr.png')


@user_bp.route('/share-link', methods=['POST'])
@jwt_required()
def share_link():
    user_id = int(get_jwt_identity())
    portfolio = Portfolio.query.filter_by(user_id=user_id).first()
    if not portfolio:
        portfolio = Portfolio(user_id=user_id, public_url=f'user-{user_id}-{uuid4().hex[:10]}')
        db.session.add(portfolio)
        db.session.commit()

    return jsonify({'share_url': f'{request.host_url.rstrip("/")}/portfolio/{portfolio.public_url}'})


@user_bp.route('/share-link', methods=['DELETE'])
@jwt_required()
def disable_share_link():
    user_id = int(get_jwt_identity())
    portfolio = Portfolio.query.filter_by(user_id=user_id).first()
    if portfolio:
        db.session.delete(portfolio)
        db.session.commit()
    return jsonify({'message': 'Public sharing disabled'})


@user_bp.route('/activity-logs', methods=['GET'])
@jwt_required()
def get_user_activity_logs():
    user_id = int(get_jwt_identity())
    logs = ActivityLog.query.filter_by(user_id=user_id).order_by(ActivityLog.created_at.desc()).all()
    return jsonify([
        {
            'id': log.id,
            'action': log.action,
            'details': log.details,
            'created_at': log.created_at.isoformat()
        } for log in logs
    ])


@user_bp.route('/activity-logs', methods=['DELETE'])
@jwt_required()
def clear_user_activity_logs():
    user_id = int(get_jwt_identity())
    ActivityLog.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({'message': 'Activity history cleared successfully'})


@user_bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_password():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    data = request.get_json() or {}
    old_password = data.get('old_password')
    new_password = data.get('new_password')
    if not old_password or not new_password:
        return jsonify({'error': 'Old and new passwords are required'}), 400

    from werkzeug.security import check_password_hash, generate_password_hash
    if not check_password_hash(user.password, old_password):
        return jsonify({'error': 'Incorrect old password'}), 400

    user.password = generate_password_hash(new_password)
    db.session.commit()
    return jsonify({'message': 'Password changed successfully'})


@user_bp.route('/account', methods=['DELETE'])
@jwt_required()
def delete_account():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'Account deleted successfully'})
