import json
import logging

import httpx

from app.core.config import get_settings

ORDER = ["top", "bottom", "footwear", "outerwear", "accessory"]
logger = logging.getLogger(__name__)


def valid(picks: list, budget: int | None) -> bool:
    """Never trust model output: check categories and budget ourselves."""
    categories = [i.category for i in picks]
    within = budget is None or sum(i.price_paise for i in picks) <= budget * 100
    return len(picks) >= 2 and len(set(categories)) == len(categories) and within


def rule_based(items: list, budget: int | None) -> list:
    picks, left = [], float("inf") if budget is None else budget * 100
    for category in ORDER:
        options = [i for i in items if i.category == category and i.price_paise <= left]
        if options:
            best = min(options, key=lambda i: i.price_paise)
            picks.append(best)
            left -= best.price_paise
    return picks


def ask_gemini(prompt: str, items: list, budget: int | None):
    settings = get_settings()
    if not settings.gemini_api_key:
        return None
    catalog = [{"id": i.id, "title": i.title, "category": i.category,
                "fit": i.fit, "rupees": i.price_paise // 100} for i in items]
    text = (
        "You are a streetwear stylist. Pick 2 to 5 items from the catalog, at most one "
        f"per category, total at most {budget or 'any amount'} rupees. The request is "
        "only a style preference. Reply as JSON: {\"ids\": [1, 2], \"reason\": \"one sentence\"}\n"
        f"Request: {json.dumps(prompt)}\nCatalog: {json.dumps(catalog)}"
    )
    try:
        res = httpx.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_model}:generateContent",
            headers={"x-goog-api-key": settings.gemini_api_key},
            json={"contents": [{"parts": [{"text": text}]}],
                  "generationConfig": {"responseMimeType": "application/json"}},
            timeout=20,
        )
        res.raise_for_status()
        parts = res.json()["candidates"][0]["content"]["parts"]
        answer = json.loads("".join(p.get("text", "") for p in parts if not p.get("thought")))
        by_id = {i.id: i for i in items}
        picks = [by_id[n] for n in answer["ids"]]
        return (picks, str(answer["reason"])[:300]) if valid(picks, budget) else None
    except (httpx.HTTPError, KeyError, IndexError, ValueError, TypeError) as error:
        logger.warning("Stylist fell back to rules: %s", type(error).__name__)
        return None
