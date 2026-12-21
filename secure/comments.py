"""Comments for the SECURE app."""

from fastapi import APIRouter, Form, Request

from .db import open_db
from .login import check_csrf, read_session

router = APIRouter()


@router.get("/comments")
def list_comments(request: Request):
    with open_db(request.app.state.db_path) as conn:
        rows = conn.execute(
            "SELECT author, text FROM comments ORDER BY id DESC LIMIT 50"
        ).fetchall()
    return [dict(row) for row in rows]


@router.post("/comments")
def add_comment(
    request: Request,
    text: str = Form(max_length=500),
    csrf_token: str = Form(""),
):
    session = read_session(request)
    check_csrf(session, csrf_token)
    # The text is stored as typed. The XSS fix is in static/app.js, which
    # shows it with textContent so it can never become HTML.
    with open_db(request.app.state.db_path) as conn:
        conn.execute(
            "INSERT INTO comments (author, text) VALUES (?, ?)",
            (session["username"], text),
        )
    return {"ok": True}
