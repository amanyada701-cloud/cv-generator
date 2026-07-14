from collections import Counter
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from app.models import User, Resume, AnalyticsEvent, ActivityLog, PortfolioView

admin_bp = Blueprint('admin', __name__)

def admin_required(func):
    def wrapper(*args, **kwargs):
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        if not user or user.email != 'admin@example.com':
            return jsonify({'error': 'Admin privileges required'}), 403
        return func(*args, **kwargs)
    wrapper.__name__ = func.__name__
    return wrapper

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
@admin_required
def list_users():
    users = User.query.all()
    return jsonify([{'id': u.id, 'name': u.name, 'email': u.email, 'created_at': u.created_at.isoformat()} for u in users])

@admin_bp.route('/resumes', methods=['GET'])
@jwt_required()
@admin_required
def list_resumes():
    resumes = Resume.query.all()
    return jsonify([{
        'id': r.id,
        'title': r.title,
        'template': r.template,
        'score': r.score,
        'user_id': r.user_id,
        'created_at': r.created_at.isoformat()
    } for r in resumes])

@admin_bp.route('/analytics', methods=['GET'])
@jwt_required()
@admin_required
def analytics():
    total_users = User.query.count()
    total_resumes = Resume.query.count()
    top_template = (
        db.session.query(Resume.template, db.func.count(Resume.id).label('count'))
        .group_by(Resume.template)
        .order_by(db.desc('count'))
        .first()
    )
    most_used_template = top_template[0] if top_template else None
    recent_logs = ActivityLog.query.order_by(ActivityLog.created_at.desc()).limit(6).all()
    recent_activities = [
        {
            'id': log.id,
            'user_id': log.user_id,
            'resume_id': log.resume_id,
            'action': log.action,
            'details': log.details,
            'created_at': log.created_at.isoformat(),
        }
        for log in recent_logs
    ]
    portfolio_views = PortfolioView.query.count()
    return jsonify({
        'total_users': total_users,
        'total_resumes': total_resumes,
        'most_used_template': most_used_template,
        'recent_activity_logs': recent_activities,
        'portfolio_views': portfolio_views,
    })
