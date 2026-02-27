from __future__ import annotations

from flask import Blueprint, request
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    get_jwt_identity,
    jwt_required,
)
from werkzeug.security import check_password_hash, generate_password_hash

from ..extensions import db
from ..models import User
from ..utils import err, ok

bp = Blueprint("auth", __name__)


@bp.post("/auth/register")
def register():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""
    name = (body.get("name") or "").strip()
    role = body.get("role", "customer")

    if not email or not password or not name:
        return err("invalid_request", "email, password, and name are required")
    if role not in ("customer", "shop_owner"):
        return err("invalid_request", "role must be customer or shop_owner")
    if len(password) < 6:
        return err("invalid_request", "password must be at least 6 characters")
    if User.query.filter_by(email=email).first():
        return err("conflict", "email already registered", 409)

    user = User(
        email=email,
        password_hash=generate_password_hash(password),
        name=name,
        role=role,
    )
    db.session.add(user)
    db.session.commit()

    access_token = create_access_token(identity={"id": user.id, "role": user.role})
    refresh_token = create_refresh_token(identity={"id": user.id, "role": user.role})
    return ok({"access_token": access_token, "refresh_token": refresh_token, "user": user.to_dict()}, status=201)


@bp.post("/auth/login")
def login():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    if not email or not password:
        return err("invalid_request", "email and password are required")

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return err("unauthorized", "Invalid credentials", 401)

    access_token = create_access_token(identity={"id": user.id, "role": user.role})
    refresh_token = create_refresh_token(identity={"id": user.id, "role": user.role})
    return ok({"access_token": access_token, "refresh_token": refresh_token, "user": user.to_dict()})


@bp.post("/auth/refresh")
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    access_token = create_access_token(identity=identity)
    return ok({"access_token": access_token})


@bp.get("/auth/me")
@jwt_required()
def me():
    identity = get_jwt_identity()
    user = db.session.get(User, identity["id"])
    if not user:
        return err("not_found", "User not found", 404)
    return ok({"user": user.to_dict()})
