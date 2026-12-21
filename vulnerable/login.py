"""Login and "who am I" for the VULNERABLE app."""

from fastapi import APIRouter, Form, HTTPException, Request, Response

from .db import open_db

router = APIRouter()
COOKIE_NAME = "vuln_session"


def current_user(request: Request):
    """Return the logged-in user's database row, or answer 401."""
    # VULNERABILITY: the cookie is only the username and nothing proves the
    # server created it. Anyone can type "alice" into it and become alice.
    username = request.cookies.get(COOKIE_NAME)
    with open_db(request.app.state.db_path) as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE username = ?", (username,)
        ).fetchone()
    if user is None:
        raise HTTPException(401, "Not logged in")
    return user


@router.post("/login")
def login(
    request: Request,
    response: Response,
    username: str = Form(),
    password: str = Form(),
):
    # VULNERABILITY (SQL injection): user input is pasted into the SQL text.
    # The username  alice' --  turns the password check into a comment.
    query = (
        f"SELECT * FROM users WHERE username = '{username}' "
        f"AND password = '{password}'"
    )
    # VULNERABILITY: no rate limit, so passwords can be guessed forever.
    with open_db(request.app.state.db_path) as conn:
        user = conn.execute(query).fetchone()
    if user is None:
        raise HTTPException(401, "Wrong username or password")

    # VULNERABILITY: no HttpOnly (JavaScript can read the cookie), no expiry,
    # no SameSite. (samesite=None stops the library adding its own default.)
    response.set_cookie(COOKIE_NAME, user["username"], samesite=None)
    return {"username": user["username"]}


@router.get("/me")
def me(request: Request):
    user = current_user(request)
    return {"username": user["username"], "email": user["email"]}
