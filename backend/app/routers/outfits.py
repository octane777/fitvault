from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.rate_limit import limit_creates
from app.core.security import current_user, optional_user
from app.db.session import get_db
from app.models import Outfit, User
from sqlalchemy import select
from app.schemas.outfit import OutfitIn, OutfitOut
from app.services import outfits as service

router = APIRouter(prefix="/outfits", tags=["outfits"])


@router.post("", response_model=OutfitOut, status_code=201, dependencies=[Depends(limit_creates)])
def create(data: OutfitIn, db: Session = Depends(get_db), user: User | None = Depends(optional_user)):
    outfit = service.create_outfit(db, data, user.id if user else None)
    if outfit is None:
        raise HTTPException(422, "Items must be available and from different categories")
    return outfit


@router.get("/mine")
def mine(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.execute(select(Outfit.slug, Outfit.title, Outfit.created_at)
                      .where(Outfit.user_id == user.id)
                      .order_by(Outfit.id.desc()).limit(20))
    return [row._asdict() for row in rows]


@router.get("/{slug}", response_model=OutfitOut)
def read(slug: str, db: Session = Depends(get_db)):
    outfit = service.get_outfit(db, slug)
    if outfit is None:
        raise HTTPException(404, "Outfit not found")
    return outfit
