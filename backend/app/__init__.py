from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from .config import Config
from database import db
from .extensions import limiter

from .routes.auth import auth_bp
from .routes.user import user_bp
from .routes.resume import resume_bp
from .routes.admin import admin_bp
from .routes.assistant import assistant_bp
from .routes.public import public_bp


def create_app():
    app = Flask(__name__, static_folder=None)
    app.url_map.strict_slashes = False
    app.config.from_object(Config)

    CORS(app)
    db.init_app(app)
    limiter.init_app(app)
    JWTManager(app)

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(user_bp, url_prefix='/api/user')
    app.register_blueprint(resume_bp, url_prefix='/api/resumes')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(assistant_bp, url_prefix='/api/assistant')
    app.register_blueprint(public_bp)

    @app.route('/api/health')
    def health():
        return {'status': 'ok'}

    return app
