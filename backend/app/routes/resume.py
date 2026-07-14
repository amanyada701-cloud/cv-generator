import os
import re
from io import BytesIO
from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
import qrcode
from app.models import (
    Resume,
    Education,
    Experience,
    Skill,
    Project,
    Certification,
    Download,
    ResumeVersion,
    ActivityLog,
    Portfolio,
    PortfolioView,
    AnalyticsEvent,
)
from app.utils import (
    calculate_resume_score,
    calculate_completion_percentage,
    find_missing_sections,
    generate_improvement_suggestions,
)
from app.services.ats_service import calculate_ats_score, find_missing_ats_keywords, suggest_ats_improvements
from app.services.email_service import send_email_with_resume
from app.services.export_service import ExportService

resume_bp = Blueprint('resume', __name__)


def _build_resume_html(resume: Resume) -> str:
    return ExportService._build_resume_html(resume)


def _resume_data_from_obj(resume: Resume) -> dict:
    return {
        'id': resume.id,
        'title': resume.title,
        'template': resume.template,
        'summary': resume.summary,
        'content': resume.content or {},
        'score': resume.score,
        'last_saved_at': resume.last_saved_at.isoformat() if resume.last_saved_at else None,
        'education': [
            {
                'id': item.id,
                'degree': item.degree,
                'institution': item.institution,
                'gpa': item.gpa,
                'year': item.year,
            }
            for item in resume.education
        ],
        'experience': [
            {
                'id': item.id,
                'company': item.company,
                'position': item.position,
                'duration': item.duration,
                'description': item.description,
            }
            for item in resume.experience
        ],
        'skills': [item.skill_name for item in resume.skills],
        'projects': [
            {
                'id': item.id,
                'title': item.title,
                'description': item.description,
                'technologies': item.technologies,
            }
            for item in resume.projects
        ],
        'certifications': [
            {
                'id': item.id,
                'certificate_name': item.certificate_name,
                'organization': item.organization,
                'date': item.date,
            }
            for item in resume.certifications
        ],
    }


def _record_activity(user_id, resume_id, action, details=None):
    log = ActivityLog(user_id=user_id, resume_id=resume_id, action=action, details=details)
    db.session.add(log)


@resume_bp.route('', methods=['GET'])
@jwt_required()
def list_resumes():
    user_id = int(get_jwt_identity())
    resumes = Resume.query.filter_by(user_id=user_id).all()
    return jsonify([
        {
            'id': r.id,
            'title': r.title,
            'template': r.template,
            'score': r.score,
            'created_at': r.created_at.isoformat(),
        }
        for r in resumes
    ])


@resume_bp.route('', methods=['POST'])
@jwt_required()
def create_resume():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    resume = Resume(
        user_id=user_id,
        title=data.get('title', 'Untitled Resume'),
        template=data.get('template', 'modern'),
        summary=data.get('summary'),
        content=data.get('content', {}),
    )
    resume.score = calculate_resume_score(resume.content)
    db.session.add(resume)
    db.session.commit()
    _record_activity(user_id, resume.id, 'created resume', f"title={resume.title}")
    db.session.commit()
    return jsonify({'id': resume.id, 'message': 'Resume created successfully'}), 201


@resume_bp.route('/<int:resume_id>', methods=['GET'])
@jwt_required()
def get_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404
    return jsonify(_resume_data_from_obj(resume))


@resume_bp.route('/<int:resume_id>', methods=['PUT'])
@jwt_required()
def update_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    data = request.get_json() or {}
    resume.title = data.get('title', resume.title)
    resume.template = data.get('template', resume.template)
    resume.summary = data.get('summary', resume.summary)
    resume.content = data.get('content', resume.content or {})
    resume.score = calculate_resume_score(resume.content)
    db.session.commit()
    _record_activity(user_id, resume.id, 'updated resume', f"title={resume.title}")
    db.session.commit()
    return jsonify({'message': 'Resume updated successfully'})


@resume_bp.route('/<int:resume_id>', methods=['DELETE'])
@jwt_required()
def delete_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    Education.query.filter_by(resume_id=resume.id).delete()
    Experience.query.filter_by(resume_id=resume.id).delete()
    Skill.query.filter_by(resume_id=resume.id).delete()
    Project.query.filter_by(resume_id=resume.id).delete()
    Certification.query.filter_by(resume_id=resume.id).delete()
    Download.query.filter_by(resume_id=resume.id).delete()
    ResumeVersion.query.filter_by(resume_id=resume.id).delete()
    ActivityLog.query.filter_by(resume_id=resume.id).delete()
    PortfolioView.query.filter_by(resume_id=resume.id).delete()
    db.session.delete(resume)
    db.session.commit()
    return jsonify({'message': 'Resume deleted successfully'})


