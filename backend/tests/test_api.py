from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db.base import Base
from app.main import app
from app.models import Item, Store
from app.services.items import list_items

client = TestClient(app)


def test_healthz():
    assert client.get("/healthz").status_code == 200


def test_page_size_is_capped():
    assert client.get("/items?page_size=500").status_code == 422


def test_duplicate_outfit_items_rejected():
    entry = {"item_id": 1, "x": 0, "y": 0}
    res = client.post("/outfits", json={"items": [entry, entry]})
    assert res.status_code == 422


def test_list_shows_only_active_cheapest_first():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        store = Store(name="s", url="u")
        for n, (price, status) in enumerate([(300, "active"), (100, "active"), (50, "sold_out")]):
            db.add(Item(store=store, title="t", category="top", fit="boxy",
                        price_paise=price, product_url=str(n), image_url="i", status=status))
        db.commit()
        result = list_items(db, None, None, None, 1, 12)
    assert [i.price_paise for i in result["items"]] == [100, 300]
