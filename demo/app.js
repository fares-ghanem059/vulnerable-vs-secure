// Connects the page to engine.js and switches between English and Arabic.
"use strict";

const TEXT = {
  en: {
    other: "العربية", code: "Code on GitHub",
    title: "One attack. Two apps.",
    intro: "The same small web app, built twice: once with common security holes, once with them fixed. Attack both and compare.",
    safe: "Everything runs in this page. No server, no real accounts, nothing is sent.",
    vuln: "Vulnerable", secure: "Secure", run: "Run the attack", reset: "Reset",
    sqlT: "SQL injection", sqlP: "The username below turns the password check into a comment. Any password works.",
    user: "Username", pass: "Password", sqlPreview: "Query built by the vulnerable app",
    sqlWhyV: "Input is pasted into the SQL text, so it can change the command.",
    sqlWhyS: "Values are sent separately with ?, so they are only ever data.",
    xssT: "Stored XSS", xssP: "Post a comment that contains HTML. Does the browser show it, or run it?",
    comment: "Comment", xssWhyV: "innerHTML turns the comment into live code. Here it reads the session cookie.",
    xssWhyS: "textContent shows the same comment as plain text.",
    csrfT: "Cross-site request forgery", csrfP: "Alice is logged in. She opens another website, which secretly submits a change-email form for her.",
    csrfRun: "Open the evil website", email: "Alice's email",
    csrfWhyV: "The browser adds the cookie by itself, and the app checks nothing else.",
    csrfWhyS: "The form must include a secret token that other websites cannot read.",
    cookieT: "Forged cookie", cookieP: "You are logged in as alice. Edit your cookie to become somebody else.",
    become: "Become", cookieWhyV: "The cookie is just the username, so anyone can write one.",
    cookieWhyS: "The cookie carries a signature. Change the name and it no longer matches.",
    guessT: "Password guessing", guessP: "Send wrong passwords for alice, one after another.",
    guessRun: "Send 6 wrong passwords", guessWhyV: "Every guess is answered, so an attacker can continue forever.",
    guessWhyS: "After 5 attempts in a minute, the app stops answering.",
    aboutT: "About the project",
    aboutP: "The real apps are written in Python with FastAPI and SQLite, and every attack has an automated test: it must succeed on the vulnerable app and fail on the secure one. The vulnerable app is never put online, so this page repeats its behaviour safely in your browser.",
    by: "Built by Fares M. K. Ghanem", portfolio: "Portfolio",
    ready: "Waiting for the attack", loggedIn: "Logged in as {x}", wrong: "Wrong username or password",
    sqlError: "Broken SQL, the server crashes", notLogged: "Not logged in", changed: "Email changed",
    badToken: "Bad CSRF token, email unchanged", noLimit: "{x} guesses, no limit", blocked: "Blocked, wait a minute",
    received: "Cookie received"
  },
  ar: {
    other: "English", code: "الكود على GitHub",
    title: "هجوم واحد. تطبيقان.",
    intro: "تطبيق ويب صغير بُني مرتين: نسخة فيها ثغرات شائعة، ونسخة عولجت فيها. جرّب الهجوم على الاثنتين وقارن.",
    safe: "كل شيء يعمل داخل هذه الصفحة. لا خادم ولا حسابات حقيقية ولا يُرسل أي شيء.",
    vuln: "غير آمنة", secure: "محمية", run: "نفّذ الهجوم", reset: "إعادة",
    sqlT: "حقن SQL", sqlP: "اسم المستخدم أدناه يحوّل فحص كلمة المرور إلى تعليق، فتنجح أي كلمة مرور.",
    user: "اسم المستخدم", pass: "كلمة المرور", sqlPreview: "الاستعلام الذي يبنيه التطبيق غير الآمن",
    sqlWhyV: "يُلصق المدخل داخل نص SQL، فيستطيع تغيير الأمر نفسه.",
    sqlWhyS: "تُرسل القيم منفصلة باستخدام ?، فتبقى بيانات فقط.",
    xssT: "حقن سكربت مخزّن (Stored XSS)", xssP: "انشر تعليقاً يحتوي على HTML. هل يعرضه المتصفح أم ينفّذه؟",
    comment: "التعليق", xssWhyV: "innerHTML يحوّل التعليق إلى كود يعمل، وهنا يقرأ ملف تعريف الارتباط.",
    xssWhyS: "textContent يعرض التعليق نفسه كنص عادي.",
    csrfT: "تزوير الطلبات عبر المواقع (CSRF)", csrfP: "أليس مسجّلة الدخول. تفتح موقعاً آخر يرسل خفيةً نموذج تغيير البريد باسمها.",
    csrfRun: "افتح الموقع الخبيث", email: "بريد أليس",
    csrfWhyV: "يضيف المتصفح ملف الارتباط تلقائياً، ولا يتحقق التطبيق من شيء آخر.",
    csrfWhyS: "يجب أن يحتوي النموذج على رمز سري لا تستطيع المواقع الأخرى قراءته.",
    cookieT: "تزوير ملف تعريف الارتباط", cookieP: "أنت مسجّل باسم alice. عدّل ملف الارتباط لتصبح شخصاً آخر.",
    become: "ادخل باسم", cookieWhyV: "ملف الارتباط هو اسم المستخدم فقط، فيستطيع أي شخص كتابته.",
    cookieWhyS: "يحمل ملف الارتباط توقيعاً، وإذا تغيّر الاسم لم يعد التوقيع مطابقاً.",
    guessT: "تخمين كلمة المرور", guessP: "أرسل كلمات مرور خاطئة لحساب alice واحدة تلو الأخرى.",
    guessRun: "أرسل 6 كلمات خاطئة", guessWhyV: "يجيب التطبيق على كل محاولة، فيستمر المهاجم بلا نهاية.",
    guessWhyS: "بعد 5 محاولات في الدقيقة يتوقف التطبيق عن قبول المحاولات.",
    aboutT: "عن المشروع",
    aboutP: "التطبيقان الحقيقيان مكتوبان بلغة Python باستخدام FastAPI وSQLite، ولكل هجوم اختبار آلي: يجب أن ينجح على النسخة غير الآمنة ويفشل على المحمية. لا تُنشر النسخة غير الآمنة على الإنترنت، لذلك تكرر هذه الصفحة سلوكها بأمان داخل متصفحك.",
    by: "تطوير فارس محمود خليل غنيم", portfolio: "الموقع الشخصي",
    ready: "بانتظار الهجوم", loggedIn: "تم الدخول باسم {x}", wrong: "اسم المستخدم أو كلمة المرور خطأ",
    sqlError: "استعلام مكسور، يتعطل الخادم", notLogged: "غير مسجّل الدخول", changed: "تغيّر البريد",
    badToken: "رمز CSRF خاطئ، لم يتغيّر البريد", noLimit: "عدد المحاولات: {x}، بلا حد", blocked: "محظور، انتظر دقيقة",
    received: "ملف الارتباط المستلم"
  }
};

