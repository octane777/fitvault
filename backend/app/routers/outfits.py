from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.rate_limit import limit_creates
from app.db.session import get_db
from app.schemas.outfit import OutfitIn, OutfitOut
from app.services import outfits as service

router = APIRouter(prefix="/outfits", tags=["outfits"])


@router.post("", response_model=OutfitOut, status_code=201, dependencies=[Depends(limit_creates)])
def create(data: OutfitIn, db: Session = Depends(get_db)):
    outfit = service.create_outfit(db, data)
    if outfit is None:
        raise HTTPException(422, "Items must be available and from different categories")
    return outfit


@router.get("/{slug}", response_model=OutfitOut)
def read(slug: str, db: Session = Depends(get_db)):
    outfit = service.get_outfit(db, slug)
    if outfit is None:
        raise HTTPException(404, "Outfit not found")
    return outfit
