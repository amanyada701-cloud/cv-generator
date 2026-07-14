import os
import tempfile
from app import create_app
from database import db

workdir = tempfile.mkdtemp(prefix='cv-check-', dir='.')
app = create_app()
app.config.update(TESTING=True, SQLALCHEMY_DATABASE_URI='sqlite:///' + os.path.join(workdir, 'check.db'), JWT_SECRET_KEY='test-secret')
with app.app_context():
    db.drop_all()
    db.create_all()

client = app.test_client()
reg = client.post('/api/auth/register', json={'name': 'Check User', 'email': 'check@example.com', 'password': 'StrongPass123'})
print('REGISTER', reg.status_code)
token = reg.get_json()['access_token']
create = client.post('/api/resumes', headers={'Authorization': f'Bearer {token}'}, json={'title': 'Check Resume', 'template': 'modern', 'content': {'full_name': 'Check User', 'email': 'check@example.com', 'phone': '123', 'location': 'Nepal', 'summary': 'A test resume', 'skills': ['Python', 'React'], 'experience': [{'company': 'Example', 'position': 'Developer', 'duration': '2025-present', 'description': 'Built features'}], 'education': [{'degree': 'BSc', 'institution': 'TU', 'year': '2024'}], 'projects': [{'title': 'Project', 'technologies': 'Flask', 'description': 'Built app'}], 'certifications': [{'certificate_name': 'AWS', 'organization': 'AWS'}]}})
print('CREATE', create.status_code, create.get_json())
resume_id = create.get_json()['id']
export = client.post(f'/api/resumes/{resume_id}/export', headers={'Authorization': f'Bearer {token}'}, json={'download': True})
print('EXPORT', export.status_code, export.content_type, len(export.data))
with app.app_context():
    from app.models import Download
    print('DOWNLOADS', Download.query.count())
