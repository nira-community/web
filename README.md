# Nira community website

Build with Node.js 22 or newer. No packages to install.

```sh
node scripts/build.mjs
```

Each build replaces `dist/`. Serve that folder over HTTP for a local preview.
GitHub Pages runs the same build on pushes to `main`.

- Edit page content in `www/pages/` and the shared header and footer in `www/layout.html`.
- Page titles, navigation order, stylesheets and scripts are configured in `scripts/build.mjs`.
- Keep community records in `www/data/` and screenshots in `www/assets/ricelands/`.
  The build selects active projects and renders published desktops into HTML.
- GitHub previews and Discord member counts load in the browser.

If ImageMagick is available, the build generates smaller WebP previews for
Ricelands. Opening a screenshot always loads the original.

## Publish a blog link

Use **Submit a blog** on the Blogs page, then review the file on GitHub and
open a pull request. If the editor opens blank, copy the generated JSON from
the form. You can also add a file directly under `www/data/blogs/`.

```json
{
  "title": "Understanding Linux System Calls",
  "author": "your-name",
  "date": "2026-12-29",
  "url": "https://example.org/linux-system-calls",
  "tags": ["Linux", "Kernel"]
}
```

Use the original publication date in YYYY-MM-DD format and a public HTTPS
link. Tags are optional. Merging into main publishes the article link on
the next successful Pages build.
