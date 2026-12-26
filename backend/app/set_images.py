from pathlib import Path

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models import Item

FOLDER = Path(__file__).parents[2] / "frontend" / "public" / "items"


def main() -> None:
    files = {f.stem: f.name for f in FOLDER.iterdir()}
    with SessionLocal.begin() as db:
        items = db.scalars(select(Item)).all()
        slugs = {i.title.lower().replace(" ", "-"): i for i in items}
        if "boxy-red-shirt" in files and "boxy-red-shirt" not in slugs:
            shirt = Item(store_id=items[0].store_id, title="Boxy Red Shirt", category="top",
                         fit="boxy", price_paise=89900, image_url="", status="active",
                         product_url="https://example.com/items/boxy-red-shirt")
            db.add(shirt)
            slugs["boxy-red-shirt"] = shirt
        for slug, item in slugs.items():
            if slug in files:
                item.image_url = f"/items/{files[slug]}"
            else:
                print("No photo for", slug)


if __name__ == "__main__":
    main()
