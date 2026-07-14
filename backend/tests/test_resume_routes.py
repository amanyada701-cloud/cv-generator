import os
import tempfile
import unittest

from app import create_app
from database import db


class ResumeRoutesTestCase(unittest.TestCase):
    def setUp(self):
        self.tmp_dir = tempfile.mkdtemp(prefix='cv-test-', dir='.')
        self.app = create_app()
        self.app.config.update(
            TESTING=True,
            SQLALCHEMY_DATABASE_URI='sqlite:///' + os.path.join(self.tmp_dir, 'test.db'),
            JWT_SECRET_KEY='test-secret',
        )
        self.client = self.app.test_client()
        with self.app.app_context():
            db.drop_all()
            db.create_all()

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def test_resume_export_creates_pdf_and_download_record(self):
        register_response = self.client.post('/api/auth/register', json={
            'name': 'Resume User',
            'email': 'resume@example.com',
            'password': 'StrongPass123',
        })
        self.assertEqual(register_response.status_code, 201)
        token = register_response.get_json()['access_token']

        create_response = self.client.post('/api/resumes', headers={
            'Authorization': f'Bearer {token}'
        }, json={
            'title': 'Senior Developer',
            'template': 'modern',
            'content': {
                'full_name': 'Alex Morgan',
                'email': 'alex@example.com',
                'phone': '+977-9800000000',
                'location': 'Kathmandu, Nepal',
                'summary': 'Experienced developer with strong product focus.',
                'skills': ['Python', 'React', 'Flask'],
                'experience': [{'company': 'OpenAI', 'position': 'Engineer', 'duration': '2022-present', 'description': 'Built products.'}],
                'education': [{'degree': 'BSc CS', 'institution': 'TU', 'year': '2021'}],
                'projects': [{'title': 'CV Generator', 'technologies': 'Flask/React', 'description': 'Built a SaaS platform.'}],
                'certifications': [{'certificate_name': 'AWS', 'organization': 'AWS'}],
            }
        })
        self.assertEqual(create_response.status_code, 201)
        resume_id = create_response.get_json()['id']

        export_response = self.client.post(f'/api/resumes/{resume_id}/export', headers={
            'Authorization': f'Bearer {token}'
        }, json={'download': True})

        self.assertEqual(export_response.status_code, 200)
        self.assertIn('application/pdf', export_response.content_type)
        self.assertGreater(len(export_response.data), 100)

        with self.app.app_context():
            from app.models import Download
            self.assertEqual(Download.query.count(), 1)


if __name__ == '__main__':
    unittest.main()
