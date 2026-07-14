# CV Generator Backend

## Run locally

1. Create and activate a virtual environment.
2. Install dependencies:
   - pip install -r requirements.txt
3. Start the API:
   - python run.py

## Environment variables

- SECRET_KEY
- JWT_SECRET_KEY
- DATABASE_URI
- MAIL_SERVER
- MAIL_PORT
- MAIL_USERNAME
- MAIL_PASSWORD
- MAIL_DEFAULT_SENDER

## API docs

- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout
- POST /api/auth/forgot-password
- POST /api/auth/reset-password
- GET /api/user/profile
- GET /api/user/dashboard
- GET /api/resumes
- POST /api/resumes
- POST /api/resumes/<id>/autosave
- POST /api/resumes/<id>/score
- POST /api/resumes/<id>/export
- GET /api/health
