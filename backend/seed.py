"""
Seed script – populates SolarMart with realistic demo data.
Run from /opt/solar_panel/backend:
    /opt/solar_panel/.venv/bin/python seed.py
Safe to re-run: clears existing data first (dev only).
"""

import sys
import os

# Make sure the app package is importable
sys.path.insert(0, os.path.dirname(__file__))

from werkzeug.security import generate_password_hash
from app import create_app
from app.extensions import db
from app.models import (
    User, Shop, Product, PriceHistory, Review, Favorite,
    UserRole, ProductCategory, UnitType, StockStatus,
)

app = create_app()

# ─── Data ─────────────────────────────────────────────────────────────────────

USERS = [
    # role, name, email, password
    (UserRole.admin,      "Admin Saab",       "admin@solarmart.pk",        "Admin@123"),
    # shop owners
    (UserRole.shop_owner, "Bilal Tariq",      "bilal@solarsolutions.pk",   "Shop@123"),
    (UserRole.shop_owner, "Hina Zafar",       "hina@greenpowerpk.pk",      "Shop@123"),
    (UserRole.shop_owner, "Kamran Ahmed",     "kamran@sunenergyltd.pk",    "Shop@123"),
    (UserRole.shop_owner, "Asim Raza",        "asim@karachi-solar.pk",     "Shop@123"),
    (UserRole.shop_owner, "Nadia Iqbal",      "nadia@islamabadsolar.pk",   "Shop@123"),
    # customers
    (UserRole.customer,   "Ahmed Hussain",    "ahmed@gmail.com",           "Test@123"),
    (UserRole.customer,   "Sara Khan",        "sara@gmail.com",            "Test@123"),
    (UserRole.customer,   "Usman Malik",      "usman@gmail.com",           "Test@123"),
    (UserRole.customer,   "Fatima Noor",      "fatima@gmail.com",          "Test@123"),
    (UserRole.customer,   "Zain Abbas",       "zain@gmail.com",            "Test@123"),
]

SHOPS = [
    # owner_idx (0-based into shop owners list), name, description, city, area, address, lat, lng, phone, whatsapp, is_verified
    (
        0, "Solar Solutions Lahore",
        "Lahore's most trusted solar shop since 2015. We carry top brands like Jinko, Canadian Solar and Huawei inverters. Free site survey included.",
        "Lahore", "Gulberg",
        "Shop 12, Main Boulevard, Gulberg III, Lahore",
        31.5204, 74.3587,
        "+92-42-35761234", "+923001234567", True,
    ),
    (
        0, "SunPower Lahore DHA",
        "Premium solar solutions for DHA and Cantt residents. Specialising in hybrid systems and net metering applications.",
        "Lahore", "DHA Phase 5",
        "Plot 45-C, Commercial Area, DHA Phase 5, Lahore",
        31.4816, 74.4052,
        "+92-42-35897654", "+923211234567", True,
    ),
    (
        1, "Green Power Pakistan",
        "Eco-friendly solar systems for homes and businesses. Certified installers with 5-year workmanship warranty.",
        "Lahore", "Johar Town",
        "45-B, Sector D2, Johar Town, Lahore",
        31.4697, 74.2728,
        "+92-42-35432198", "+923451234567", True,
    ),
    (
        2, "Sun Energy Ltd",
        "Leading solar EPC company in Karachi. We handle everything from design to commissioning for residential and commercial projects.",
        "Karachi", "Clifton",
        "Office 301, Clifton Centre, Block 5, Clifton, Karachi",
        24.8138, 67.0300,
        "+92-21-35867432", "+923121234567", True,
    ),
    (
        3, "Karachi Solar Depot",
        "Wholesale and retail solar equipment. Best prices guaranteed on panels, inverters and batteries. Walk-in welcome.",
        "Karachi", "SITE Area",
        "Plot C-47, SITE Industrial Area, Karachi",
        24.8985, 67.0282,
        "+92-21-32567891", "+923341234567", False,
    ),
    (
        4, "Islamabad Solar Hub",
        "Serving twin cities with premium solar installations. Authorised dealer for SolarEdge and Fronius inverters.",
        "Islamabad", "F-10 Markaz",
        "Shop 8, F-10 Markaz, Islamabad",
        33.6844, 73.0479,
        "+92-51-2345678",  "+923001234568", True,
    ),
]

