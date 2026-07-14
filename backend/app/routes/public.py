from flask import Blueprint, jsonify, render_template_string, request
from database import db
from app.models import Portfolio, User, Resume, PortfolioView

public_bp = Blueprint('public', __name__)

PUBLIC_TEMPLATE = '''
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{ user.name }} - Portfolio</title>
  <meta name="description" content="{{ user.name }}'s professional portfolio showcasing experience, skills, and career achievements." />
  <meta property="og:title" content="{{ user.name }} - Portfolio" />
  <meta property="og:description" content="View {{ user.name }}'s career story, resume themes, and public portfolio." />
  <meta property="og:type" content="website" />
  <style>
    body { background: #020617; color: #e2e8f0; font-family: Inter, system-ui, sans-serif; margin: 0; padding: 0; }
    .container { max-width: 920px; margin: 0 auto; padding: 48px 24px; }
    .hero { padding: 48px; background: rgba(15, 23, 42, 0.9); border-radius: 32px; }
    .section { margin-top: 40px; }
    .skill { display: inline-flex; margin: 4px 8px 4px 0; padding: 10px 14px; background: rgba(56, 189, 248, 0.12); border-radius: 999px; color: #7dd3fc; }
    .stat { display: inline-flex; gap: 10px; margin-right: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="hero">
      <h1>{{ user.name }}</h1>
      <p>{{ resume.summary }}</p>
    </div>
    <div class="section">
      <h2>Top skills</h2>
      {% for skill in skills %}
        <span class="skill">{{ skill }}</span>
      {% endfor %}
    </div>
    <div class="section">
      <h2>Experience</h2>
      {% for item in experience %}
        <div><strong>{{ item.position }}</strong> at {{ item.company }} • {{ item.duration }}</div>
        <p>{{ item.description }}</p>
      {% endfor %}
    </div>
    <div class="section">
      <h2>Projects</h2>
      {% for item in projects %}
        <div><strong>{{ item.title }}</strong> — {{ item.technologies }}</div>
        <p>{{ item.description }}</p>
      {% endfor %}
    </div>
    <div class="section">
      <p>Share this portfolio: {{ request.url }}</p>
    </div>
  </div>
</body>
</html>
'''

@public_bp.route('/portfolio/<public_url>', methods=['GET'])
def public_portfolio(public_url):
    portfolio = Portfolio.query.filter_by(public_url=public_url).first()
    if not portfolio:
        return 'Portfolio not found', 404

    user = User.query.get(portfolio.user_id)
    resume = Resume.query.filter_by(user_id=user.id).order_by(Resume.created_at.desc()).first()
    if not resume:
        return 'Portfolio has no resume data', 404

    view = PortfolioView(portfolio_id=portfolio.id, resume_id=resume.id, source=request.headers.get('Referer'))
    db.session.add(view)
    db.session.commit()

    skills = [skill.skill_name for skill in resume.skills][:8]
    return render_template_string(PUBLIC_TEMPLATE, user=user, resume=resume, skills=skills, experience=resume.experience, projects=resume.projects, request=request)

@public_bp.route('/api/public/portfolio/<public_url>', methods=['GET'])
def public_portfolio_json(public_url):
    portfolio = Portfolio.query.filter_by(public_url=public_url).first()
    if not portfolio:
        return jsonify({'error': 'Portfolio not found'}), 404

    user = User.query.get(portfolio.user_id)
    resume = Resume.query.filter_by(user_id=user.id).order_by(Resume.created_at.desc()).first()
    if not resume:
        return jsonify({'error': 'Portfolio has no resume data'}), 404

    return jsonify({
        'user': {'name': user.name},
        'resume': {
            'title': resume.title,
            'summary': resume.summary,
            'skills': [skill.skill_name for skill in resume.skills],
            'experience': [{'company': item.company, 'position': item.position, 'duration': item.duration, 'description': item.description} for item in resume.experience],
            'projects': [{'title': item.title, 'description': item.description, 'technologies': item.technologies} for item in resume.projects],
        },
    })
