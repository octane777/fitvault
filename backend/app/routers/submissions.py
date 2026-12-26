from typing import Annotated, Literal
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, HttpUrl, UrlConstraints
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.rate_limit import limit_creates
from app.core.security import current_user
from app.db.session import get_db
from app.models import Item, Store, User

router = APIRouter(prefix="/submissions", tags=["submissions"])
Link = Annotated[HttpUrl, UrlConstraints(allowed_schemes=["https"], max_length=500)]


class SubmissionIn(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    store: str = Field(min_length=2, max_length=100)
    category: Literal["top", "bottom", "outerwear", "footwear", "accessory"]
    fit: Literal["wide_leg", "baggy", "boxy", "oversized", "regular"]
    price: int = Field(ge=1, le=1_000_000)
    product_url: Link
    image_url: Link


@router.post("", status_code=201, dependencies=[Depends(limit_creates)])
def submit(data: SubmissionIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    parts = urlsplit(str(data.product_url))
    origin = f"{parts.scheme}://{parts.netloc}/{data.store.lower()}"
    store = db.scalar(select(Store).where(or_(Store.name == data.store, Store.url == origin[:500])))
    db.add(Item(
        store=store or Store(name=data.store, url=origin[:500]), submitted_by=user.id,
        title=data.title, category=data.category, fit=data.fit, price_paise=data.price * 100,
        product_url=str(data.product_url), image_url=str(data.image_url), status="pending",
    ))
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "That product link was already submitted")
    return {"status": "pending"}
