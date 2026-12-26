import secrets

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models import Item, Outfit, OutfitItem
from app.schemas.outfit import OutfitIn


def create_outfit(db: Session, data: OutfitIn, user_id: int | None = None) -> Outfit | None:
    ids = [e.item_id for e in data.items]
    found = db.scalars(select(Item).where(Item.id.in_(ids), Item.status == "active")).all()
    # Every item must exist, and only one per category is allowed
    if len(found) != len(ids) or len({i.category for i in found}) != len(found):
        return None

    by_id = {i.id: i for i in found}
    outfit = Outfit(user_id=user_id, title=data.title, slug=secrets.token_urlsafe(8))
    outfit.entries = [
        OutfitItem(item=by_id[e.item_id], x=e.x, y=e.y, z_index=z)
        for z, e in enumerate(data.items)
    ]
    db.add(outfit)
    db.commit()
    return outfit


def get_outfit(db: Session, slug: str) -> Outfit | None:
    return db.scalar(
        select(Outfit)
        .where(Outfit.slug == slug, Outfit.is_public)
        .options(selectinload(Outfit.entries).joinedload(OutfitItem.item))
    )