@resume_bp.route('/<int:resume_id>/score', methods=['POST'])
@jwt_required()
def score_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    data = request.get_json() or {}
    content = data.get('content', resume.content or {})
    score = calculate_resume_score(content)
    completion = calculate_completion_percentage(content)
    missing = find_missing_sections(content)
    suggestions = generate_improvement_suggestions(content)
    return jsonify({
        'score': score,
        'completion_percentage': completion,
        'missing_sections': missing,
        'suggestions': suggestions,
    })


@resume_bp.route('/<int:resume_id>/autosave', methods=['POST'])
@jwt_required()
def autosave_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    data = request.get_json() or {}
    content = data.get('content', resume.content or {})
    resume.title = data.get('title', resume.title)
    resume.template = data.get('template', resume.template)
    resume.summary = data.get('summary', resume.summary)
    resume.content = content
    resume.score = calculate_resume_score(content)
    resume.last_saved_at = db.func.now()
    db.session.commit()
    _record_activity(user_id, resume.id, 'autosaved resume')
    db.session.commit()
    return jsonify({
        'last_saved_at': resume.last_saved_at.isoformat() if resume.last_saved_at else None,
        'score': resume.score,
        'completion_percentage': calculate_completion_percentage(content),
    })


@resume_bp.route('/<int:resume_id>/duplicate', methods=['POST'])
@jwt_required()
def duplicate_resume(resume_id):
    user_id = int(get_jwt_identity())
    source_resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not source_resume:
        return jsonify({'error': 'Resume not found'}), 404

    duplicated = Resume(
        user_id=user_id,
        title=f'{source_resume.title} (Copy)',
        template=source_resume.template,
        summary=source_resume.summary,
        content=source_resume.content,
        score=source_resume.score,
    )
    db.session.add(duplicated)
    db.session.flush()

    for item in source_resume.education:
        db.session.add(Education(
            resume_id=duplicated.id,
            degree=item.degree,
            institution=item.institution,
            gpa=item.gpa,
            year=item.year,
        ))
    for item in source_resume.experience:
        db.session.add(Experience(
            resume_id=duplicated.id,
            company=item.company,
            position=item.position,
            duration=item.duration,
            description=item.description,
        ))
    for item in source_resume.skills:
        db.session.add(Skill(resume_id=duplicated.id, skill_name=item.skill_name))
    for item in source_resume.projects:
        db.session.add(Project(
            resume_id=duplicated.id,
            title=item.title,
            description=item.description,
            technologies=item.technologies,
        ))
    for item in source_resume.certifications:
        db.session.add(Certification(
            resume_id=duplicated.id,
            certificate_name=item.certificate_name,
            organization=item.organization,
            date=item.date,
        ))

    db.session.commit()
    _record_activity(user_id, duplicated.id, 'duplicated resume', f'source={source_resume.id}')
    db.session.commit()
    return jsonify({'id': duplicated.id, 'message': 'Resume duplicated successfully'})


