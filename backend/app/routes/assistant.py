from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.services.assistant_service import (
    generate_resume_summary,
    suggest_skills_for_field,
    improve_project_description,
    generate_achievement_statement,
)

assistant_bp = Blueprint('assistant', __name__)

@assistant_bp.route('/summary', methods=['POST'])
@jwt_required()
def generate_summary():
    data = request.get_json() or {}
    profile_overview = data.get('profile_overview', '')
    field = data.get('field', 'Professional')
    summary = generate_resume_summary(profile_overview, field)
    return jsonify({'summary': summary})

@assistant_bp.route('/skills', methods=['GET'])
@jwt_required()
def suggest_skills():
    field = request.args.get('field', 'general')
    skills = suggest_skills_for_field(field)
    return jsonify({'skills': skills})

@assistant_bp.route('/project/improve', methods=['POST'])
@jwt_required()
def improve_project():
    data = request.get_json() or {}
    description = data.get('description', '')
    technologies = data.get('technologies', [])
    improved = improve_project_description(description, technologies)
    return jsonify({'improved_description': improved})

@assistant_bp.route('/achievement', methods=['POST'])
@jwt_required()
def achievement_statement():
    data = request.get_json() or {}
    metric = data.get('metric', '')
    action = data.get('action', '')
    impact = data.get('impact', '')
    statement = generate_achievement_statement(metric, action, impact)
    return jsonify({'achievement_statement': statement})
