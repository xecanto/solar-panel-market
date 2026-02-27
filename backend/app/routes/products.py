from __future__ import annotations

from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from ..extensions import db
from ..models import PriceHistory, Product, Shop
from ..utils import err, ok, require_role

bp = Blueprint("products", __name__)


def _assert_shop_owner(shop_id: int, identity: dict):
    shop = db.session.get(Shop, shop_id)
    if not shop or not shop.is_active:
        return None, err("not_found", "Shop not found", 404)
    if shop.owner_id != identity["id"] and identity["role"] != "admin":
        return None, err("forbidden", "Not your shop", 403)
    return shop, None


@bp.get("/shops/<int:shop_id>/products")
def list_products(shop_id: int):
    shop = db.session.get(Shop, shop_id)
    if not shop or not shop.is_active:
        return err("not_found", "Shop not found", 404)
    category = request.args.get("category", "").strip()
    q = shop.products
    if category:
        q = q.filter_by(category=category)
    products = [p.to_dict(include_history=True) for p in q.order_by(Product.category).all()]
    return ok({"products": products})


@bp.post("/shops/<int:shop_id>/products")
@require_role("shop_owner", "admin")
def create_product(shop_id: int):
    identity = get_jwt_identity()
    shop, error = _assert_shop_owner(shop_id, identity)
    if error:
        return error

    body = request.get_json(silent=True) or {}
    category = body.get("category", "").strip()
    price = body.get("price")

    if not category or price is None:
        return err("invalid_request", "category and price are required")
    try:
        price = float(price)
        if price < 0:
            raise ValueError
    except (TypeError, ValueError):
        return err("invalid_request", "price must be a non-negative number")

    product = Product(
        shop_id=shop_id,
        category=category,
        brand=body.get("brand"),
        model=body.get("model"),
        unit_type=body.get("unit_type", "per_piece"),
        specs=body.get("specs"),
        price=price,
        currency=body.get("currency", "PKR"),
        stock_status=body.get("stock_status", "in_stock"),
    )
    db.session.add(product)
    db.session.flush()  # get product.id before price history
    db.session.add(PriceHistory(product_id=product.id, price=price))
    db.session.commit()
    return ok({"product": product.to_dict(include_history=True)}, status=201)


@bp.patch("/shops/<int:shop_id>/products/<int:product_id>")
@require_role("shop_owner", "admin")
def update_product(shop_id: int, product_id: int):
    identity = get_jwt_identity()
    _, error = _assert_shop_owner(shop_id, identity)
    if error:
        return error

    product = Product.query.filter_by(id=product_id, shop_id=shop_id).first()
    if not product:
        return err("not_found", "Product not found", 404)

    body = request.get_json(silent=True) or {}

    if "price" in body:
        try:
            new_price = float(body["price"])
            if new_price < 0:
                raise ValueError
        except (TypeError, ValueError):
            return err("invalid_request", "price must be a non-negative number")
        if new_price != float(product.price):
            db.session.add(PriceHistory(product_id=product.id, price=new_price))
        product.price = new_price

    for field in ("brand", "model", "unit_type", "specs", "currency", "stock_status", "category"):
        if field in body:
            setattr(product, field, body[field])

    db.session.commit()
    return ok({"product": product.to_dict(include_history=True)})


@bp.delete("/shops/<int:shop_id>/products/<int:product_id>")
@require_role("shop_owner", "admin")
def delete_product(shop_id: int, product_id: int):
    identity = get_jwt_identity()
    _, error = _assert_shop_owner(shop_id, identity)
    if error:
        return error

    product = Product.query.filter_by(id=product_id, shop_id=shop_id).first()
    if not product:
        return err("not_found", "Product not found", 404)

    db.session.delete(product)
    db.session.commit()
    return ok({"message": "deleted"})
