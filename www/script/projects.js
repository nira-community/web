import { initializeCarousel } from "./carousel.js";
import { createElement, scrollBehavior } from "./dom.js";
import { parseProject } from "./github-projects.js";
import { createProjectCard } from "./project-card.js";
import { PROJECTS } from "./project-data.js";

const FEATURED_COUNT = 2;
const FEATURED_START = "2026-12";

/**
 * @param {!Array<!Object>} projects
 * @return {!Array<!Object>}
 */
function featuredProjects(projects) {
  const date = new Date();
  const month = new URLSearchParams(location.search).get("month");
  const override = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month || "");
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
    ...featuredProjects(projects).map((project) => createProjectCard(project)),
  );
  document.getElementById("featured").hidden = false;
  initializeCarousel(track);
}

/**
 * @param {!Array<!Object>} projects
 * @param {!HTMLElement} grid
 */
function initializeLibrary(projects, grid) {
  if (!projects.length) {
    grid.before(createElement("p", "", "No projects have been published yet."));
    return;
  }

  const bar = createElement("div", "library-filter");
  const label = createElement("span");
  label.setAttribute("role", "status");
  const reset = createElement("button", "author-btn", "Show all");
  reset.type = "button";
  bar.hidden = true;
  bar.append(label, reset);
  grid.before(bar);

  /** @param {string=} name */
  function setFilter(name = "") {
    const key = name.toLowerCase();
    let shown = 0;
    for (const card of grid.children) {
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
  function filterAuthor(author) {
    setFilter(author);
    bar.scrollIntoView({ behavior: scrollBehavior() });
  }

  grid.append(
    ...projects.map((project) => createProjectCard(project, filterAuthor)),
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
