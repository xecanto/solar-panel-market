from __future__ import annotations

from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from .config import load_config
from .extensions import db, jwt, migrate
from . import models  # noqa: F401 – ensure Alembic can detect all models
from .routes import register_routes


def create_app() -> Flask:
    config = load_config()

    app = Flask(__name__)
    app.config.update(
        ENV=config.ENV,
        SQLALCHEMY_DATABASE_URI=config.SQLALCHEMY_DATABASE_URI,
        SQLALCHEMY_TRACK_MODIFICATIONS=config.SQLALCHEMY_TRACK_MODIFICATIONS,
        JWT_SECRET_KEY=config.JWT_SECRET_KEY,
        JWT_ACCESS_TOKEN_EXPIRES=config.JWT_ACCESS_TOKEN_EXPIRES,
    )

    if config.CORS_ORIGINS:
        CORS(app, origins=config.CORS_ORIGINS)
    else:
        # If CORS_ORIGINS isn't set, default to blocking cross-origin.
        CORS(app, origins=[])

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    register_routes(app)

    @app.errorhandler(HTTPException)
    def handle_http_exception(exc: HTTPException):
        return (
            jsonify(
                {
                    "error": {
                        "code": exc.name.replace(" ", "_").lower(),
                        "message": exc.description,
                    }
                }
            ),
            exc.code,
        )

    @app.errorhandler(Exception)
    def handle_unexpected_exception(exc: Exception):
        # Avoid leaking internal details in production; keep message generic.
        return (
            jsonify(
                {
                    "error": {
                        "code": "internal_error",
                        "message": "Unexpected server error",
                    }
                }
            ),
            500,
        )

    return app
