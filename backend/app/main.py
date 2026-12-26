from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routers import submissions, stylist, auth, health, items, outfits

app = FastAPI(title="FitVault API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(health.router)
app.include_router(items.router)
app.include_router(outfits.router)
app.include_router(auth.router)
app.include_router(stylist.router)
app.include_router(submissions.router)
