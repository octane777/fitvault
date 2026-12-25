from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Item


def list_items(db: Session, category: str | None, fit: str | None,
               max_price: int | None, page: int, page_size: int):
    filters = [Item.status == "active"]
    if category:
        filters.append(Item.category == category)
    if fit:
        filters.append(Item.fit == fit)
    if max_price is not None:
        filters.append(Item.price_paise <= max_price * 100)

    total = db.scalar(select(func.count()).select_from(Item).where(*filters))
    items = db.scalars(
        select(Item).where(*filters)
        .order_by(Item.price_paise, Item.id)  # id breaks ties: stable pages
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    return {"items": items, "total": total, "page": page, "page_size": page_size}
