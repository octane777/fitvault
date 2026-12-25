from sqlalchemy import CheckConstraint, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, CreatedAt
from app.models.item import Item


class Outfit(CreatedAt, Base):
    __tablename__ = "outfits"

    id: Mapped[int] = mapped_column(primary_key=True)
    # Nullable so guests can share a board without signing up.
    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(80))
    slug: Mapped[str] = mapped_column(String(32), unique=True)
    is_public: Mapped[bool] = mapped_column(default=True)

    entries: Mapped[list["OutfitItem"]] = relationship(
        cascade="all, delete-orphan", order_by="OutfitItem.z_index")


class OutfitItem(Base):
    __tablename__ = "outfit_items"
    __table_args__ = (CheckConstraint("scale > 0", name="scale_positive"),)

    outfit_id: Mapped[int] = mapped_column(
        ForeignKey("outfits.id", ondelete="CASCADE"), primary_key=True)
    item_id: Mapped[int] = mapped_column(
        ForeignKey("items.id", ondelete="RESTRICT"), primary_key=True, index=True)
    x: Mapped[float] = mapped_column(default=0)
    y: Mapped[float] = mapped_column(default=0)
    scale: Mapped[float] = mapped_column(default=1)
    z_index: Mapped[int] = mapped_column(default=0)

    item: Mapped[Item] = relationship()
