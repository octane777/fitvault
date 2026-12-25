from pydantic import BaseModel, ConfigDict


class ItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    store_id: int
    title: str
    category: str
    fit: str
    price_paise: int
    product_url: str
    image_url: str


class ItemPage(BaseModel):
    items: list[ItemOut]
    total: int
    page: int
    page_size: int
