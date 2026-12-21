import { createElement } from "./dom.js";
import { RICELANDS } from "./community-data.js";

const grid = document.getElementById("ricelands-grid");
const filters = document.getElementById("ricelands-filters");
const status = document.getElementById("ricelands-status");
const entries = RICELANDS.filter((entry) =>
  /^assets\/ricelands\/\d+\.(png|jpg|webp|gif)$/.test(entry.image),
);

const viewer = document.getElementById("ricelands-viewer");
const viewerImage = document.getElementById("ricelands-viewer-image");
const viewerCaption = document.getElementById("ricelands-viewer-caption");
const viewerStage = document.getElementById("ricelands-viewer-stage");
const viewerClose = document.getElementById("ricelands-viewer-close");
let activeCard;

function openViewer(entry, trigger) {
  activeCard = trigger;
  viewerCaption.textContent = `${entry.title} · ${entry.author}`;
  viewerImage.src = entry.image;
  viewerImage.alt = `${entry.title} screenshot`;
  viewer.showModal();
}

viewerClose.addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => {
  if (event.target === viewer || event.target === viewerStage) {
    viewer.close();
  }
});
viewer.addEventListener("close", () => {
  viewerImage.removeAttribute("src");
  activeCard?.focus();
  activeCard = undefined;
});

function card(entry) {
  const article = createElement("article", "featured-card rice-card");
  article.id = `rice-${entry.id}`;
  const media = createElement("button", "featured-media rice-open");
  media.type = "button";
  media.setAttribute("aria-label", `Enlarge ${entry.title}`);
  article.addEventListener("click", () => openViewer(entry, media));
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
