import { createElement } from "./dom.js";
import {
  getReadme,
  getRepositoryDescription,
  projectBanner,
} from "./github-projects.js";

/**
 * @param {string} className
 * @param {string} url
 * @param {string=} text
 * @return {!HTMLElement}
 */
function externalLink(className, url, text = "") {
  const link = createElement("a", className, text);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

// Fetch previews only for cards near the viewport, including after filtering.
const pending = new WeakMap();
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !pending.has(target)) continue;
      observer.unobserve(target);
      pending.get(target)();
      pending.delete(target);
    }
  },
  { rootMargin: "300px" },
);

function loadPreview(project, image, description) {
  const fallback = projectBanner(project.slug);
  const readme = getReadme(project);
  image.addEventListener("error", () => {
    if (image.src !== fallback) image.src = fallback;
  });
  readme.then((info) => {
    image.src = info.img || fallback;
  });
  getRepositoryDescription(project).then(async (summary) => {
    description.textContent = summary || (await readme).text || "";
  });
}

/**
 * @param {!Object} project
 * @param {function(string): void=} filterAuthor
 * @return {!HTMLElement}
 */
export function createProjectCard(project, filterAuthor) {
  const card = createElement("article", "featured-card");
  card.dataset.author = project.author.toLowerCase();

  const media = externalLink("featured-media", project.url);
  const image = createElement("img");
  image.alt = `${project.title} preview`;
  image.decoding = "async";
  media.append(image);

  const body = createElement("div", "featured-body");
  const title = createElement(
    filterAuthor ? "h2" : "h3",
    "featured-title",
    project.title,
  );
  const author = createElement("p", "featured-author", "by ");
  if (filterAuthor) {
    const button = createElement("button", "author-btn", project.author);
    button.type = "button";
    button.title = `Show only projects by ${project.author}`;
    button.addEventListener("click", () => filterAuthor(project.author));
    author.append(button);
  } else {
    author.append(project.author);
  }

  const description = createElement("p", "featured-desc");
  const links = createElement("div", "featured-links");
  links.append(externalLink("inline-link", project.url, "GitHub"));
  body.append(title, author, description, links);
  card.append(media, body);
  pending.set(card, () => loadPreview(project, image, description));
  observer.observe(card);
  return card;
}
