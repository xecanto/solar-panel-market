from __future__ import annotations

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from ..extensions import db
from ..models import Review, Shop
from ..utils import err, ok, paginate

bp = Blueprint("reviews", __name__)


@bp.get("/shops/<int:shop_id>/reviews")
def list_reviews(shop_id: int):
    shop = db.session.get(Shop, shop_id)
    if not shop or not shop.is_active:
        return err("not_found", "Shop not found", 404)
    q = Review.query.filter_by(shop_id=shop_id, is_flagged=False).order_by(Review.created_at.desc())
    items, pagination = paginate(q)
    return ok({"reviews": [r.to_dict() for r in items], "pagination": pagination})


@bp.post("/shops/<int:shop_id>/reviews")
@jwt_required()
def create_review(shop_id: int):
    identity = get_jwt_identity()
    if identity["role"] not in ("customer", "shop_owner"):
        return err("forbidden", "Admins cannot leave reviews", 403)

    shop = db.session.get(Shop, shop_id)
    if not shop or not shop.is_active:
        return err("not_found", "Shop not found", 404)

    existing = Review.query.filter_by(shop_id=shop_id, user_id=identity["id"]).first()
    if existing:
        return err("conflict", "You already reviewed this shop. Use PATCH to update.", 409)

    body = request.get_json(silent=True) or {}
    try:
        rating = int(body.get("rating", 0))
        if not 1 <= rating <= 5:
            raise ValueError
    except (TypeError, ValueError):
        return err("invalid_request", "rating must be an integer between 1 and 5")

    review = Review(
        shop_id=shop_id,
        user_id=identity["id"],
        rating=rating,
        comment=body.get("comment"),
    )
    db.session.add(review)
    db.session.commit()
    return ok({"review": review.to_dict()}, status=201)


@bp.patch("/shops/<int:shop_id>/reviews/<int:review_id>")
@jwt_required()
def update_review(shop_id: int, review_id: int):
    identity = get_jwt_identity()
    review = Review.query.filter_by(id=review_id, shop_id=shop_id).first()
    if not review:
        return err("not_found", "Review not found", 404)
    if review.user_id != identity["id"]:
        return err("forbidden", "Not your review", 403)

    body = request.get_json(silent=True) or {}
    if "rating" in body:
        try:
            rating = int(body["rating"])
            if not 1 <= rating <= 5:
                raise ValueError
        except (TypeError, ValueError):
            return err("invalid_request", "rating must be between 1 and 5")
        review.rating = rating
    if "comment" in body:
        review.comment = body["comment"]

    db.session.commit()
    return ok({"review": review.to_dict()})


@bp.post("/shops/<int:shop_id>/reviews/<int:review_id>/flag")
@jwt_required()
def flag_review(shop_id: int, review_id: int):
    review = Review.query.filter_by(id=review_id, shop_id=shop_id).first()
    if not review:
        return err("not_found", "Review not found", 404)
    review.is_flagged = True
    db.session.commit()
    return ok({"message": "Review flagged for moderation"})
