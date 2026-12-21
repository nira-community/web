import { createElement } from "./dom.js";
import { RICELANDS } from "./community-data.js";

const grid = document.getElementById("ricelands-grid");
const filters = document.getElementById("ricelands-filters");
const status = document.getElementById("ricelands-status");
const entries = RICELANDS.filter((entry) =>
  /^assets\/ricelands\/\d+\.(png|jpg|webp|gif)$/.test(entry.image),
);

function card(entry) {
  const article = createElement("article", "featured-card rice-card");
  const media = createElement("div", "featured-media");
  const image = createElement("img");
  image.src = entry.image;
  image.alt = `${entry.title} screenshot`;
  image.loading = "lazy";
  image.decoding = "async";
  media.append(image);
  const body = createElement("div", "featured-body");
  const title = createElement("h3", "featured-title", entry.title);
  const author = createElement("p", "featured-author", `by ${entry.author}`);
  const tags = createElement("div", "rice-tags");
  for (const tag of entry.tags) {
    tags.append(createElement("span", "rice-tag", tag));
  }
  body.append(title, author, tags);
  article.append(media, body);
  return article;
}

function show(tag) {
  const visible = tag
    ? entries.filter((entry) => entry.tags.includes(tag))
    : entries;
  grid.replaceChildren(...visible.map(card));
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.tag === tag));
  }
  status.textContent = visible.length
    ? ""
    : entries.length
      ? "No desktops match this tag."
      : "No desktops have been published yet.";
  status.hidden = Boolean(visible.length);
}

function filterButton(label, tag) {
  const button = createElement("button", "rice-filter", label);
  button.type = "button";
  button.dataset.tag = tag;
  button.addEventListener("click", () => show(tag));
  return button;
}

const tags = [...new Set(entries.flatMap((entry) => entry.tags))].sort();
filters.append(
  filterButton("All", ""),
  ...tags.map((tag) => filterButton(tag, tag)),
);
filters.hidden = !entries.length;
show("");
