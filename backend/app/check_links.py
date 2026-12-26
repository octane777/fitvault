from datetime import datetime, timezone

import httpx
from sqlalchemy import select

from app.db.session import SessionLocal
from app.models import Item


def next_state(status: str, fails: int, code: int | None, html: str) -> tuple[str, int]:
    if code in (404, 410):
        fails += 1
        return ("broken" if fails >= 3 else status), fails
    if code == 200:
        sold = "schema.org/OutOfStock" in html and "schema.org/InStock" not in html
        return ("sold_out" if sold else "active"), 0
    return status, fails  # temporary or unknown: change nothing


def fetch(client: httpx.Client, url: str) -> tuple[int | None, str]:
    try:
        res = client.get(url)
        return res.status_code, res.text
    except httpx.HTTPError:
        return None, ""


def main() -> None:
    with SessionLocal() as db:
        rows = db.execute(
            select(Item.id, Item.product_url)
            .where(Item.status != "pending", ~Item.product_url.like("https://example.com/%"))
            .order_by(Item.last_checked_at.asc().nulls_first())
            .limit(50)
        ).all()

    with httpx.Client(timeout=10, follow_redirects=True) as client:
        results = [(item_id, *fetch(client, url)) for item_id, url in rows]

    with SessionLocal.begin() as db:
        for item_id, code, html in results:
            item = db.get(Item, item_id)
            item.status, item.failed_checks = next_state(item.status, item.failed_checks, code, html)
            item.last_checked_at = datetime.now(timezone.utc)
    print(f"Checked {len(results)} items")


if __name__ == "__main__":
    main()
