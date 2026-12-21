import { readCache, writeCache } from "./cache.js";

const CACHE_MS = 24 * 60 * 60 * 1000;
const README_NAMES = ["README.md", "readme.md", "Readme.md"];
const BAD_IMAGE =
  /shields\.io|badge|codecov|travis|zenodo|\/workflows\/|sponsor/i;
const GOOD_IMAGE =
  /\.(png|jpe?g|gif|webp)(\?|#|$)|user-attachments|user-images\.githubusercontent/i;
const readmeRequests = new Map();

/**
 * @param {string|!Object} entry
 * @return {?Object}
 */
export function parseProject(entry) {
  const project = typeof entry === "string" ? { url: entry } : entry;
  let parts;
  try {
    parts = new URL(project.url).pathname.split("/").filter(Boolean);
  } catch {
    return null;
  }
  if (parts.length < 2) {
    return null;
  }
  const [owner, repository, type, branch = "HEAD"] = parts;
  const hasBranch = type === "tree" || type === "blob";
  const slug = `${owner}/${repository}`;
  const subpath = parts.slice(hasBranch ? 4 : 2);
  const directory = subpath.slice();
  if (directory.length && /\.[a-z0-9]+$/i.test(directory.at(-1))) {
    directory.pop();
  }
  const ref = hasBranch ? branch : "HEAD";
  const rawRoot = `https://raw.githubusercontent.com/${slug}/${ref}`;
  return {
    url: project.url,
    slug,
    rawRoot,
    raw: directory.length ? `${rawRoot}/${directory.join("/")}` : rawRoot,
    title: project.title || subpath.at(-1) || repository,
    author: project.author || owner,
    description: project.description || "",
    image: project.image,
    isSubfolder: subpath.length > 0,
  };
}

/**
 * @param {string} slug
 * @return {string}
 */
export function projectBanner(slug) {
  return `https://opengraph.githubassets.com/1/${slug}`;
}

/**
 * @param {string} url
 * @param {!Object} project
 * @return {string}
 */
function absoluteImage(url, project) {
  const path = url.replace(/^<|>$/g, "");
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  if (path.startsWith("/")) {
    return project.rawRoot + path;
  }
  return `${project.raw}/${path.replace(/^\.\//, "")}`;
}

/**
 * @param {string} text
 * @param {!Object} project
 * @return {string}
 */
function firstImage(text, project) {
  const pattern =
    /!\[[^\]]*\]\(\s*([^)\s]+)[^)]*\)|<img[^>]+src=["']([^"']+)["']/gi;
  for (const match of text.matchAll(pattern)) {
    const url = match[1] || match[2];
    if (!BAD_IMAGE.test(url) && GOOD_IMAGE.test(url)) {
      return absoluteImage(url, project);
    }
  }
  return "";
}

/**
 * @param {string} text
 * @return {string}
 */
function firstParagraph(text) {
  const paragraph = [];
  let fenced = false;
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (/^(```|~~~)/.test(trimmed)) {
      fenced = !fenced;
      continue;
    }
    if (fenced) {
      continue;
    }
    const skip =
      !trimmed || /^(#|!|<|\[!|>|\||-|\*|\+|\d+\.|=|_{3})/.test(trimmed);
    if (skip) {
      if (paragraph.length) {
        break;
      }
      continue;
    }
    paragraph.push(trimmed);
  }
  const summary = paragraph
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (summary.length <= 220) {
    return summary;
  }
  const cut = summary.slice(0, 220);
  const sentenceEnd = cut.lastIndexOf(". ");
  return sentenceEnd > 80
    ? cut.slice(0, sentenceEnd + 1)
    : cut.replace(/\s+\S*$/, "") + "…";
}

/**
 * @param {!Object} project
 * @return {!Promise<!Object>}
 */
async function fetchReadme(project) {
  const key = `nira-readme-${project.raw}`;
  const cached = readCache("localStorage", key, CACHE_MS);
  if (cached) {
    return cached;
  }
  for (const name of README_NAMES) {
    try {
      const response = await fetch(`${project.raw}/${name}`);
      if (!response.ok) {
        continue;
      }
      const text = await response.text();
      const data = {
        img: firstImage(text, project),
        text: firstParagraph(text),
      };
      writeCache("localStorage", key, data);
      return data;
    } catch {
      // Try the next README filename.
    }
  }
  return {};
}

/**
 * @param {!Object} project
 * @return {!Promise<!Object>}
 */
export function getReadme(project) {
  if (!readmeRequests.has(project.raw)) {
    readmeRequests.set(project.raw, fetchReadme(project));
  }
  return readmeRequests.get(project.raw);
}

/**
 * @param {!Object} project
 * @return {!Promise<string>}
 */
export async function getRepositoryDescription(project) {
  if (project.isSubfolder) {
    return "";
  }
  const key = `nira-repo-${project.slug}`;
  const cached = readCache("localStorage", key, CACHE_MS);
  if (typeof cached === "string") {
    return cached;
  }
  try {
    const response = await fetch(
      `https://api.github.com/repos/${project.slug}`,
    );
    if (!response.ok) {
      return "";
    }
    const data = await response.json();
    const description = data.description || "";
    writeCache("localStorage", key, description);
    return description;
  } catch {
    return "";
  }
}
