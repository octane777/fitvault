"""Approve or reject submissions: python -m app.review"""
from sqlalchemy import select

from app.db.session import SessionLocal
from app.models import Item

with SessionLocal() as db:
    for item in db.scalars(select(Item).where(Item.status == "pending")).all():
        print(f"\n{item.title} | Rs {item.price_paise // 100}\n{item.product_url}\n{item.image_url}")
        answer = input("a = approve, r = reject, Enter = skip: ").strip().lower()
        if answer == "a":
            item.status = "active"
        elif answer == "r":
            db.delete(item)
        db.commit()
print("No more submissions.")
