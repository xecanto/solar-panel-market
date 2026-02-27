from __future__ import annotations

from math import asin, cos, radians, sin, sqrt

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity, jwt_required, verify_jwt_in_request
from sqlalchemy import func

from ..extensions import db
from ..models import Product, Review, Shop
from ..utils import err, ok, paginate, require_role

bp = Blueprint("shops", __name__)


def _haversine(lat1, lng1, lat2, lng2) -> float:
    """Return distance in km between two coordinates."""
    R = 6371
    dlat = radians(lat2 - lat1)
    dlng = radians(lng2 - lng1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlng / 2) ** 2
    return R * 2 * asin(sqrt(a))


@bp.get("/shops")
def list_shops():
    q = Shop.query.filter_by(is_active=True)

    # search
    search = request.args.get("search", "").strip()
    if search:
        like = f"%{search}%"
        q = q.filter(
            db.or_(Shop.name.ilike(like), Shop.city.ilike(like), Shop.area.ilike(like))
        )

    # filters
    if request.args.get("verified") == "true":
        q = q.filter_by(is_verified=True)
    city = request.args.get("city", "").strip()
    if city:
        q = q.filter(Shop.city.ilike(f"%{city}%"))
    category = request.args.get("category", "").strip()
    if category:
        q = q.filter(Shop.products.any(Product.category == category))

    # budget filter
    try:
        min_price = float(request.args.get("min_price", 0))
        max_price = float(request.args.get("max_price", 0))
        if max_price > 0:
            q = q.filter(Shop.products.any(
                db.and_(Product.price >= min_price, Product.price <= max_price)
            ))
    except ValueError:
        pass

    # sort
    sort = request.args.get("sort", "newest")
    if sort == "rating_desc":
        avg_sub = (
            db.session.query(Review.shop_id, func.avg(Review.rating).label("avg_rating"))
            .group_by(Review.shop_id).subquery()
        )
        q = q.outerjoin(avg_sub, Shop.id == avg_sub.c.shop_id).order_by(
            db.nullslast(avg_sub.c.avg_rating.desc())
        )
    elif sort == "most_reviewed":
        cnt_sub = (
            db.session.query(Review.shop_id, func.count(Review.id).label("cnt"))
            .group_by(Review.shop_id).subquery()
        )
        q = q.outerjoin(cnt_sub, Shop.id == cnt_sub.c.shop_id).order_by(
            db.nullslast(cnt_sub.c.cnt.desc())
        )
    elif sort == "recently_updated":
        q = q.order_by(Shop.updated_at.desc())
    else:
        q = q.order_by(Shop.created_at.desc())

    items, pagination = paginate(q)

    shops = [s.to_dict() for s in items]

    # nearest: post-sort by haversine if user coords provided
    try:
        ulat = float(request.args.get("lat", ""))
        ulng = float(request.args.get("lng", ""))
        shops_with_coords = [s for s in shops if s["lat"] is not None and s["lng"] is not None]
        shops_without = [s for s in shops if s["lat"] is None or s["lng"] is None]
        if sort == "nearest":
            shops_with_coords.sort(key=lambda s: _haversine(ulat, ulng, s["lat"], s["lng"]))
        for s in shops_with_coords:
            s["distance_km"] = round(_haversine(ulat, ulng, s["lat"], s["lng"]), 1)
        shops = shops_with_coords + shops_without
    except (TypeError, ValueError):
        pass

    return ok({"shops": shops, "pagination": pagination})


@bp.get("/shops/map")
def shops_map():
    """Lightweight endpoint for map markers — only returns id, name, lat, lng, is_verified, avg_rating."""
    q = Shop.query.filter_by(is_active=True).filter(
        Shop.lat.isnot(None), Shop.lng.isnot(None)
    )
    # apply same search/filter params without pagination
    search = request.args.get("search", "").strip()
    if search:
        like = f"%{search}%"
        q = q.filter(db.or_(Shop.name.ilike(like), Shop.city.ilike(like)))
    if request.args.get("verified") == "true":
        q = q.filter_by(is_verified=True)

    markers = [
        {
            "id": s.id,
            "name": s.name,
            "lat": s.lat,
            "lng": s.lng,
            "is_verified": s.is_verified,
            "avg_rating": s.avg_rating,
            "city": s.city,
        }
        for s in q.limit(500).all()
    ]
    return ok({"markers": markers})


@bp.get("/shops/<int:shop_id>")
def get_shop(shop_id: int):
    shop = db.session.get(Shop, shop_id)
    if not shop or not shop.is_active:
        return err("not_found", "Shop not found", 404)
    return ok({"shop": shop.to_dict(include_owner=True)})


@bp.post("/shops")
@require_role("shop_owner", "admin")
def create_shop():
    identity = get_jwt_identity()
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    city = (body.get("city") or "").strip()
    if not name or not city:
        return err("invalid_request", "name and city are required")

    shop = Shop(
        owner_id=identity["id"],
        name=name,
        city=city,
        description=body.get("description"),
        area=body.get("area"),
        address=body.get("address"),
        lat=body.get("lat"),
        lng=body.get("lng"),
        phone=body.get("phone"),
        whatsapp=body.get("whatsapp"),
    )
    db.session.add(shop)
    db.session.commit()
    return ok({"shop": shop.to_dict()}, status=201)


@bp.patch("/shops/<int:shop_id>")
@jwt_required()
def update_shop(shop_id: int):
    identity = get_jwt_identity()
    shop = db.session.get(Shop, shop_id)
    if not shop or not shop.is_active:
        return err("not_found", "Shop not found", 404)
    if shop.owner_id != identity["id"] and identity["role"] != "admin":
        return err("forbidden", "Not your shop", 403)

    body = request.get_json(silent=True) or {}
    for field in ("name", "description", "city", "area", "address", "lat", "lng", "phone", "whatsapp"):
        if field in body:
            setattr(shop, field, body[field])
    db.session.commit()
    return ok({"shop": shop.to_dict()})
