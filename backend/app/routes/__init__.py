from __future__ import annotations

from .auth import bp as auth_bp
from .health import bp as health_bp
from .shops import bp as shops_bp
from .products import bp as products_bp
from .reviews import bp as reviews_bp
from .favorites import bp as favorites_bp
from .admin import bp as admin_bp


def register_routes(app) -> None:
    app.register_blueprint(health_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(shops_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(reviews_bp)
    app.register_blueprint(favorites_bp)
    app.register_blueprint(admin_bp)