# Products per shop: list of dicts
PRODUCTS_BY_SHOP = [
    # Shop 0 – Solar Solutions Lahore
    [
        dict(category=ProductCategory.panel, brand="Jinko Solar", model="Tiger Neo N-type 580W",
             unit_type=UnitType.per_piece, price=38500,
             specs={"wattage": 580, "type": "Mono PERC N-type", "efficiency": "22.3%", "warranty_years": 25},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.panel, brand="Canadian Solar", model="HiKu7 580W",
             unit_type=UnitType.per_piece, price=36000,
             specs={"wattage": 580, "type": "Mono PERC", "efficiency": "21.8%", "warranty_years": 25},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.inverter, brand="Huawei", model="SUN2000-6KTL-M1",
             unit_type=UnitType.per_piece, price=95000,
             specs={"power_kw": 6, "type": "On-Grid String", "efficiency": "98.6%", "warranty_years": 10},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.inverter, brand="Growatt", model="SPF 5000ES",
             unit_type=UnitType.per_piece, price=75000,
             specs={"power_kw": 5, "type": "Hybrid Off-Grid", "efficiency": "93%", "warranty_years": 5},
             stock_status=StockStatus.limited),
        dict(category=ProductCategory.battery, brand="PylonTech", model="US3000C 3.5kWh",
             unit_type=UnitType.per_piece, price=85000,
             specs={"capacity_kwh": 3.5, "chemistry": "LiFePO4", "cycles": 6000, "warranty_years": 10},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.service, brand=None, model="5kW Complete Installation",
             unit_type=UnitType.per_set, price=25000,
             specs={"includes": "mounting, wiring, AC/DC breakers, earthing, net meter application"},
             stock_status=StockStatus.in_stock),
    ],
    # Shop 1 – SunPower Lahore DHA
    [
        dict(category=ProductCategory.panel, brand="JA Solar", model="JAM72D40 580W Bifacial",
             unit_type=UnitType.per_piece, price=37000,
             specs={"wattage": 580, "type": "Bifacial Mono PERC", "efficiency": "22.0%", "warranty_years": 25},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.inverter, brand="SolarEdge", model="SE6000H",
             unit_type=UnitType.per_piece, price=145000,
             specs={"power_kw": 6, "type": "HD-Wave On-Grid", "efficiency": "99%", "warranty_years": 12},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.battery, brand="Tesla Powerwall", model="Powerwall 2",
             unit_type=UnitType.per_piece, price=950000,
             specs={"capacity_kwh": 13.5, "chemistry": "Li-Ion NCA", "warranty_years": 10},
             stock_status=StockStatus.limited),
        dict(category=ProductCategory.mounting, brand="K2 Systems", model="Pitched Roof Kit",
             unit_type=UnitType.per_set, price=18000,
             specs={"panel_count": 10, "material": "Aluminium", "wind_load": "130km/h"},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.service, brand=None, model="10kW Hybrid System",
             unit_type=UnitType.per_set, price=55000,
             specs={"includes": "design, installation, commissioning, net metering, 1yr monitoring"},
             stock_status=StockStatus.in_stock),
    ],
    # Shop 2 – Green Power Pakistan
    [
        dict(category=ProductCategory.panel, brand="Risen Energy", model="RSM110-8 560W",
             unit_type=UnitType.per_piece, price=34000,
             specs={"wattage": 560, "type": "Mono PERC", "efficiency": "21.4%", "warranty_years": 25},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.inverter, brand="Fronius", model="Primo 6.0-1",
             unit_type=UnitType.per_piece, price=115000,
             specs={"power_kw": 6, "type": "On-Grid", "efficiency": "98.1%", "warranty_years": 10},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.battery, brand="Ritar", model="RA12-200D 200Ah",
             unit_type=UnitType.per_piece, price=28000,
             specs={"capacity_ah": 200, "voltage": 12, "chemistry": "AGM", "warranty_years": 2},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.wiring, brand="Pakistan Cables", model="4mm² DC Cable",
             unit_type=UnitType.per_piece, price=120,
             specs={"cross_section": "4mm²", "type": "Single Core DC Solar", "per_meter": True},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.accessory, brand="Schneider", model="MPPT 60A Charge Controller",
             unit_type=UnitType.per_piece, price=22000,
             specs={"type": "MPPT", "max_current_a": 60, "warranty_years": 2},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.service, brand=None, model="3kW Off-Grid Installation",
             unit_type=UnitType.per_set, price=18000,
             specs={"includes": "mounting, wiring, breakers, earthing"},
             stock_status=StockStatus.in_stock),
    ],
    # Shop 3 – Sun Energy Ltd (Karachi)
    [
        dict(category=ProductCategory.panel, brand="Longi Solar", model="Hi-MO 6 580W",
             unit_type=UnitType.per_piece, price=37500,
             specs={"wattage": 580, "type": "Mono PERC", "efficiency": "22.1%", "warranty_years": 25},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.panel, brand="Jinko Solar", model="Tiger Neo 555W",
             unit_type=UnitType.per_piece, price=35000,
             specs={"wattage": 555, "type": "Mono N-type", "efficiency": "21.4%", "warranty_years": 25},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.inverter, brand="Sungrow", model="SH10RT",
             unit_type=UnitType.per_piece, price=185000,
             specs={"power_kw": 10, "type": "Hybrid", "efficiency": "98.4%", "warranty_years": 10},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.battery, brand="BYD", model="Battery-Box Premium HVS 10.2",
             unit_type=UnitType.per_piece, price=420000,
             specs={"capacity_kwh": 10.2, "chemistry": "LFP", "cycles": 8000, "warranty_years": 10},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.mounting, brand="IronRidge", model="Flat Roof Ballast",
             unit_type=UnitType.per_set, price=28000,
             specs={"panel_count": 20, "type": "Ballasted no-penetration", "material": "Aluminium"},
             stock_status=StockStatus.limited),
        dict(category=ProductCategory.service, brand=None, model="Commercial Rooftop Survey & Design",
             unit_type=UnitType.per_piece, price=15000,
             specs={"includes": "site survey, shade analysis, layout design, proposal"},
             stock_status=StockStatus.in_stock),
    ],
    # Shop 4 – Karachi Solar Depot
    [
        dict(category=ProductCategory.panel, brand="Astronergy", model="CHSM72M-HC 545W",
             unit_type=UnitType.per_piece, price=32000,
             specs={"wattage": 545, "type": "Mono PERC", "efficiency": "20.9%", "warranty_years": 25},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.inverter, brand="Growatt", model="MIN 6000TL-X",
             unit_type=UnitType.per_piece, price=62000,
             specs={"power_kw": 6, "type": "On-Grid", "efficiency": "97.6%", "warranty_years": 5},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.battery, brand="Narada", model="REXC200 200Ah",
             unit_type=UnitType.per_piece, price=25000,
             specs={"capacity_ah": 200, "voltage": 12, "chemistry": "Lead-Acid Tubular", "warranty_years": 2},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.wiring, brand="FAST Cables", model="6mm² DC Solar Cable",
             unit_type=UnitType.per_piece, price=175,
             specs={"cross_section": "6mm²", "type": "Double Insulated XLPE", "per_meter": True},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.accessory, brand="Victron Energy", model="SmartShunt 500A",
             unit_type=UnitType.per_piece, price=18500,
             specs={"max_current_a": 500, "bluetooth": True},
             stock_status=StockStatus.out_of_stock),
    ],
    # Shop 5 – Islamabad Solar Hub
    [
        dict(category=ProductCategory.panel, brand="Longi Solar", model="Hi-MO X6 605W",
             unit_type=UnitType.per_piece, price=42000,
             specs={"wattage": 605, "type": "Mono PERC N-type", "efficiency": "23.0%", "warranty_years": 30},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.inverter, brand="SolarEdge", model="SE10K-RWS",
             unit_type=UnitType.per_piece, price=225000,
             specs={"power_kw": 10, "type": "Hybrid with backup", "efficiency": "99%", "warranty_years": 12},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.inverter, brand="Fronius", model="Symo GEN24 10.0 Plus",
             unit_type=UnitType.per_piece, price=210000,
             specs={"power_kw": 10, "type": "Hybrid", "efficiency": "98.4%", "warranty_years": 10},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.battery, brand="PylonTech", model="Force H2 10kWh",
             unit_type=UnitType.per_piece, price=380000,
             specs={"capacity_kwh": 10, "chemistry": "LiFePO4", "cycles": 10000, "warranty_years": 10},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.mounting, brand="Renusol", model="Console+ Pitched Roof",
             unit_type=UnitType.per_set, price=22000,
             specs={"panel_count": 12, "material": "Aluminium anodised", "wind_load": "180km/h"},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.accessory, brand="Kaco", model="DC surge protector Type 2",
             unit_type=UnitType.per_piece, price=8500,
             specs={"protection": "Type 2 SPD", "max_voltage": "1000V"},
             stock_status=StockStatus.in_stock),
        dict(category=ProductCategory.service, brand=None, model="Full 10kW Hybrid Package",
             unit_type=UnitType.per_set, price=65000,
             specs={"includes": "design, permits, installation, commissioning, net metering, 2yr monitoring"},
             stock_status=StockStatus.in_stock),
    ],
]

