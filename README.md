# Professional AI-Powered CV Generator & Portfolio Builder

A production-ready Flask + React SaaS starter for creating resumes, portfolios, analytics, and ATS-friendly exports.

## Features shipped
- Authentication: register, login, refresh, logout, password reset, email verification, OAuth-style login
- Resume builder: autosave, scoring, ATS checks, version history, duplicate/delete/export
- Portfolio: public portfolio URL and view tracking
- Admin analytics dashboard
- Docker support and migration scaffold

## Tech Stack

Frontend:
- React + Vite
- Tailwind CSS
- Framer Motion
- Recharts

Backend:
- Python Flask
- Flask-JWT-Extended
- SQLAlchemy
- MySQL-compatible config
- WeasyPrint and qrcode support

## Setup

### Backend
1. Create a virtual environment and install dependencies:
   ```bash
   cd backend
   python -m venv .venv
   .\.venv\Scripts\activate
   pip install -r requirements.txt
   ```
2. Copy .env.example to .env and configure `DATABASE_URI`, `SECRET_KEY`, and `JWT_SECRET_KEY`.
3. Start the backend:
   ```bash
   python run.py
   ```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deployment notes
- Frontend: deploy the Vite build to Vercel
- Backend: deploy the Flask app to Render or Railway
- Database: use MySQL with the `DATABASE_URI` environment variable
- Set `SECRET_KEY` and `JWT_SECRET_KEY` in production

## Docker
```bash
docker compose up --build
```
