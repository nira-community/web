import { articleKey } from "./blog-url.mjs";

const toggle = document.getElementById("submit-blog");
const form = document.getElementById("blog-form");
const copy = document.getElementById("blog-copy");

const urlField = form.elements.url;
const error = document.getElementById("blog-url-error");
const published = new Set(
  [...document.querySelectorAll(".blog-card")].map(link => articleKey(link.href)),
);

function checkDuplicate() {
  const value = urlField.value.trim();
  const duplicate = URL.canParse(value) && published.has(articleKey(value));
  const message = duplicate ? "This article is already listed on Nira." : "";
  urlField.setCustomValidity(message);
  error.hidden = !duplicate;
  error.textContent = message;
  return duplicate;
}

toggle.hidden = false;
toggle.addEventListener("click", () => {
  form.hidden = !form.hidden;
  toggle.setAttribute("aria-expanded", String(!form.hidden));
  if (!form.hidden) form.elements.url.focus();
});

form.addEventListener("input", (event) => {
  copy.hidden = true;
  event.target.setCustomValidity("");
  if (event.target === urlField) checkDuplicate();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (checkDuplicate()) {
    form.reportValidity();
    return;
  }
  const post = Object.fromEntries(new FormData(form));
  for (const key of ["author", "title", "url"]) {
    post[key] = post[key].trim();
    if (!post[key]) {
      form.elements[key].setCustomValidity("Please enter a value.");
      form.reportValidity();
      return;
    }
  }
  const url = new URL(post.url);
  if (url.username || url.password) {
    form.elements.url.setCustomValidity(
      "Use a public URL without credentials.",
    );
    form.reportValidity();
    return;
  }
  post.tags = [
    ...new Set(
      post.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ];
  const slug = post.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 70)
    .replace(/^-|-$/g, "");
  const filename = `${post.date}-${slug || "article"}.json`;
  const json = JSON.stringify(post, null, 2) + "\n";
  document.getElementById("blog-filename").textContent = filename;
  copy.querySelector("textarea").value = json;
  copy.hidden = false;

  const editor = new URL(form.action);
  editor.searchParams.set("filename", filename);
  editor.searchParams.set("value", json);
  window.open(editor, "_blank", "noopener");
});
