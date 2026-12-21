"""Login, sessions and CSRF checks for the SECURE app."""

import hmac
import secrets

import bcrypt
from fastapi import APIRouter, Form, HTTPException, Request, Response
from itsdangerous import BadData

from .db import open_db

router = APIRouter()
COOKIE_NAME = "secure_session"
SESSION_SECONDS = 30 * 60  # a session lasts 30 minutes

# Used when the username does not exist, so that a wrong username takes as
# long to answer as a wrong password (attackers cannot tell them apart).
DUMMY_HASH = bcrypt.hashpw(b"not a real password", bcrypt.gensalt()).decode()


def read_session(request: Request):
    """Return the data inside a valid session cookie, or answer 401."""
    cookie = request.cookies.get(COOKIE_NAME, "")
    try:
        # FIX: loads() rejects cookies that were edited, invented or expired.
        return request.app.state.signer.loads(cookie, max_age=SESSION_SECONDS)
    except BadData:
        raise HTTPException(401, "Not logged in")


def check_csrf(session, token):
    """FIX (CSRF): the request must contain the secret token of this session."""
    # compare_digest takes the same time whether the guess is close or not.
    if not hmac.compare_digest(session["csrf"].encode(), token.encode()):
        raise HTTPException(403, "Bad CSRF token")


def password_matches(password, password_hash):
    # bcrypt only accepts up to 72 bytes; longer passwords are rejected.
    if len(password.encode()) > 72:
        return False
    return bcrypt.checkpw(password.encode(), password_hash.encode())


@router.post("/login")
def login(
    request: Request,
    response: Response,
    username: str = Form(max_length=50),
    password: str = Form(max_length=200),
):
    # FIX: limit guessing. Every attempt from one address counts.
    if not request.app.state.limiter.allow(request.client.host):
        raise HTTPException(429, "Too many attempts, wait a minute")

    # FIX (SQL injection): "?" sends the value separately from the SQL, so it
    # is always treated as data and never as part of the command.
    with open_db(request.app.state.db_path) as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE username = ?", (username,)
        ).fetchone()

    stored_hash = user["password"] if user else DUMMY_HASH
    if not password_matches(password, stored_hash) or user is None:
        raise HTTPException(401, "Wrong username or password")

    # FIX: the cookie is signed with a secret key, so it cannot be forged.
    # It also carries the random CSRF token for this session.
    session = {"username": user["username"], "csrf": secrets.token_urlsafe(32)}
    response.set_cookie(
        COOKIE_NAME,
        request.app.state.signer.dumps(session),
        max_age=SESSION_SECONDS,
        httponly=True,  # JavaScript cannot read it
        samesite="strict",  # not sent when another site makes the request
        secure=request.url.scheme == "https",  # HTTPS only, when we have HTTPS
    )
    return {"username": user["username"]}


@router.get("/me")
def me(request: Request):
    session = read_session(request)
    with open_db(request.app.state.db_path) as conn:
        user = conn.execute(
            "SELECT email FROM users WHERE username = ?", (session["username"],)
        ).fetchone()
    # Our own page may read the token. Other websites cannot read this answer
    # because of the browser's same-origin policy.
    return {
        "username": session["username"],
        "email": user["email"],
        "csrf_token": session["csrf"],
    }
