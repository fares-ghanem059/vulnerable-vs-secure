# vulnerable-vs-secure

The same small web app written twice with FastAPI and SQLite: once with common
security holes, once with them fixed. Both have login, comments and
change-email, so comparing the two folders shows exactly what each fix is.

> **WARNING: `vulnerable/` is for localhost only.** It can be broken into on
> purpose. Never deploy it, never expose it to a network, and never reuse its
> code. It refuses non-localhost requests as a safety net, not as protection.

**Live demo:** https://fares-ghanem059.github.io/vulnerable-vs-secure/
(It repeats the attacks safely in the browser. The vulnerable app itself is never deployed.)

## Demo: the problems and the fixes

### SQL injection

**Problem:** Typing `alice' --` as the username logs in as alice with any password.

![SQL injection on the vulnerable app](docs/screenshots/sqli-vulnerable.png)

**Fixed:** Queries use `?` parameters, so the same text is only a wrong username.

![SQL injection on the secure app](docs/screenshots/sqli-secure.png)

### Stored XSS

**Problem:** A comment containing HTML runs as code. Here it rewrites the page title and reads the session cookie.

![Stored XSS on the vulnerable app](docs/screenshots/xss-vulnerable.png)

**Fixed:** `textContent` shows the comment as plain text, and the cookie is `HttpOnly`.

![Stored XSS on the secure app](docs/screenshots/xss-secure.png)

### Cross-site request forgery (CSRF)

**Problem:** Alice visits another page, which silently submits a form. Her email becomes `attacker@evil.example`.

![Cross-site request forgery (CSRF) on the vulnerable app](docs/screenshots/csrf-vulnerable.png)

**Fixed:** The same page is answered with `403 Bad CSRF token`, so the email does not change.

![Cross-site request forgery (CSRF) on the secure app](docs/screenshots/csrf-secure.png)

### Forged cookie

**Problem:** Creating a cookie with the value `bob` is enough to be logged in as bob, with no password.

![Forged cookie on the vulnerable app](docs/screenshots/cookie-vulnerable.png)

**Fixed:** The server rejects a cookie it did not sign, so the visitor stays logged out.

![Forged cookie on the secure app](docs/screenshots/cookie-secure.png)

### Password guessing

**Problem:** After six wrong passwords the app still answers `401` and allows more tries.

![Password guessing on the vulnerable app](docs/screenshots/guessing-vulnerable.png)

**Fixed:** The sixth attempt within a minute is blocked with `429`.

![Password guessing on the secure app](docs/screenshots/guessing-secure.png)

## Setup

You need Python 3.10 or newer.

```bash
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

## Run (one command each)

```bash
uvicorn vulnerable.app:create_app --factory --port 8001
uvicorn secure.app:create_app --factory --port 8002
```

Open http://127.0.0.1:8001 or http://127.0.0.1:8002.
Demo users: `alice` / `alice123` and `bob` / `bob123`.
Delete `vulnerable.db` or `secure.db` to start over.

## Test

```bash
pytest
```

Every attack must **succeed** on `vulnerable/` and **fail** on `secure/`.
The XSS tests need Edge or Chrome. If you have neither, run
`playwright install chromium` first; otherwise those two tests are skipped.

## The issues (OWASP Top 10:2025)

| Issue | In `vulnerable/` | Fix in `secure/` | OWASP category |
|---|---|---|---|
| SQL injection | `login.py` builds SQL from a string | `?` parameters | A05 Injection |
| Stored XSS | `static/app.js` uses `innerHTML` | `textContent`, plus a CSP | A05 Injection |
| CSRF | only the cookie is checked | CSRF token and `SameSite=Strict` | A01 Broken Access Control |
| Plaintext passwords | `db.py` stores them as typed | bcrypt hashes | A04 Cryptographic Failures |
| Forgeable cookie | the cookie is just the username | signed cookie that expires | A07 Authentication Failures |
| Readable cookie | no `HttpOnly` | `HttpOnly` | A02 Security Misconfiguration |
| No security headers | none | CSP, `X-Frame-Options` and others | A02 Security Misconfiguration |
| Unlimited guessing | no limit | 5 login attempts per minute | A07 Authentication Failures |

## Try the attacks by hand (port 8001 only)

- **SQL injection:** log in with username `alice' --` and any password.
- **Stored XSS:** log in and post `<img src=x onerror=alert(document.cookie)>`.
- **Forged cookie:** in the browser's developer tools, create a cookie named
  `vuln_session` with the value `bob`, then reload.

Then try the same on port 8002.

## Limits of the secure version

It shows the fixes above. It is still a teaching app, not production-ready:

- The login limit is kept in memory, per IP address. It resets on restart and
  is not shared between several servers.
- The login form itself has no CSRF token (only the pages after login do).
- There is no HTTPS, registration or logout. The cookie gets the `Secure` flag
  only when the app is served over HTTPS.
- Without a `SECRET_KEY` environment variable, a restart logs everyone out.

## What I learned

- **User input is data, never code.** SQL injection and stored XSS look different,
  but they are the same mistake: text from a user is allowed to become a command.
- **Small changes close big holes.** Using `?` in a query, or `textContent`
  instead of `innerHTML`, is one line of code.
- **The browser cannot be trusted alone.** Anyone can edit a cookie or send a
  form from another site, so the server has to check the signature and the token.
- **A fix needs a test.** Running the same attack on both versions shows that the
  secure one really stops it.
- **Secure does not mean finished.** The limits listed above are what I want to
  work on next, starting with HTTPS and a shared login limit.
