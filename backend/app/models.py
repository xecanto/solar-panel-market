from __future__ import annotations

import enum
from datetime import datetime, timezone

from .extensions import db


# ─── Enums ────────────────────────────────────────────────────────────────────

class UserRole(str, enum.Enum):
    customer = "customer"
    shop_owner = "shop_owner"
    admin = "admin"


class ProductCategory(str, enum.Enum):
    panel = "panel"
    inverter = "inverter"
    battery = "battery"
    mounting = "mounting"
    wiring = "wiring"
    accessory = "accessory"
    service = "service"


class UnitType(str, enum.Enum):
    per_watt = "per_watt"
    per_piece = "per_piece"
    per_kw = "per_kw"
    per_set = "per_set"


class StockStatus(str, enum.Enum):
    in_stock = "in_stock"
    out_of_stock = "out_of_stock"
    limited = "limited"


# ─── Helper ───────────────────────────────────────────────────────────────────

def _now() -> datetime:
    return datetime.now(timezone.utc)


# ─── Models ───────────────────────────────────────────────────────────────────

class User(db.Model):
    __tablename__ = "users"

    id: db.Mapped[int] = db.mapped_column(primary_key=True)
    email: db.Mapped[str] = db.mapped_column(db.String(255), unique=True, nullable=False, index=True)
    password_hash: db.Mapped[str] = db.mapped_column(db.String(255), nullable=False)
    name: db.Mapped[str] = db.mapped_column(db.String(120), nullable=False)
    role: db.Mapped[str] = db.mapped_column(db.String(20), nullable=False, default=UserRole.customer)
    created_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now)

    shops = db.relationship("Shop", back_populates="owner", lazy="dynamic")
    reviews = db.relationship("Review", back_populates="author", lazy="dynamic")
    favorites = db.relationship("Favorite", back_populates="user", lazy="dynamic")

    def to_dict(self) -> dict:
        return {"id": self.id, "name": self.name, "email": self.email, "role": self.role}


class Shop(db.Model):
    __tablename__ = "shops"

    id: db.Mapped[int] = db.mapped_column(primary_key=True)
    owner_id: db.Mapped[int] = db.mapped_column(db.ForeignKey("users.id"), nullable=False)
    name: db.Mapped[str] = db.mapped_column(db.String(200), nullable=False)
    description: db.Mapped[str | None] = db.mapped_column(db.Text)
    city: db.Mapped[str] = db.mapped_column(db.String(100), nullable=False)
    area: db.Mapped[str | None] = db.mapped_column(db.String(100))
    address: db.Mapped[str | None] = db.mapped_column(db.String(300))
    lat: db.Mapped[float | None] = db.mapped_column(db.Float)
    lng: db.Mapped[float | None] = db.mapped_column(db.Float)
    phone: db.Mapped[str | None] = db.mapped_column(db.String(30))
    whatsapp: db.Mapped[str | None] = db.mapped_column(db.String(30))
    is_verified: db.Mapped[bool] = db.mapped_column(default=False)
    is_active: db.Mapped[bool] = db.mapped_column(default=True)
    created_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now)
    updated_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now, onupdate=_now)

    owner = db.relationship("User", back_populates="shops")
    products = db.relationship("Product", back_populates="shop", lazy="dynamic", cascade="all, delete-orphan")
    reviews = db.relationship("Review", back_populates="shop", lazy="dynamic", cascade="all, delete-orphan")
    favorites = db.relationship("Favorite", back_populates="shop", lazy="dynamic", cascade="all, delete-orphan")

    @property
    def avg_rating(self) -> float | None:
        from sqlalchemy import func
        result = db.session.query(func.avg(Review.rating)).filter(
            Review.shop_id == self.id, Review.is_flagged == False
        ).scalar()
        return round(float(result), 1) if result else None

    @property
    def review_count(self) -> int:
        return self.reviews.filter_by(is_flagged=False).count()

    def to_dict(self, include_owner: bool = False) -> dict:
        data: dict = {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "city": self.city,
            "area": self.area,
            "address": self.address,
            "lat": self.lat,
            "lng": self.lng,
            "phone": self.phone,
            "whatsapp": self.whatsapp,
            "is_verified": self.is_verified,
            "avg_rating": self.avg_rating,
            "review_count": self.review_count,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }
        if include_owner:
            data["owner"] = self.owner.to_dict()
        return data


