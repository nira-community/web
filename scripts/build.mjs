import { spawnSync } from "node:child_process";
import { blogList } from "./blogs.mjs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { desktops, gallery, projectUrls } from "./community.mjs";

const source = new URL("../www/", import.meta.url);
const output = new URL("../dist/", import.meta.url);
const site = new URL("https://nira-community.github.io/web/");
const pages = [
  {
    name: "index",
    title: "Nira",
    label: "Home",
    description:
      "A non-profit community built by self-learners interested in low-level systems programming and Linux.",
    cards: true,
    scripts: ["projects", "discord-widget", "topics"],
  },
  {
    name: "policies",
    title: "Policies",
    description: "The policies that guide the Nira community",
  },
  { title: "Wiki", href: "https://niralowlevel.wiki/" },
  {
    name: "projects",
    title: "Projects",
    description: "Projects built by our community",
    cards: true,
    wide: true,
    scripts: ["projects"],
  },
  {
    name: "ricelands",
    title: "Ricelands",
    description: "Desktop setups shared by the Nira community",
    cards: true,
    wide: true,
    scripts: ["ricelands"],
  },
  {
    name: "blogs",
    scripts: ["blogs"],
    title: "Blogs",
    description: "Technical articles written by members of the Nira community",
  },
  {
    name: "partners",
    title: "Partners",
    description: "Communities Nira collaborates with",
    scripts: ["partners"],
  },
];

function navigation(current) {
  return pages
    .map((page) => {
      const href = page.href || `${page.name}.html`;
      const active = page === current ? ' aria-current="page"' : "";
      return `<a class="header-link" href="${href}"${active}>${page.label || page.title}</a>`;
    })
    .join("\n                    ");
}

const [layout, projects, entries, blogs] = await Promise.all([
  readFile(new URL("layout.html", source), "utf8"),
  projectUrls(),
  desktops(),
  blogList(),
]);

async function buildPage(page) {
  const content = await readFile(
    new URL(`pages/${page.name}.html`, source),
    "utf8",
  );
  const styles = page.cards ? ["cards", page.name] : [page.name];
  const slots = {
    title: page.title,
    shareTitle: page.name === "index" ? "Nira" : `${page.title} · Nira`,
    canonical: new URL(page.name === "index" ? "./" : `${page.name}.html`, site).href,
    shareImage: new URL("assets/social.jpg", site).href,
    description: page.description,
    bodyClass: page.wide ? ' class="page-wide"' : "",
    navigation: navigation(page),
    invite: page.name === "index" ? "fZScQud2RK" : "tJXJH6EPUA",
    styles: styles
      .map((name) => `<link rel="stylesheet" href="styles/${name}.css" />`)
      .join("\n        "),
    scripts: (page.scripts || [])
      .map((name) => `<script type="module" src="script/${name}.js"></script>`)
      .join("\n        "),
    blogs,
    gallery: page.name === "ricelands" ? gallery(entries) : "",
  };
  const html = layout
    .replace("{{content}}", () =>
      content.trimEnd().replace(/\n(?=.)/g, "\n        "),
    )
    .replace(/{{(\w+)}}/g, (_, key) => {
      if (!Object.hasOwn(slots, key))
        throw new Error(`Unknown layout slot: ${key}`);
      return slots[key];
    });
  await writeFile(new URL(`${page.name}.html`, output), html);
}

// Publish only active records and the screenshots they reference.
await rm(output, { recursive: true, force: true });
await mkdir(new URL("assets/ricelands/", output), { recursive: true });
for (const path of [
  "styles",
  "script",
  "assets/banner.png",
  "assets/banner-600.webp",
  "assets/banner-1200.webp",
  "assets/social.jpg",
  "assets/fav.jpg",
  ...entries.map((e) => e.image),
]) {
  await cp(new URL(path, source), new URL(path, output), {
    recursive: true,
    filter: (file) => !file.endsWith("community-data.js"),
  });
}
// ImageMagick is optional. Keep full-size links even when previews are available.
const converter = (
  process.platform === "win32" ? ["magick"] : ["magick", "convert"]
).find((command) =>
  spawnSync(command, ["-version"]).stdout?.includes("ImageMagick"),
);
if (converter) {
  for (const entry of entries) {
    const preview = entry.image + ".preview.webp";
    const result = spawnSync(
      converter,
      [
        entry.image + "[0]",
        "-thumbnail",
        "800x500>",
        "-strip",
        "-quality",
        "82",
        preview,
      ],
      { cwd: output },
    );
    if (result.status === 0) entry.preview = preview;
    else console.warn(`Using original for ${entry.image}`);
  }
}

await writeFile(
  new URL("script/project-data.js", output),
  `export const PROJECTS = ${JSON.stringify(projects, null, 2)};\n`,
);
await Promise.all(pages.filter((page) => page.name).map(buildPage));
console.log(
  `Built ${projects.length} projects and ${entries.length} desktops in dist/`,
);
