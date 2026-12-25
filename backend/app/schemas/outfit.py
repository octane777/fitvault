from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.item import ItemOut


class EntryIn(BaseModel):
    item_id: int = Field(ge=1, le=2_147_483_647)
    x: float = Field(ge=0, le=100)
    y: float = Field(ge=0, le=100)


class OutfitIn(BaseModel):
    title: str = Field("My outfit", min_length=1, max_length=80)
    items: list[EntryIn] = Field(min_length=1, max_length=5)

    @field_validator("items")
    @classmethod
    def no_duplicates(cls, v: list[EntryIn]) -> list[EntryIn]:
        if len({e.item_id for e in v}) != len(v):
            raise ValueError("Each item can appear only once")
        return v


class EntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    item: ItemOut
    x: float
    y: float


class OutfitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    title: str
    entries: list[EntryOut]
