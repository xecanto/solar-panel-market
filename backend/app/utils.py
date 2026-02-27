"""Shared helpers: pagination, error responses, role guards."""
from __future__ import annotations

from functools import wraps

from flask import jsonify, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request


def ok(data: dict | list, *, status: int = 200):
    return jsonify(data), status


def err(code: str, message: str, status: int = 400, details=None):
    body: dict = {"error": {"code": code, "message": message}}
    if details is not None:
        body["error"]["details"] = details
    return jsonify(body), status


def paginate(query, *, default_page_size: int = 20):
    try:
        page = max(1, int(request.args.get("page", 1)))
        page_size = min(100, max(1, int(request.args.get("page_size", default_page_size))))
    except ValueError:
        page, page_size = 1, default_page_size
    paginated = query.paginate(page=page, per_page=page_size, error_out=False)
    return paginated.items, {
        "page": paginated.page,
        "page_size": paginated.per_page,
        "total": paginated.total,
        "pages": paginated.pages,
    }


def require_role(*roles: str):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            identity = get_jwt_identity()
            if identity.get("role") not in roles:
                return err("forbidden", "Insufficient role", 403)
            return fn(*args, **kwargs)
        return wrapper
    return decorator
