from __future__ import annotations

from flask import Blueprint, request

from ..extensions import db
from ..models import Review, Shop, User
from ..utils import err, ok, require_role

bp = Blueprint("admin", __name__, url_prefix="/admin")


@bp.get("/shops")
@require_role("admin")
def list_all_shops():
    from ..models import Shop
    q = Shop.query.order_by(Shop.is_verified, Shop.created_at.desc())
    shops = [s.to_dict(include_owner=True) for s in q.all()]
    return ok({"shops": shops})


@bp.patch("/shops/<int:shop_id>/verify")
@require_role("admin")
def toggle_verify(shop_id: int):
    shop = db.session.get(Shop, shop_id)
    if not shop:
        return err("not_found", "Shop not found", 404)
    body = request.get_json(silent=True) or {}
    shop.is_verified = bool(body.get("is_verified", not shop.is_verified))
    db.session.commit()
    return ok({"shop": shop.to_dict()})


@bp.patch("/reviews/<int:review_id>/unflag")
@require_role("admin")
def unflag_review(review_id: int):
    review = db.session.get(Review, review_id)
    if not review:
        return err("not_found", "Review not found", 404)
    review.is_flagged = False
    db.session.commit()
    return ok({"review": review.to_dict()})


@bp.delete("/reviews/<int:review_id>")
@require_role("admin")
def delete_review(review_id: int):
    review = db.session.get(Review, review_id)
    if not review:
        return err("not_found", "Review not found", 404)
    db.session.delete(review)
    db.session.commit()
    return ok({"message": "deleted"})
