"""Sample data for development. Safe to run more than once."""
from sqlalchemy import select

from app.db.session import SessionLocal
from app.models import Item, Store

STORES = ["Sample Thrift Co", "Demo Indie Studio"]

# title, category, fit, price in rupees, store index
ITEMS = [
    ("Washed Wide-Leg Jeans", "bottom", "wide_leg", 1299, 0),
    ("Baggy Cargo Pants", "bottom", "baggy", 1499, 1),
    ("Boxy Graphic Tee", "top", "boxy", 699, 0),
    ("Oversized Hoodie", "top", "oversized", 1599, 1),
    ("Boxy Denim Jacket", "outerwear", "boxy", 1899, 0),
    ("Oversized Bomber", "outerwear", "oversized", 2199, 1),
    ("Retro Sneakers", "footwear", "regular", 2499, 0),
    ("Canvas Tote", "accessory", "regular", 399, 1),
]


def slugify(text: str) -> str:
    return text.lower().replace(" ", "-")


def seed() -> None:
    with SessionLocal.begin() as db:  # one transaction: all or nothing
        stores = []
        for name in STORES:
            store = db.scalar(select(Store).where(Store.name == name))
            if store is None:
                store = Store(name=name, url=f"https://example.com/{slugify(name)}")
                db.add(store)
            stores.append(store)

        added = 0
        for title, category, fit, rupees, i in ITEMS:
            url = f"https://example.com/items/{slugify(title)}"
            if db.scalar(select(Item.id).where(Item.product_url == url)):
                continue
            db.add(Item(
                store=stores[i], title=title, category=category, fit=fit,
                price_paise=rupees * 100, product_url=url,
                image_url="https://placehold.co/600x800", status="active",
            ))
            added += 1
    print(f"Added {added} items")


if __name__ == "__main__":
    seed()
