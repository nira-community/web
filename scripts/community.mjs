import { readdir, readFile } from "node:fs/promises";

async function records(directory) {
  const folder = new URL(`../www/data/${directory}/`, import.meta.url);
  const files = (await readdir(folder))
    .filter((name) => name.endsWith(".json"))
    .sort();
  return Promise.all(
    files.map(async (name) => {
      const text = await readFile(new URL(name, folder), "utf8");
      try {
        return JSON.parse(text);
      } catch (error) {
        throw new Error(`Invalid JSON in ${directory}/${name}`, {
          cause: error,
        });
      }
    }),
  );
}

export async function projectUrls() {
  return (await records("projects"))
    .filter((project) => project.active)
    .sort(
      (a, b) =>
        (b.createdAt || "").localeCompare(a.createdAt || "") ||
        (a.order ?? Infinity) - (b.order ?? Infinity),
    )
    .map((project) => project.url);
}

export async function desktops() {
  return (await records("ricelands"))
    .filter(
      (entry) =>
        !entry.removed &&
        /^assets\/ricelands\/\d+\.(png|jpe?g|webp|gif)$/i.test(entry.image),
    )
    .sort((a, b) => b.id.localeCompare(a.id, "en", { numeric: true }));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function desktopCard(entry) {
  const title = escapeHtml(entry.title);
  const tags = entry.tags.map(
    (tag) => `<span class="rice-tag">${escapeHtml(tag)}</span>`,
  );
  return `<article class="featured-card rice-card" id="rice-${escapeHtml(entry.id)}">
    <a class="featured-media rice-open" href="${entry.image}" aria-label="Enlarge ${title}">
        <img src="${entry.image}" alt="${title} screenshot" loading="lazy" decoding="async" />
    </a>
    <div class="featured-body">
        <h3 class="featured-title">${title}</h3>
        <p class="featured-author">by <span>${escapeHtml(entry.author)}</span></p>
        <div class="rice-tags">${tags.join("")}</div>
    </div>
</article>`;
}

export function gallery(entries) {
  if (!entries.length) return "<p>No desktops have been published yet.</p>";
  return `<div class="library-grid" id="ricelands-grid">
${entries.map(desktopCard).join("\n")}
</div>`;
}
