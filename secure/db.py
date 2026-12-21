"""Database helpers for the SECURE app."""

import sqlite3
from contextlib import contextmanager

import bcrypt


@contextmanager
def open_db(db_path):
    """Open the database, save changes on success, and always close it."""
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row  # lets us write row["username"]
    try:
        with conn:  # commits if no error happened
            yield conn
    finally:
        conn.close()


def init_db(db_path):
    """Create the tables and two demo users."""
    with open_db(db_path) as conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS users "
            "(username TEXT PRIMARY KEY, password TEXT, email TEXT)"
        )
        conn.execute(
            "CREATE TABLE IF NOT EXISTS comments "
            "(id INTEGER PRIMARY KEY, author TEXT, text TEXT)"
        )
        for username, password in [("alice", "alice123"), ("bob", "bob123")]:
            # FIX: store a slow, salted bcrypt hash instead of the password.
            password_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt())
            conn.execute(
                "INSERT OR IGNORE INTO users VALUES (?, ?, ?)",
                (username, password_hash.decode(), f"{username}@example.com"),
            )
