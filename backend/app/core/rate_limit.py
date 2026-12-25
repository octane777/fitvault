import time
from collections import defaultdict, deque
from threading import Lock

from fastapi import HTTPException, Request

LIMIT, WINDOW = 10, 60  # requests per seconds, per IP
_hits: dict[str, deque[float]] = defaultdict(deque)
_lock = Lock()


def limit_creates(request: Request) -> None:
    ip = request.client.host if request.client else "unknown"
    now = time.monotonic()
    with _lock:
        if len(_hits) > 10_000:  # keep memory bounded
            _hits.clear()
        hits = _hits[ip]
        while hits and now - hits[0] > WINDOW:
            hits.popleft()
        if len(hits) >= LIMIT:
            raise HTTPException(429, "Too many requests. Try again in a minute.",
                                headers={"Retry-After": str(WINDOW)})
        hits.append(now)
