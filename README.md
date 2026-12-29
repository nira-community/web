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
