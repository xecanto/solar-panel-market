from __future__ import annotations

import os
from dataclasses import dataclass
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv


def _load_root_env() -> None:
    # Load /opt/solar_panel/.env regardless of current working directory.
    repo_root = Path(__file__).resolve().parents[2]
    load_dotenv(repo_root / ".env", override=False)


@dataclass(frozen=True)
class Config:
    ENV: str
    SQLALCHEMY_DATABASE_URI: str
    SQLALCHEMY_TRACK_MODIFICATIONS: bool
    JWT_SECRET_KEY: str
    JWT_ACCESS_TOKEN_EXPIRES: timedelta
    CORS_ORIGINS: list[str]


def load_config() -> Config:
    _load_root_env()

    flask_env = os.getenv("FLASK_ENV", "development")
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise RuntimeError("DATABASE_URL is required (set it in the root .env)")

    jwt_secret = os.getenv("JWT_SECRET_KEY")
    if not jwt_secret:
        raise RuntimeError("JWT_SECRET_KEY is required (set it in the root .env)")

    access_minutes = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES_MINUTES", "60"))

    cors_origins_raw = os.getenv("CORS_ORIGINS", "").strip()
    cors_origins = [o.strip() for o in cors_origins_raw.split(",") if o.strip()]

    return Config(
        ENV=flask_env,
        SQLALCHEMY_DATABASE_URI=database_url,
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JWT_SECRET_KEY=jwt_secret,
        JWT_ACCESS_TOKEN_EXPIRES=timedelta(minutes=access_minutes),
        CORS_ORIGINS=cors_origins,
    )
