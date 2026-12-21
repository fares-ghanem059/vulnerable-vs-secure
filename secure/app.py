"""Entry point of the SECURE app."""

import os
import secrets
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from itsdangerous import URLSafeTimedSerializer

from . import change_email, comments, login
from .db import init_db
from .rate_limit import RateLimiter

STATIC_DIR = Path(__file__).parent / "static"

# FIX: extra instructions that tell the browser to be strict.
SECURITY_HEADERS = {
    # Only load scripts and styles from our own server; no inline scripts.
    "Content-Security-Policy": (
        "default-src 'self'; object-src 'none'; base-uri 'none'; "
        "form-action 'self'; frame-ancestors 'none'"
    ),
    "X-Content-Type-Options": "nosniff",  # do not guess file types
    "X-Frame-Options": "DENY",  # no embedding in frames (clickjacking)
    "Referrer-Policy": "no-referrer",  # do not leak our URLs to other sites
    "Cache-Control": "no-store",  # do not keep private pages on disk
}


def create_app(db_path="secure.db"):
    init_db(db_path)
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    app.state.db_path = db_path
    app.state.limiter = RateLimiter(limit=5, window=60)
    # The signing key is never written in the code. Without SECRET_KEY we make
    # a random one, which logs everyone out when the server restarts.
    secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
    app.state.signer = URLSafeTimedSerializer(secret_key)

    @app.middleware("http")
    async def add_security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers.update(SECURITY_HEADERS)
        return response

    app.include_router(login.router)
    app.include_router(comments.router)
    app.include_router(change_email.router)
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

    @app.get("/")
    def home():
        return FileResponse(STATIC_DIR / "index.html")

    return app
