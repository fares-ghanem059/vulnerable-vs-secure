"""Entry point of the VULNERABLE app. Never put this on a network."""

from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles

from . import change_email, comments, login
from .db import init_db

STATIC_DIR = Path(__file__).parent / "static"
# "testclient" and "testserver" are the names used by the automated tests.
LOCAL_CLIENTS = {"127.0.0.1", "::1", "testclient"}
LOCAL_HOSTNAMES = {"127.0.0.1", "localhost", "::1", "testserver"}


def create_app(db_path="vulnerable.db"):
    init_db(db_path)
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    app.state.db_path = db_path

    # Safety net (not part of the lesson): refuse anything but this computer,
    # even if someone starts the server with --host 0.0.0.0 by mistake.
    @app.middleware("http")
    async def local_only(request: Request, call_next):
        client = request.client.host if request.client else ""
        if client not in LOCAL_CLIENTS or request.url.hostname not in LOCAL_HOSTNAMES:
            return PlainTextResponse("This app only answers localhost.", 403)
        return await call_next(request)

    app.include_router(login.router)
    app.include_router(comments.router)
    app.include_router(change_email.router)
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

    @app.get("/")
    def home():
        return FileResponse(STATIC_DIR / "index.html")

    return app
