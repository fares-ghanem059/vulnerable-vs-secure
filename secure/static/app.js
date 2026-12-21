// Browser code for the SECURE app.

const statusLine = document.getElementById("status");
const messageBox = document.getElementById("message");
let csrfToken = ""; // filled in after login

// Friendly text for the error codes the server can answer with.
const ERRORS = {
  401: "Wrong username or password, or you are not logged in.",
  403: "The security token is missing or wrong. Reload the page.",
  422: "That input was not accepted.",
  429: "Too many login attempts. Wait a minute.",
};

// Show who is logged in.
async function loadMe() {
  const response = await fetch("/me");
  if (!response.ok) return;
  const me = await response.json();
  csrfToken = me.csrf_token;
  statusLine.textContent = `Logged in as ${me.username} (${me.email})`;
}

// Build an element and give it plain text.
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

async function loadComments() {
  const response = await fetch("/comments");
  const comments = await response.json();
  const state = document.getElementById("comments-state");
  state.textContent = "No comments yet. Log in and write the first one.";
  state.hidden = comments.length > 0;

  const list = document.getElementById("comments");
  list.textContent = "";
  for (const comment of comments) {
    // FIX (stored XSS): textContent shows the characters exactly as typed.
    // The browser never treats them as HTML.
    const item = document.createElement("li");
    const avatar = element("span", comment.author[0]);
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    const body = document.createElement("div");
    body.append(element("b", comment.author), element("p", comment.text));
    item.append(avatar, body);
    list.append(item);
  }
}

// Send one form to the server, then refresh the page's data.
function handleForm(formId, url) {
  const form = document.getElementById(formId);
  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // stay on this page
    const button = form.querySelector("button");
    button.disabled = true; // no double clicks
    messageBox.hidden = true;

    const body = new URLSearchParams(new FormData(form));
    body.set("csrf_token", csrfToken); // FIX (CSRF): prove the request is ours
    const response = await fetch(url, { method: "POST", body });
    button.disabled = false;
    if (!response.ok) {
      messageBox.textContent = `Error ${response.status}: ${ERRORS[response.status] || "Request failed."}`;
      messageBox.hidden = false;
      return;
    }
    form.reset();
    await loadMe();
    await loadComments();
  });
}

handleForm("login-form", "/login");
handleForm("comment-form", "/comments");
handleForm("email-form", "/change-email");
loadMe();
loadComments();
