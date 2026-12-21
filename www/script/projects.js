import { initializeCarousel } from "./carousel.js";
import { createElement, scrollBehavior } from "./dom.js";
import {
  getReadme,
  getRepositoryDescription,
  parseProject,
  projectBanner,
} from "./github-projects.js";
import { PROJECTS } from "./community-data.js";

const FEATURED_COUNT = 2;
const FEATURED_START = "2026-12";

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

/**
 * @param {!Object} project
 * @param {!HTMLElement} image
 * @return {!Promise<void>}
 */
async function loadProjectImage(project, image) {
  if (project.image) {
    return;
  }
  const info = await getReadme(project);
  if (info.img) {
    const probe = new Image();
    probe.onload = () => {
      image.src = info.img;
    };
    probe.src = info.img;
  }
}

/**
 * @param {!Object} project
 * @param {!HTMLElement} description
 * @return {!Promise<void>}
 */
async function loadProjectDescription(project, description) {
  if (project.description) {
    return;
  }
  const repositoryDescription = await getRepositoryDescription(project);
  const text = repositoryDescription || (await getReadme(project)).text || "";
  description.textContent = text;
  if (!text) {
    console.warn(`[projects] No description found for ${project.url}`);
  }
}

/**
 * @param {!Object} project
 * @param {function(string): void=} filterAuthor
 * @return {!HTMLElement}
 */
function createProjectCard(project, filterAuthor = undefined) {
  const card = createElement("article", "featured-card");
  card.dataset.author = project.author.toLowerCase();

  const media = externalLink("featured-media", project.url);
  const image = createElement("img");
  const fallback = projectBanner(project.slug);
  image.src = project.image || fallback;
  image.alt = `${project.title} preview`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    if (image.src !== fallback) {
      image.src = fallback;
    }
  });
  media.append(image);

  const body = createElement("div", "featured-body");
  const title = createElement("h3", "featured-title", project.title);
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

  const description = createElement("p", "featured-desc", project.description);
  const links = createElement("div", "featured-links");
  links.append(externalLink("inline-link", project.url, "GitHub"));
  body.append(title, author, description, links);
  card.append(media, body);
  loadProjectImage(project, image);
  loadProjectDescription(project, description);
  return card;
}

/**
 * @param {!Array<!Object>} projects
 * @return {!Array<!Object>}
 */
function featuredProjects(projects) {
  const date = new Date();
  const month = new URLSearchParams(location.search).get("month");
  const override = /^(\d{4})-(\d{2})$/.exec(month || "");
  const year = override ? Number(override[1]) : date.getFullYear();
  const monthNumber = override ? Number(override[2]) : date.getMonth() + 1;
  const [startYear, startMonth] = FEATURED_START.split("-").map(Number);
  const elapsed = Math.max(
    0,
    (year - startYear) * 12 + monthNumber - startMonth,
  );
  const pages = Math.ceil(projects.length / FEATURED_COUNT);
  const end = projects.length - (elapsed % pages) * FEATURED_COUNT;
  return projects.slice(Math.max(0, end - FEATURED_COUNT), end);
}

/**
 * @param {!Array<!Object>} projects
 * @param {!HTMLElement} track
 */
function initializeFeatured(projects, track) {
  if (!projects.length) {
    return;
  }
  track.append(
    ...featuredProjects(projects).map((project) => {
      return createProjectCard(project);
    }),
  );
  document.getElementById("featured").hidden = false;
  initializeCarousel(track);
}

/**
 * @param {!Array<!Object>} projects
 * @param {!HTMLElement} grid
 */
function initializeLibrary(projects, grid) {
  const bar = createElement("div", "library-filter");
  const label = createElement("span");
  const reset = createElement("button", "author-btn", "Show all");
  reset.type = "button";
  bar.hidden = true;
  bar.append(label, reset);
  grid.before(bar);

  /** @param {string=} name */
  function setFilter(name = "") {
    const key = name.toLowerCase();
    let shown = 0;
    for (const card of grid.querySelectorAll(".featured-card")) {
      card.hidden = Boolean(key && card.dataset.author !== key);
      if (!card.hidden) {
        shown++;
      }
    }
    bar.hidden = !key;
    if (key) {
      const noun = shown === 1 ? "project" : "projects";
      label.textContent = `${shown} ${noun} by ${name}`;
    }
    try {
      const url = key
        ? `#author=${encodeURIComponent(key)}`
        : location.pathname + location.search;
      history.replaceState(null, "", url);
    } catch {
      // Filtering still works when the browser restricts history access.
    }
  }

  reset.addEventListener("click", () => setFilter());
  grid.append(
    ...projects.map((project) => {
      return createProjectCard(project, (author) => {
        setFilter(author);
        window.scrollTo({
          top: grid.offsetTop - 120,
          behavior: scrollBehavior(),
        });
      });
    }),
  );

  const wanted = new URLSearchParams(location.hash.slice(1)).get("author");
  if (wanted) {
    const match = projects.find((project) => {
      return project.author.toLowerCase() === wanted.toLowerCase();
    });
    if (match) {
      setFilter(match.author);
    }
  }
}

const projects = PROJECTS.map(parseProject).filter(Boolean);
const featured = document.getElementById("featured-list");
const library = document.getElementById("library-grid");

if (featured) {
  initializeFeatured(projects, featured);
}
if (library) {
  initializeLibrary(projects, library);
}
