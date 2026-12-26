# FitVault

Build outfits from loose-fit thrift and indie pieces, track your budget and share the look.

**Live demo:** https://fitvault-delta.vercel.app
(The free backend sleeps when idle, so the first load can take about a minute.)
The catalog currently holds sample data.

![FitVault screenshot](screenshot.png)

## Features
- Filter by category, fit and max price, with pagination
- Drag-and-drop outfit board with a live budget total
- Shareable outfit links

## Stack
React, Vite, Tailwind, FastAPI, SQLAlchemy, Alembic, PostgreSQL (Neon), Vercel, Render

## Design decisions
- Prices are integer paise, so totals have no float errors
- Database constraints enforce valid prices, categories and unique links
- `/healthz` skips the database; `/readyz` checks it
- Outfit creation is rate limited per IP (in memory, single instance)

## Run locally
Backend (copy `.env.example` to `.env` and fill it in first):

    cd backend
    pip install -r requirements.txt
    alembic upgrade head
    python -m app.seed
    uvicorn app.main:app --reload

Frontend:

    cd frontend
    npm install
    npm run dev

## Roadmap
- Tests and CI
- User accounts (JWT)
- Store upvotes
- Sold-out and broken-link checks
