"""Change-email for the SECURE app."""

from fastapi import APIRouter, Form, Request

from .db import open_db
from .login import check_csrf, read_session

router = APIRouter()


@router.post("/change-email")
def change_email(
    request: Request,
    # A simple shape check: something@something.something
    email: str = Form(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$"),
    csrf_token: str = Form(""),
):
    session = read_session(request)
    check_csrf(session, csrf_token)  # FIX (CSRF)
    with open_db(request.app.state.db_path) as conn:
        conn.execute(
            "UPDATE users SET email = ? WHERE username = ?",
            (email, session["username"]),
        )
    return {"email": email}
