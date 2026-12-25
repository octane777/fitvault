from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.item import ItemPage
from app.services.items import list_items

router = APIRouter(prefix="/items", tags=["items"])


@router.get("", response_model=ItemPage)
def get_items(
    category: Literal["top", "bottom", "outerwear", "footwear", "accessory"] | None = None,
    fit: Literal["wide_leg", "baggy", "boxy", "oversized", "regular"] | None = None,
    max_price: int | None = Query(None, ge=0, le=1_000_000, description="In rupees"),
    page: int = Query(1, ge=1, le=10_000),
    page_size: int = Query(12, ge=1, le=50),
    db: Session = Depends(get_db),
):
    return list_items(db, category, fit, max_price, page, page_size)
