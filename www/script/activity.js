import { RECENT_PROJECTS, RICELANDS } from "./community-data.js";
import { createElement } from "./dom.js";
import { parseProject } from "./github-projects.js";

const panel = document.getElementById("community-activity");
const feed = document.getElementById("activity-feed");
const entryLimit = 2;

panel.open = window.matchMedia("(min-width: 1280px)").matches;

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * @param {!Object} entry
 * @return {!HTMLElement}
 */
function activityItem(entry) {
  const item = createElement("li", "activity-item");
  const link = createElement("a", "activity-title", entry.title);
  link.href = entry.url;
  if (/^https?:\/\//i.test(entry.url)) {
    link.target = "_blank";
    link.rel = "noopener";
  }
  const meta = createElement("p", "activity-meta");
  if (entry.author) {
    meta.append(`by ${entry.author}`);
  }

  const date = new Date(entry.createdAt);
  if (entry.createdAt && !Number.isNaN(date.getTime())) {
    if (entry.author) {
      meta.append(" · ");
    }
    const time = createElement("time", "", dateFormatter.format(date));
    time.dateTime = date.toISOString();
    meta.append(time);
  }
  item.append(link);
  if (meta.childNodes.length) {
    item.append(meta);
  }
  return item;
}

/**
 * @param {string} title
 * @param {string} url
 * @param {!Array<!Object>} entries
 * @return {!HTMLElement}
 */
function activityGroup(title, url, entries) {
  const group = createElement("section", "activity-group");
  const heading = createElement("h2", "activity-heading", title);
  const more = createElement("a", "", "View all");
  more.href = url;
  more.setAttribute("aria-label", `View all ${title.toLowerCase()}`);
  heading.append(more);
  group.append(heading);
  if (entries.length) {
    const list = createElement("ul", "activity-list");
    list.append(...entries.slice(0, entryLimit).map(activityItem));
    group.append(list);
  } else {
    group.append(createElement("p", "activity-empty", "No entries yet."));
  }
  return group;
}

/** @return {!Promise<!Array<!Object>>} */
async function recentBlogs() {
  const response = await fetch("blogs.html");
  if (!response.ok) {
    throw new Error("Blog list unavailable");
  }
  const document = new DOMParser().parseFromString(
    await response.text(),
    "text/html",
  );
  return [...document.querySelectorAll(".blog-card")]
    .map((card) => {
      const metadata = card.querySelector(".blog-card-meta");
      const time = metadata?.querySelector("time");
      return {
        title: card
          .querySelector(".blog-card-title")
          ?.textContent.trim()
          .replace(/\s+/g, " "),
        url: card.getAttribute("href"),
        author: metadata?.textContent.split("·")[0].trim(),
        createdAt: time?.dateTime,
      };
    })
    .filter((entry) => entry.title && entry.url)
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
}

const projects = RECENT_PROJECTS.map((entry) => {
  const project = parseProject(entry.url);
  return project ? { ...project, createdAt: entry.createdAt } : null;
}).filter(Boolean);
const desktops = RICELANDS.filter((entry) =>
  /^assets\/ricelands\/\d+\.(png|jpg|webp|gif)$/.test(entry.image),
)
  .slice(0, entryLimit)
  .map((entry) => ({ ...entry, url: `ricelands.html#rice-${entry.id}` }));

feed.replaceChildren(
  activityGroup("Recent projects", "projects.html", projects),
  activityGroup("Recent Ricelands", "ricelands.html", desktops),
);
recentBlogs()
  .then((blogs) => {
    feed.append(activityGroup("Recent blogs", "blogs.html", blogs));
  })
  .catch(() => {
    const group = activityGroup("Recent blogs", "blogs.html", []);
    group.querySelector(".activity-empty").textContent =
      "Blog list unavailable.";
    feed.append(group);
  });
