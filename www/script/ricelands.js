import { createElement } from "./dom.js";

const filters = document.getElementById("ricelands-filters");
const viewer = document.getElementById("ricelands-viewer");
const image = document.getElementById("ricelands-viewer-image");
const caption = document.getElementById("ricelands-viewer-caption");
const stage = document.getElementById("ricelands-viewer-stage");
let trigger;

function openViewer(card) {
  trigger = card.querySelector(".rice-open");
  const title = card.querySelector(".featured-title").textContent;
  const author = card.querySelector(".featured-author span").textContent;
  caption.textContent = `${title} · ${author}`;
  image.src = trigger.href;
  image.alt = trigger.querySelector("img").alt;
  viewer.showModal();
}

document
  .getElementById("ricelands-viewer-close")
  .addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => {
  if (event.target === viewer || event.target === stage) viewer.close();
});
viewer.addEventListener("close", () => {
  image.removeAttribute("src");
  trigger?.focus();
});

const cards = [...document.querySelectorAll(".rice-card")].map((card) => {
  card.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    openViewer(card);
  });
  const tags = [...card.querySelectorAll(".rice-tag")].map(
    (tag) => tag.textContent,
  );
  return { card, tags };
});

function filterButton(tag) {
  const button = createElement("button", "rice-filter", tag || "All");
  button.type = "button";
  button.setAttribute("aria-pressed", String(!tag));
  button.addEventListener("click", () => {
    for (const item of cards) {
      item.card.hidden = Boolean(tag && !item.tags.includes(tag));
    }
    for (const option of filters.children) {
      option.setAttribute("aria-pressed", String(option === button));
    }
  });
  return button;
}

if (cards.length) {
  const tags = new Set(cards.flatMap((item) => item.tags));
  filters.append(filterButton(""), ...[...tags].sort().map(filterButton));
  filters.hidden = false;
}