let lang = "en";
const $ = id => document.getElementById(id);
const outcomes = {}; // the last result of each panel, kept so it can be translated

function drawOutcome(id) {
  const { status, key, value, breached } = outcomes[id];
  const box = $(id);
  box.className = "outcome" + (status ? (breached ? " breached" : " held") : "");
  box.textContent = "";
  if (status) {
    const code = document.createElement("b");
    code.textContent = status;
    box.append(code);
  }
  const text = document.createElement("span");
  text.textContent = TEXT[lang][key].replace("{x}", value);
  box.append(text);
}

function setOutcome(id, status, key, value = "", breached = false) {
  outcomes[id] = { status, key, value, breached };
  drawOutcome(id);
}

function setLanguage(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = TEXT[lang][el.dataset.t]; });
  Object.keys(outcomes).forEach(drawOutcome);
}
$("language").addEventListener("click", () => setLanguage(lang === "en" ? "ar" : "en"));

// --- SQL injection -----------------------------------------------------------

function drawQuery() {
  const username = $("sql-user").value, password = $("sql-pass").value;
  const query = buildQuery(username, password);
  // Find the first -- that is outside quotes: the database ignores the rest.
  let quoted = false, cut = query.length;
  for (let i = 0; i < query.length; i++) {
    if (query[i] === "'") quoted = !quoted;
    else if (!quoted && query.startsWith("--", i)) { cut = i; break; }
  }
  const ignored = document.createElement("s");
  ignored.textContent = query.slice(cut);
  $("sql-query").replaceChildren(query.slice(0, cut), ignored);
}

function showLogin(id, result, username, password) {
  const real = USERS.some(u => u.username === username && u.password === password);
  if (result.status === 200) setOutcome(id, 200, "loggedIn", result.user, !real);
  else if (result.status === 500) setOutcome(id, 500, "sqlError", "", true);
  else setOutcome(id, 401, "wrong");
}