# Reviews: (customer_idx 0-4, shop_idx 0-5, rating, comment)
REVIEWS = [
    (0, 0, 5, "Excellent service! Got a 10kW system installed and it's been running perfectly for 6 months. Team was professional and cleaned up after themselves."),
    (1, 0, 4, "Good panels and quick delivery. Inverter setup took longer than expected but overall happy with the result."),
    (2, 0, 5, "Bilal and his team are amazing. They sorted out my net metering application in just 2 weeks. Highly recommend!"),
    (3, 1, 5, "Top-notch installation in DHA. SolarEdge system is fantastic — can monitor each panel individually. Worth every rupee."),
    (4, 1, 4, "Premium products but slightly expensive. Quality is undeniable though. Powerwall is a game-changer during outages."),
    (0, 2, 4, "Green Power did a solid job on my 5kW off-grid setup in Johar Town. Prices are fair and they explained everything clearly."),
    (1, 2, 3, "Product quality is good but after-sales support could be better. Had to call multiple times for a minor issue."),
    (2, 3, 5, "Sun Energy handled our 50kW commercial project brilliantly. On time, on budget. Will use again for next phase."),
    (3, 3, 5, "Very professional company. Sungrow hybrid system works great even on cloudy days in Karachi."),
    (4, 3, 4, "Great products, took a bit long to get the batteries in stock but they kept us updated throughout."),
    (0, 4, 3, "Cheap prices but you have to know what you're buying. Staff isn't very knowledgeable but prices make up for it."),
    (1, 4, 4, "Good for wholesale quantities. Got 20 panels at a great price. No installation service though."),
    (2, 5, 5, "Best solar shop in Islamabad without question. The Longi 605W panels are top spec. Fronius hybrid is silent and efficient."),
    (3, 5, 5, "Nadia's team installed our 15kW system in 3 days. The monitoring app is great. electricity bills gone to zero!"),
    (4, 5, 4, "Very knowledgeable staff. Helped us choose the right battery size for our 8-hour backup requirement. Honest advice."),
]

