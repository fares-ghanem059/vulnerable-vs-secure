"""Stored XSS only happens inside a browser, so these tests use a real one.

They start each app on a random local port and drive headless Edge or Chrome.
"""

import threading
import time
from contextlib import contextmanager

import pytest
import uvicorn
from playwright.sync_api import Error as PlaywrightError
from playwright.sync_api import sync_playwright

from secure.app import create_app as create_secure_app
from vulnerable.app import create_app as create_vulnerable_app

# If this comment runs as HTML, the broken image triggers onerror,
# which "steals" the cookie by copying it into window.stolen.
PAYLOAD = '<img src="x" onerror="window.stolen = document.cookie">'


@contextmanager
def running_server(app):
    """Run the app in a background thread and give back its address."""
    server = uvicorn.Server(uvicorn.Config(app, port=0, log_level="error"))
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    while not server.started:
        if not thread.is_alive():
            raise RuntimeError("The test server did not start")
        time.sleep(0.05)
    port = server.servers[0].sockets[0].getsockname()[1]
    try:
        yield f"http://127.0.0.1:{port}"
    finally:
        server.should_exit = True
        thread.join()


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as playwright:
        # Try browsers that are usually installed already.
        for channel in ("msedge", "chrome", None):
            try:
                found = playwright.chromium.launch(channel=channel)
                break
            except PlaywrightError:
                continue
        else:
            pytest.skip("No browser found. Run: playwright install chromium")
        yield found
        found.close()


def post_xss_comment(page, address):
    """Log in as alice and post the malicious comment through the real page."""
    page.goto(address)
    page.fill("#login-form [name=username]", "alice")
    page.fill("#login-form [name=password]", "alice123")
    page.click("#login-form button")
    page.wait_for_selector("text=Logged in as alice")
    page.fill("#comment-form [name=text]", PAYLOAD)
    page.click("#comment-form button")
    page.wait_for_selector("#comments li")


def test_stored_xss_steals_cookie_on_vulnerable(browser, tmp_path):
    with running_server(create_vulnerable_app(tmp_path / "v.db")) as address:
        page = browser.new_page()
        post_xss_comment(page, address)
        page.wait_for_function("window.stolen !== undefined")
        assert "vuln_session=alice" in page.evaluate("window.stolen")
        page.close()


def test_stored_xss_is_only_text_on_secure(browser, tmp_path):
    with running_server(create_secure_app(tmp_path / "s.db")) as address:
        page = browser.new_page()
        post_xss_comment(page, address)
        assert PAYLOAD in page.inner_text("#comments")  # shown as plain text
        assert page.locator("#comments img").count() == 0  # no element created
        assert page.evaluate("window.stolen") is None
        assert page.evaluate("document.cookie") == ""  # HttpOnly hides it
        page.close()
