from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, CreatedAt


class Store(CreatedAt, Base):
    __tablename__ = "stores"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    url: Mapped[str] = mapped_column(String(500), unique=True)

    items: Mapped[list["Item"]] = relationship(back_populates="store")


class StoreUpvote(CreatedAt, Base):
    __tablename__ = "store_upvotes"

    # Composite primary key: one vote per user per store, enforced by the DB.
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    store_id: Mapped[int] = mapped_column(
        ForeignKey("stores.id", ondelete="CASCADE"), primary_key=True, index=True)


class Item(CreatedAt, Base):
    __tablename__ = "items"
    __table_args__ = (
        CheckConstraint("price_paise >= 0", name="price_non_negative"),
        CheckConstraint("category IN ('top','bottom','outerwear','footwear','accessory')",
                        name="category_valid"),
        CheckConstraint("fit IN ('wide_leg','baggy','boxy','oversized','regular')",
                        name="fit_valid"),
        CheckConstraint("status IN ('pending','active','sold_out','broken')",
                        name="status_valid"),
        Index(None, "status", "category", "price_paise"),
        Index(None, "status", "fit"),
        Index(None, "status", "last_checked_at"),  # health-check queue
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    store_id: Mapped[int] = mapped_column(
        ForeignKey("stores.id", ondelete="RESTRICT"), index=True)
    submitted_by: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"))
    title: Mapped[str] = mapped_column(String(150))
    category: Mapped[str] = mapped_column(String(20))
    fit: Mapped[str] = mapped_column(String(20))
    price_paise: Mapped[int]  # integer money, no float rounding
    product_url: Mapped[str] = mapped_column(String(500), unique=True)
    image_url: Mapped[str] = mapped_column(String(500))
    status: Mapped[str] = mapped_column(String(20), default="pending")
    failed_checks: Mapped[int] = mapped_column(default=0)
    last_checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    store: Mapped[Store] = relationship(back_populates="items")
