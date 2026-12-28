// The logic behind the live demo. It copies the behaviour of the two Python
// apps inside the browser: there is no server and no real database.
"use strict";

const USERS = [
  { username: "alice", password: "alice123" },
  { username: "bob", password: "bob123" }
];

// --- SQL injection -----------------------------------------------------------

// The vulnerable app pastes the input into the SQL text, exactly like this.
function buildQuery(username, password) {
  return `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
}

// Split the text after WHERE into tokens. Everything after -- is a comment.
function readTokens(sql) {
  const tokens = [];
  let rest = sql;
  while (rest) {
    if (rest.startsWith("--") || rest.startsWith(";")) break;
    const match = rest.match(/^\s+/) || rest.match(/^'(?:[^']|'')*'/) ||
      rest.match(/^\d+/) || rest.match(/^\w+/) || rest.match(/^[=()]/);
    if (!match) throw new Error("SQL syntax error");
    if (match[0].trim()) tokens.push(match[0]);
    rest = rest.slice(match[0].length);
  }
  return tokens;
}

// A very small WHERE evaluator: = AND OR ( ), text and numbers.
function matches(tokens, row) {
  let i = 0;
  const isWord = word => (tokens[i] || "").toUpperCase() === word;

  function value() {
    const token = tokens[i++];
    if (token === undefined) throw new Error("SQL syntax error");
    if (token === "(") {
      const inside = either();
      if (tokens[i++] !== ")") throw new Error("SQL syntax error");
      return inside;
    }
    if (token[0] === "'") return token.slice(1, -1).replace(/''/g, "'");
    if (/^\d+$/.test(token)) return Number(token);
    if (token in row) return row[token];
    throw new Error("SQL syntax error");
  }
  function compare() {
    let left = value();
    while (tokens[i] === "=") { i++; left = left === value() ? 1 : 0; }
    return left;
  }
  const isTrue = v => (typeof v === "number" ? v !== 0 : Boolean(parseFloat(v)));
  function both() {
    let left = compare();
    while (isWord("AND")) { i++; const right = compare(); left = isTrue(left) && isTrue(right) ? 1 : 0; }
    return left;
  }
  function either() {
    let left = both();
    while (isWord("OR")) { i++; const right = both(); left = isTrue(left) || isTrue(right) ? 1 : 0; }
    return left;
  }

  const result = isTrue(either());
  if (i < tokens.length) throw new Error("SQL syntax error");
  return result;
}

function vulnerableLogin(username, password) {
  const query = buildQuery(username, password);
  try {
    const tokens = readTokens(query.slice(query.indexOf("WHERE") + 5));
    const user = USERS.find(row => matches(tokens, row));
    return user ? { status: 200, user: user.username } : { status: 401 };
  } catch (error) {
    return { status: 500 };
  }
}

// The secure app sends the values separately, so they are only compared.
function secureLogin(username, password) {
  const user = USERS.find(row => row.username === username);
  return user && user.password === password ? { status: 200, user: user.username } : { status: 401 };
}

// --- Forged cookie -----------------------------------------------------------

function vulnerableSession(cookie) {
  return USERS.some(user => user.username === cookie) ? { status: 200, user: cookie } : { status: 401 };
}

// A real HMAC signature made with a random key, which changes on every visit.
const keyPromise = crypto.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

async function signCookie(name) {
  const bytes = await crypto.subtle.sign("HMAC", await keyPromise, new TextEncoder().encode(name));
  const hex = [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
  return `${name}.${hex}`;
}

async function secureSession(cookie) {
  const dot = cookie.lastIndexOf(".");
  const name = cookie.slice(0, dot);
  const bytes = new Uint8Array((cookie.slice(dot + 1).match(/../g) || []).map(h => parseInt(h, 16)));
  const valid = await crypto.subtle.verify("HMAC", await keyPromise, bytes, new TextEncoder().encode(name));
  return valid ? vulnerableSession(name) : { status: 401 };
}

// --- CSRF --------------------------------------------------------------------

function changeEmail(session, email, token, checkToken) {
  if (checkToken && token !== session.csrf) return { status: 403 };
  session.email = email;
  return { status: 200 };
}

// --- Password guessing -------------------------------------------------------

// At most `limit` attempts in `windowMs`. This is secure/rate_limit.py in JavaScript.
class RateLimiter {
  constructor(limit = 5, windowMs = 60000) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.attempts = [];
  }
  allow(now = Date.now()) {
    this.attempts = this.attempts.filter(time => now - time < this.windowMs);
    if (this.attempts.length >= this.limit) return false;
    this.attempts.push(now);
    return true;
  }
}
