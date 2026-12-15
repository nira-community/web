(function () {
  var FEATURED_COUNT = 2;

  var PROJECTS = [
    {
      url: "https://github.com/0rgl/nordend-fm",
      title: "Nordend",
      description:
        "A native file manager for Wayland, written in C++20 directly on Wayland and OpenGL ES, with no GTK or Qt.",
      image:
        "https://raw.githubusercontent.com/0rgl/nordend-fm/HEAD/docs/images/readme-demo.webp",
    },
    {
      url: "https://github.com/Guillotine189/assembly/tree/main/bin/myshell",
      title: "MyShell",
      description:
        "An interactive Linux shell written in x86-64 assembly with NASM, with line editing, command history and expansion of history and environment variables.",
    },
    {
      url: "https://github.com/Juanperias/sv39-rs",
      title: "sv39-rs",
      description:
        "A Rust implementation of Sv39, one of the RISC-V paging systems, with 39-bit virtual addresses.",
    },
    {
      url: "https://github.com/darshan2456/C_DSA_interactive_suite",
      title: "C DSA Interactive Suite",
      description:
        "A data structures and algorithms library built from scratch in C, with interactive terminal demos for learning how each one works.",
      image:
        "https://github.com/user-attachments/assets/ae4fe9e2-172f-4652-941f-b0ee2c9f260b",
    },
    {
      url: "https://github.com/nira-community/cpu-raytracer",
      title: "CPU Ray Tracer",
      author: "Nira community",
      description:
        "A community project to build CPU-based ray tracers following Peter Shirley’s Ray Tracing in One Weekend books, with everyone creating their own implementation.",
    },
    "https://github.com/mejiajuand/traceraoute",
    "https://github.com/swapneel-kumar/Prototype-boyers-moore-do-not-use-/tree/main",
    "https://github.com/Parven05/Daisy",
    "https://github.com/mejiajuand/ping",
    "https://github.com/juanperias/jzspv",
    "https://github.com/himdid/paetaware-jar",
    "https://github.com/Azzajazz/mycraftinginterpreters",
    "https://github.com/akshitvigg/asvid",
    // paste more GitHub links here
  ];

  var featured = document.getElementById("featured-list");
  var grid = document.getElementById("library-grid");

  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text) n.textContent = text;
    return n;
  }

  function parse(p) {
    if (typeof p === "string") p = { url: p };
    var parts;
    try {
      parts = new URL(p.url).pathname.split("/").filter(Boolean);
    } catch (e) {
      return null;
    }
    if (parts.length < 2) return null;
    var slug = parts[0] + "/" + parts[1];
    var sub =
      parts[2] === "tree" || parts[2] === "blob"
        ? parts.slice(4)
        : parts.slice(2);
    return {
      url: p.url,
      slug: slug,
      title: p.title || sub[sub.length - 1] || parts[1],
      author: p.author || parts[0],
      description: p.description || "",
      image: p.image,
      isSubfolder: sub.length > 0,
    };
  }

  function banner(slug) {
    return "https://opengraph.githubassets.com/1/" + slug;
  }

  // Fetch the repo description from GitHub when none was written (cached 1 day).
  function describe(p, target) {
    if (p.description || p.isSubfolder) return;
    var key = "nira-repo-" + p.slug;
    try {
      var c = JSON.parse(localStorage.getItem(key));
      if (c && Date.now() - c.t < 864e5) {
        target.textContent = c.d;
        return;
      }
    } catch (e) {}
    fetch("https://api.github.com/repos/" + p.slug)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (d) {
        var text = d.description || "";
        target.textContent = text;
        try {
          localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: text }));
        } catch (e) {}
      })
      .catch(function () {});
  }

  function render(p, container) {
    var card = el("article", "featured-card");

    var media = el("a", "featured-media");
    media.href = p.url;
    media.target = "_blank";
    media.rel = "noopener";
    var img = el("img");
    img.src = p.image || banner(p.slug);
    img.alt = p.title + " preview";
    img.loading = "lazy";
    img.onerror = function () {
      img.onerror = null;
      img.src = banner(p.slug);
    };
    media.appendChild(img);
    card.appendChild(media);

    var body = el("div", "featured-body");
    body.appendChild(el("h3", "featured-title", p.title));
    body.appendChild(el("p", "featured-author", "by " + p.author));
    var desc = el("p", "featured-desc", p.description);
    body.appendChild(desc);

    var links = el("div", "featured-links");
    var gh = el("a", "inline-link", "GitHub");
    gh.href = p.url;
    gh.target = "_blank";
    gh.rel = "noopener";
    links.appendChild(gh);
    body.appendChild(links);

    card.appendChild(body);
    container.appendChild(card);
    describe(p, desc);
  }

  var all = PROJECTS.map(parse).filter(Boolean);

  if (featured && all.length) {
    all.slice(0, FEATURED_COUNT).forEach(function (p) {
      render(p, featured);
    });
    document.getElementById("featured").hidden = false;
  }

  if (grid) {
    all.forEach(function (p) {
      render(p, grid);
    });
  }
})();
