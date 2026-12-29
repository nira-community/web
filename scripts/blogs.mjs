import { articleKey } from "../www/script/blog-url.mjs";
import { escapeHtml, records } from "./community.mjs";

const published = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validate(post, file) {
  function invalid(reason) {
    throw new Error(`blogs/${file}: ${reason}`);
  }

  if (!nonEmpty(post?.title) || !nonEmpty(post.author))
    invalid("Missing title or author");
  if (!nonEmpty(post.url) || !URL.canParse(post.url))
    invalid("Invalid article URL");
  const url = new URL(post.url);
  if (url.protocol !== "https:" || url.username || url.password)
    invalid("Expected a public HTTPS URL");

  const date = new Date(post.date);
  if (
    typeof post.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(post.date) ||
    isNaN(date) ||
    date.toISOString().slice(0, 10) !== post.date
  )
    invalid("Expected a valid YYYY-MM-DD date");
  if (
    post.tags !== undefined &&
    (!Array.isArray(post.tags) || !post.tags.every(nonEmpty))
  ) {
    invalid("Tags must be an array of nonempty strings");
  }
}

function article({ title, author, date, url, tags = [] }) {
  const topics = tags.map(
    (tag) => `<span class="blog-tag">${escapeHtml(tag)}</span>`,
  );
  return `<li>
    <a class="blog-card" href="${escapeHtml(url)}" target="_blank" rel="noopener">
        <h2>${escapeHtml(title)}</h2>
        <span class="blog-arrow" aria-hidden="true">↗</span>
        <div class="blog-meta">
            <span>${escapeHtml(author)} · <time datetime="${date}">${published.format(new Date(date))}</time></span>
            ${topics.join("")}
        </div>
    </a>
</li>`;
}

export async function blogList() {
  const seen = new Map();
  const posts = await records("blogs", (post, file) => {
    validate(post, file);
    const key = articleKey(post.url);
    if (seen.has(key)) {
      throw new Error(
        `Duplicate article URL in blogs/${file} and blogs/${seen.get(key)}: ${key}`,
      );
    }
    seen.set(key, file);
  });
  if (!posts.length) return "<li>No articles have been published yet.</li>";
  return posts
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(article)
    .join("\n");
}
