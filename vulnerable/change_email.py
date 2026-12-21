"""Change-email for the VULNERABLE app."""

from fastapi import APIRouter, Form, Request

from .db import open_db
from .login import current_user

router = APIRouter()


@router.post("/change-email")
def change_email(request: Request, email: str = Form()):
    # VULNERABILITY (CSRF): the browser sends the cookie automatically, and
    # that is all we check. Another website can submit this form for you.
    user = current_user(request)
    with open_db(request.app.state.db_path) as conn:
        conn.execute(
            "UPDATE users SET email = ? WHERE username = ?",
            (email, user["username"]),
        )
    return {"email": email}
