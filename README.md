# Vulnerable vs. Secure FastAPI Demo

Educational web security project comparing a **vulnerable** implementation against a **hardened** implementation built around FastAPI concepts, paired with a static overview page (`index.html`).

## Covered Security Topics
- SQL Injection vs. parameterized queries
- Stored XSS vs. safe DOM rendering / output encoding
- CSRF protection tokens
- Password storage and hashing (`bcrypt`)
- Session & cookie hardening (`HttpOnly`, `SameSite`, expiration, signing)
- Security headers (such as `CSP`)

## Repository Contents
- `index.html` — Comparison and presentation page for the project
- `README.md` — Project overview and setup notes

## Notes
- Keep vulnerable endpoints and test credentials strictly on local or isolated lab environments.
- Update any deployment or repository links in `index.html` once final hosting URLs are ready.
