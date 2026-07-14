import os
import tempfile
import unittest

from app import create_app
from database import db


class AuthRoutesTestCase(unittest.TestCase):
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

    def test_register_login_and_refresh(self):
        register_response = self.client.post('/api/auth/register', json={
            'name': 'Test User',
            'email': 'test@example.com',
            'password': 'StrongPass123',
        })
        self.assertEqual(register_response.status_code, 201)
        payload = register_response.get_json()
        self.assertIn('access_token', payload)
        self.assertIn('refresh_token', payload)

        login_response = self.client.post('/api/auth/login', json={
            'email': 'test@example.com',
            'password': 'StrongPass123',
        })
        self.assertEqual(login_response.status_code, 200)

        refresh_response = self.client.post('/api/auth/refresh', headers={
            'Authorization': f"Bearer {payload['refresh_token']}"
        })
        self.assertEqual(refresh_response.status_code, 200)
        self.assertIn('access_token', refresh_response.get_json())


if __name__ == '__main__':
    unittest.main()
