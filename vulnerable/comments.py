"""Comments for the VULNERABLE app."""

from fastapi import APIRouter, Form, Request

from .db import open_db
from .login import current_user

router = APIRouter()


@router.get("/comments")
def list_comments(request: Request):
    with open_db(request.app.state.db_path) as conn:
        rows = conn.execute(
            "SELECT author, text FROM comments ORDER BY id DESC LIMIT 50"
        ).fetchall()
    return [dict(row) for row in rows]


@router.post("/comments")
def add_comment(request: Request, text: str = Form()):
    user = current_user(request)
    # VULNERABILITY: no CSRF check. Also, the text is stored as-is and the
    # page later shows it with innerHTML (see static/app.js): stored XSS.
    with open_db(request.app.state.db_path) as conn:
        conn.execute(
            "INSERT INTO comments (author, text) VALUES (?, ?)",
            (user["username"], text),
        )
    return {"ok": True}