@resume_bp.route('/<int:resume_id>/versions', methods=['GET', 'POST'])
@jwt_required()
def resume_versions(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    if request.method == 'GET':
        versions = ResumeVersion.query.filter_by(resume_id=resume_id).order_by(ResumeVersion.created_at.desc()).all()
        return jsonify([
            {
                'id': version.id,
                'name': version.name,
                'created_at': version.created_at.isoformat(),
            }
            for version in versions
        ])

    data = request.get_json() or {}
    version_name = data.get('name', f'Version {len(resume.versions) + 1}')
    version_data = {
        'title': resume.title,
        'template': resume.template,
        'summary': resume.summary,
        'content': resume.content,
    }
    version = ResumeVersion(
        resume_id=resume.id,
        user_id=user_id,
        name=version_name,
        version_data=version_data,
    )
    db.session.add(version)
    db.session.commit()
    _record_activity(user_id, resume.id, 'saved version', version_name)
    db.session.commit()
    return jsonify({'id': version.id, 'message': 'Version saved successfully'}), 201


@resume_bp.route('/<int:resume_id>/versions/<int:version_id>/restore', methods=['POST'])
@jwt_required()
def restore_resume_version(resume_id, version_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    version = ResumeVersion.query.filter_by(id=version_id, resume_id=resume_id, user_id=user_id).first()
    if not resume or not version:
        return jsonify({'error': 'Version or resume not found'}), 404

    resume.title = version.version_data.get('title', resume.title)
    resume.template = version.version_data.get('template', resume.template)
    resume.summary = version.version_data.get('summary', resume.summary)
    resume.content = version.version_data.get('content', resume.content)
    resume.score = calculate_resume_score(resume.content or {})
    db.session.commit()
    _record_activity(user_id, resume.id, 'restored version', f'version={version.id}')
    db.session.commit()
    return jsonify({'message': 'Resume restored from version'}), 200


@resume_bp.route('/<int:resume_id>/export', methods=['POST'])
@jwt_required()
def export_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    payload = request.get_json() if request.is_json else {}
    export_format = (payload.get('format') if payload else None) or request.args.get('format', 'pdf')
    export_format = export_format.lower()
    email_address = (payload.get('email') if payload else None) or request.args.get('email')
    download_file = (payload.get('download', True) if payload else True)
    download_file = download_file if isinstance(download_file, bool) else str(download_file).lower() != 'false'

    try:
        export_bytes, mime_type = ExportService.generate_export(resume, export_format)
    except Exception as exc:
        return jsonify({'error': str(exc)}), 400

    if email_address:
        try:
            send_email_with_resume(
                to_email=email_address,
                subject=f'Resume: {resume.title}',
                body_text=f'Please find the attached resume: {resume.title}',
                resume_title=resume.title,
                html_body=ExportService._build_resume_html(resume),
                export_format=export_format,
                export_bytes=export_bytes,
                mime_type=mime_type,
            )
            _record_activity(user_id, resume.id, 'emailed resume')
            db.session.commit()
        except Exception as exc:
            return jsonify({'error': f'Email failed: {exc}'}), 500

    if download_file:
        download_record = Download(resume_id=resume.id)
        db.session.add(download_record)
        db.session.commit()
        _record_activity(user_id, resume.id, f'exported {export_format}')
        db.session.commit()
        return send_file(BytesIO(export_bytes), mimetype=mime_type, as_attachment=True, download_name=ExportService.get_download_filename(resume, export_format))

    return jsonify({'message': f'Resume {export_format.upper()} generated successfully'})


@resume_bp.route('/<int:resume_id>/ats', methods=['POST'])
@jwt_required()
def ats_check(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    data = request.get_json() or {}
    content = data.get('content', resume.content or {})
    field = data.get('field', content.get('field', 'software'))
    score = calculate_ats_score(content, field)
    missing_keywords = find_missing_ats_keywords(content, field)
    suggestions = suggest_ats_improvements(content, field)

    return jsonify({
        'ats_score': score,
        'missing_keywords': missing_keywords,
        'suggestions': suggestions,
    })


@resume_bp.route('/<int:resume_id>/qr', methods=['GET'])
@jwt_required()
def qr_code_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({'error': 'Resume not found'}), 404

    portfolio = Portfolio.query.filter_by(user_id=user_id).first()
    if not portfolio:
        return jsonify({'error': 'Public portfolio not created'}), 404

    resume_url = f'{request.host_url.rstrip("/")}/portfolio/{portfolio.public_url}'
    qr = qrcode.QRCode(box_size=8, border=2)
    qr.add_data(resume_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color='black', back_color='white')
    buffer = BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    _record_activity(user_id, resume.id, 'generated qr code', resume_url)
    db.session.commit()
    return send_file(buffer, mimetype='image/png', as_attachment=True, download_name='resume-qr.png')


@resume_bp.route('/<int:resume_id>/analytics', methods=['POST'])
@jwt_required()
def post_resume_analytics(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id).first()
    if not resume or resume.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json() or {}
    event_type = data.get('event_type', 'resume_action')
    metric = data.get('metric')
    value = data.get('value', 1)
    details = data.get('details')
    from app.models import AnalyticsEvent
    event = AnalyticsEvent(user_id=user_id, event_type=event_type, metric=metric, value=value, details=details)
    db.session.add(event)
    db.session.commit()
    return jsonify({'message': 'Analytics event recorded'})
