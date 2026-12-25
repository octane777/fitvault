"""One-off bootstrap: python -m app.create_tables (Alembic replaces this later)."""
from app import models  # noqa: F401  (registers the tables)
from app.db.base import Base
from app.db.session import engine

Base.metadata.create_all(engine)
print("Tables:", ", ".join(Base.metadata.tables))