$("sql-form").addEventListener("input", drawQuery);
$("sql-form").addEventListener("submit", event => {
  event.preventDefault();
  const username = $("sql-user").value, password = $("sql-pass").value;
  showLogin("sql-v", vulnerableLogin(username, password), username, password);
  showLogin("sql-s", secureLogin(username, password), username, password);
});

// --- Stored XSS --------------------------------------------------------------

// The comment really runs, but inside a sandboxed frame: it has no access to
// this page, it cannot load anything from the network, and the cookie is fake.
function sandboxPage(comment) {
  const data = JSON.stringify(comment).replace(/</g, "\\u003c");
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<style>:root{color-scheme:light}body{font:15px/1.5 system-ui,sans-serif;margin:0;padding:12px;background:#fff;color:#171a21;overflow-wrap:anywhere}#alert{margin-top:10px;padding:8px 10px;background:#b42318;color:#fff;border-radius:6px}</style>
<div id="comment"></div><script>
Object.defineProperty(document, "cookie", { get: () => "vuln_session=alice" });
window.alert = text => { const box = document.getElementById("alert") || document.body.appendChild(document.createElement("div")); box.id = "alert"; box.textContent = "alert: " + text; };
document.getElementById("comment").innerHTML = ${data};
<\/script>`;
}

$("xss-form").addEventListener("submit", event => {
  event.preventDefault();
  $("xss-v").srcdoc = sandboxPage($("xss-text").value);
  $("xss-s").textContent = $("xss-text").value;
});

// --- CSRF --------------------------------------------------------------------

let vulnerableAlice, secureAlice;
function drawEmails() {
  $("csrf-mail-v").textContent = vulnerableAlice.email;
  $("csrf-mail-s").textContent = secureAlice.email;
}
function resetCsrf() {
  vulnerableAlice = { email: "alice@example.com" };
  secureAlice = { email: "alice@example.com", csrf: crypto.getRandomValues(new Uint32Array(4)).join("") };
  drawEmails();
  setOutcome("csrf-v", 0, "ready");
  setOutcome("csrf-s", 0, "ready");
}
$("csrf-run").addEventListener("click", () => {
  const evil = "attacker@evil.example";
  changeEmail(vulnerableAlice, evil, "", false);
  const answer = changeEmail(secureAlice, evil, "guess", true);
  drawEmails();
  setOutcome("csrf-v", 200, "changed", "", true);
  setOutcome("csrf-s", answer.status, "badToken");
});
$("csrf-reset").addEventListener("click", resetCsrf);

// --- Forged cookie -----------------------------------------------------------

$("cookie-form").addEventListener("submit", async event => {
  event.preventDefault();
  const name = $("cookie-name").value;
  const signature = (await signCookie("alice")).split(".")[1]; // the only signature we were given
  const forged = `${name}.${signature}`;
  $("cookie-value-v").textContent = `vuln_session=${name}`;
  $("cookie-value-s").textContent = `secure_session=${name}.${signature.slice(0, 16)}…`;
  const show = (id, result) => result.status === 200
    ? setOutcome(id, 200, "loggedIn", result.user, name !== "alice")
    : setOutcome(id, 401, "notLogged");
  show("cookie-v", vulnerableSession(name));
  show("cookie-s", await secureSession(forged));
});

// --- Password guessing -------------------------------------------------------

let limiter, guesses;
function resetGuesses() {
  limiter = new RateLimiter();
  guesses = 0;
  $("guess-log-v").textContent = $("guess-log-s").textContent = "";
  setOutcome("guess-v", 0, "ready");
  setOutcome("guess-s", 0, "ready");
}
function addCode(id, code) {
  const item = document.createElement("li");
  item.textContent = code;
  if (code === 429) item.className = "stop";
  $(id).append(item);
}
$("guess-run").addEventListener("click", () => {
  let last;
  for (let i = 0; i < 6; i++) {
    guesses++;
    addCode("guess-log-v", 401);
    last = limiter.allow() ? 401 : 429;
    addCode("guess-log-s", last);
  }
  setOutcome("guess-v", 401, "noLimit", guesses, true);
  setOutcome("guess-s", last, "blocked");
});
$("guess-reset").addEventListener("click", resetGuesses);

// --- Start -------------------------------------------------------------------

["sql-v", "sql-s", "cookie-v", "cookie-s"].forEach(id => setOutcome(id, 0, "ready"));
resetCsrf();
resetGuesses();
drawQuery();
setLanguage("en");
