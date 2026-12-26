from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.rate_limit import limit_creates
from app.db.session import get_db
from app.models import Item
from app.schemas.item import ItemOut
from app.services.stylist import ask_gemini, rule_based

router = APIRouter(prefix="/stylist", tags=["stylist"])


class StyleIn(BaseModel):
    prompt: str = Field(min_length=3, max_length=200)
    budget: int | None = Field(None, ge=1, le=1_000_000)


class StyleOut(BaseModel):
    items: list[ItemOut]
    reason: str
    source: str


@router.post("", response_model=StyleOut, dependencies=[Depends(limit_creates)])
def style(data: StyleIn, db: Session = Depends(get_db)):
    items = db.scalars(select(Item).where(Item.status == "active").limit(100)).all()
    db.close()  # don't hold a DB connection while waiting for the AI
    result = ask_gemini(data.prompt, items, data.budget)
    if result:
        return {"items": result[0], "reason": result[1], "source": "ai"}
    picks = rule_based(items, data.budget)
    if not picks:
        raise HTTPException(422, "Nothing fits that budget")
    return {"items": picks, "reason": "A budget-friendly basic outfit.", "source": "rules"}