# Favorites: (customer_idx, shop_idx)
FAVORITES = [
    (0, 0), (0, 5),
    (1, 1), (1, 3),
    (2, 0), (2, 2),
    (3, 3), (3, 5),
    (4, 1), (4, 4),
]

# ─── Seed Function ─────────────────────────────────────────────────────────────

def seed():
    with app.app_context():
        print("⚡ Clearing existing data …")
        db.session.execute(db.delete(Favorite))
        db.session.execute(db.delete(Review))
        db.session.execute(db.delete(PriceHistory))
        db.session.execute(db.delete(Product))
        db.session.execute(db.delete(Shop))
        db.session.execute(db.delete(User))
        db.session.commit()

        # ── Users ──────────────────────────────────────────────────────────
        print("👤 Creating users …")
        users: list[User] = []
        for role, name, email, password in USERS:
            u = User(
                role=role,
                name=name,
                email=email,
                password_hash=generate_password_hash(password),
            )
            db.session.add(u)
            users.append(u)
        db.session.flush()  # get IDs without committing

        # Split into owners and customers
        admin_user = users[0]  # noqa: F841
        shop_owners = users[1:6]   # indices 1-5
        customers   = users[6:11]  # indices 6-10

        # ── Shops ──────────────────────────────────────────────────────────
        print("🏪 Creating shops …")
        shops: list[Shop] = []
        for owner_idx, name, desc, city, area, address, lat, lng, phone, wa, verified in SHOPS:
            s = Shop(
                owner_id=shop_owners[owner_idx].id,
                name=name,
                description=desc,
                city=city,
                area=area,
                address=address,
                lat=lat,
                lng=lng,
                phone=phone,
                whatsapp=wa,
                is_verified=verified,
            )
            db.session.add(s)
            shops.append(s)
        db.session.flush()

        # ── Products + Price History ───────────────────────────────────────
        print("☀️  Creating products …")
        for shop_idx, product_list in enumerate(PRODUCTS_BY_SHOP):
            for p_data in product_list:
                p = Product(shop_id=shops[shop_idx].id, **p_data)
                db.session.add(p)
                db.session.flush()  # get product ID
                ph = PriceHistory(product_id=p.id, price=p_data["price"])
                db.session.add(ph)

        # ── Reviews ───────────────────────────────────────────────────────
        print("⭐ Creating reviews …")
        for cust_idx, shop_idx, rating, comment in REVIEWS:
            r = Review(
                shop_id=shops[shop_idx].id,
                user_id=customers[cust_idx].id,
                rating=rating,
                comment=comment,
            )
            db.session.add(r)

        # ── Favorites ─────────────────────────────────────────────────────
        print("❤️  Creating favorites …")
        for cust_idx, shop_idx in FAVORITES:
            f = Favorite(
                user_id=customers[cust_idx].id,
                shop_id=shops[shop_idx].id,
            )
            db.session.add(f)

        db.session.commit()

        print("\n✅ Seed complete!\n")
        print("=" * 52)
        print(f"  Admin       admin@solarmart.pk       Admin@123")
        print(f"  Shop owner  bilal@solarsolutions.pk  Shop@123")
        print(f"  Shop owner  hina@greenpowerpk.pk     Shop@123")
        print(f"  Shop owner  kamran@sunenergyltd.pk   Shop@123")
        print(f"  Shop owner  asim@karachi-solar.pk    Shop@123")
        print(f"  Shop owner  nadia@islamabadsolar.pk  Shop@123")
        print(f"  Customer    ahmed@gmail.com          Test@123")
        print(f"  Customer    sara@gmail.com           Test@123")
        print(f"  Customer    usman@gmail.com          Test@123")
        print(f"  Customer    fatima@gmail.com         Test@123")
        print(f"  Customer    zain@gmail.com           Test@123")
        print("=" * 52)
        print(f"\n  Shops:    {len(shops)}   |  Reviews: {len(REVIEWS)}")
        total_products = sum(len(p) for p in PRODUCTS_BY_SHOP)
        print(f"  Products: {total_products}  |  Favorites: {len(FAVORITES)}")
        print()


if __name__ == "__main__":
    seed()
