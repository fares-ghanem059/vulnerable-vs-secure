// Browser code for the VULNERABLE app.

const statusLine = document.getElementById("status");
const messageBox = document.getElementById("message");

// Friendly text for the error codes the server can answer with.
const ERRORS = {
  401: "Wrong username or password, or you are not logged in.",
  422: "That input was not accepted.",
};

// Show who is logged in.
async function loadMe() {
  const response = await fetch("/me");
  if (!response.ok) return;
  const me = await response.json();
  statusLine.textContent = `Logged in as ${me.username} (${me.email})`;
}

async function loadComments() {
  const response = await fetch("/comments");
  const comments = await response.json();
  const state = document.getElementById("comments-state");
  state.textContent = "No comments yet. Log in and write the first one.";
  state.hidden = comments.length > 0;

  const list = document.getElementById("comments");
  list.innerHTML = "";
  for (const comment of comments) {
    // VULNERABILITY (stored XSS): innerHTML treats the comment as HTML, so
    // <img src=x onerror=...> runs the attacker's code in every visitor's browser.
    list.innerHTML += `
      <li>
        <span class="avatar" aria-hidden="true">${comment.author[0]}</span>
        <div><b>${comment.author}</b><p>${comment.text}</p></div>
      </li>`;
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