class Product(db.Model):
    __tablename__ = "products"

    id: db.Mapped[int] = db.mapped_column(primary_key=True)
    shop_id: db.Mapped[int] = db.mapped_column(db.ForeignKey("shops.id"), nullable=False)
    category: db.Mapped[str] = db.mapped_column(db.String(30), nullable=False)
    brand: db.Mapped[str | None] = db.mapped_column(db.String(100))
    model: db.Mapped[str | None] = db.mapped_column(db.String(100))
    unit_type: db.Mapped[str] = db.mapped_column(db.String(20), nullable=False, default=UnitType.per_piece)
    specs: db.Mapped[dict | None] = db.mapped_column(db.JSON)
    price: db.Mapped[float] = db.mapped_column(db.Numeric(12, 2), nullable=False)
    currency: db.Mapped[str] = db.mapped_column(db.String(5), default="PKR")
    stock_status: db.Mapped[str] = db.mapped_column(db.String(20), default=StockStatus.in_stock)
    created_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now)
    updated_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now, onupdate=_now)

    shop = db.relationship("Shop", back_populates="products")
    price_history = db.relationship("PriceHistory", back_populates="product", lazy="dynamic",
                                    cascade="all, delete-orphan")

    def to_dict(self, include_history: bool = False) -> dict:
        data: dict = {
            "id": self.id,
            "shop_id": self.shop_id,
            "category": self.category,
            "brand": self.brand,
            "model": self.model,
            "unit_type": self.unit_type,
            "specs": self.specs,
            "price": float(self.price),
            "currency": self.currency,
            "stock_status": self.stock_status,
            "updated_at": self.updated_at.isoformat(),
        }
        if include_history:
            data["price_history"] = [h.to_dict() for h in
                                     self.price_history.order_by(PriceHistory.recorded_at.desc()).limit(10)]
        return data


class PriceHistory(db.Model):
    __tablename__ = "price_history"

    id: db.Mapped[int] = db.mapped_column(primary_key=True)
    product_id: db.Mapped[int] = db.mapped_column(db.ForeignKey("products.id"), nullable=False)
    price: db.Mapped[float] = db.mapped_column(db.Numeric(12, 2), nullable=False)
    recorded_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now)

    product = db.relationship("Product", back_populates="price_history")

    def to_dict(self) -> dict:
        return {"price": float(self.price), "recorded_at": self.recorded_at.isoformat()}


class Review(db.Model):
    __tablename__ = "reviews"
    __table_args__ = (db.UniqueConstraint("shop_id", "user_id", name="uq_review_shop_user"),)

    id: db.Mapped[int] = db.mapped_column(primary_key=True)
    shop_id: db.Mapped[int] = db.mapped_column(db.ForeignKey("shops.id"), nullable=False)
    user_id: db.Mapped[int] = db.mapped_column(db.ForeignKey("users.id"), nullable=False)
    rating: db.Mapped[int] = db.mapped_column(nullable=False)  # 1-5
    comment: db.Mapped[str | None] = db.mapped_column(db.Text)
    is_flagged: db.Mapped[bool] = db.mapped_column(default=False)
    created_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now)
    updated_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now, onupdate=_now)

    shop = db.relationship("Shop", back_populates="reviews")
    author = db.relationship("User", back_populates="reviews")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "shop_id": self.shop_id,
            "rating": self.rating,
            "comment": self.comment,
            "is_flagged": self.is_flagged,
            "author": self.author.to_dict(),
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }


class Favorite(db.Model):
    __tablename__ = "favorites"
    __table_args__ = (db.UniqueConstraint("user_id", "shop_id", name="uq_favorite_user_shop"),)

    id: db.Mapped[int] = db.mapped_column(primary_key=True)
    user_id: db.Mapped[int] = db.mapped_column(db.ForeignKey("users.id"), nullable=False)
    shop_id: db.Mapped[int] = db.mapped_column(db.ForeignKey("shops.id"), nullable=False)
    created_at: db.Mapped[datetime] = db.mapped_column(db.DateTime(timezone=True), default=_now)

    user = db.relationship("User", back_populates="favorites")
    shop = db.relationship("Shop", back_populates="favorites")
