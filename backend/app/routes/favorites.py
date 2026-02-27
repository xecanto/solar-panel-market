from __future__ import annotations

from flask import Blueprint
from flask_jwt_extended import get_jwt_identity, jwt_required
from sqlalchemy.exc import IntegrityError

from ..extensions import db
from ..models import Favorite, Shop
from ..utils import err, ok

bp = Blueprint("favorites", __name__)


@bp.get("/favorites")
@jwt_required()
def list_favorites():
    identity = get_jwt_identity()
    favs = Favorite.query.filter_by(user_id=identity["id"]).all()
    return ok({"shops": [f.shop.to_dict() for f in favs]})


@bp.post("/favorites/<int:shop_id>")
@jwt_required()
def add_favorite(shop_id: int):
    identity = get_jwt_identity()
    shop = db.session.get(Shop, shop_id)
    if not shop or not shop.is_active:
        return err("not_found", "Shop not found", 404)
    try:
        fav = Favorite(user_id=identity["id"], shop_id=shop_id)
        db.session.add(fav)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
    return ok({"message": "Added to favorites"}, status=201)


@bp.delete("/favorites/<int:shop_id>")
@jwt_required()
def remove_favorite(shop_id: int):
    identity = get_jwt_identity()
    fav = Favorite.query.filter_by(user_id=identity["id"], shop_id=shop_id).first()
    if fav:
        db.session.delete(fav)
        db.session.commit()
    return ok({"message": "Removed from favorites"})
