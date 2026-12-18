(function () {
  var FEATURED_COUNT = 2;
  var FEATURED_START = "2026-12";

  var PROJECTS = [
    "https://github.com/waxodium/oroclock",
    "https://github.com/Cryogenicboom/Amunix",
    "https://github.com/NasriAnis/Spider",
    "https://github.com/mejiajuand/traceroute",
    "https://github.com/swapneel-kumar/Prototype-boyers-moore-do-not-use-/tree/main",
    "https://github.com/Parven05/Daisy",
    "https://github.com/mejiajuand/ping",
    "https://github.com/Guillotine189/assembly/tree/main/bin/myshell",
    "https://github.com/juanperias/jzspv",
    "https://github.com/himdid/paetaware-jar",
    "https://github.com/0rgl/nordend-fm",
    "https://github.com/Azzajazz/mycraftinginterpreters",
    "https://github.com/Juanperias/sv39-rs",
    "https://github.com/akshitvigg/asvid",
    "https://github.com/darshan2456/C_DSA_interactive_suite",
  ];

  var setFilter = function () {};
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
    var branch = parts[2] === "tree" || parts[2] === "blob" ? parts[3] : "HEAD";
    var dir = sub.slice();
    if (dir.length && /\.[a-z0-9]+$/i.test(dir[dir.length - 1])) dir.pop();
    var rawRoot = "https://raw.githubusercontent.com/" + slug + "/" + branch;
    return {
      url: p.url,
      slug: slug,
      rawRoot: rawRoot,
      raw: rawRoot + (dir.length ? "/" + dir.join("/") : ""),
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

  // retrieve project details from github
  var BAD_IMAGE =
    /shields\.io|badge|codecov|travis|zenodo|\/workflows\/|sponsor/i;
  var GOOD_IMAGE =
    /\.(png|jpe?g|gif|webp)(\?|#|$)|user-attachments|user-images\.githubusercontent/i;

  function absolute(u, p) {
    u = u.replace(/^<|>$/g, "");
    if (/^https?:\/\//i.test(u)) return u;
    if (u.charAt(0) === "/") return p.rawRoot + u;
    return p.raw + "/" + u.replace(/^\.\//, "");
  }

  function firstImage(text, p) {
    var re = /!\[[^\]]*\]\(\s*([^)\s]+)[^)]*\)|<img[^>]+src=["']([^"']+)["']/gi;
    var m;
    while ((m = re.exec(text))) {
      var u = m[1] || m[2];
      if (!BAD_IMAGE.test(u) && GOOD_IMAGE.test(u)) return absolute(u, p);
    }
    return "";
  }

  function firstParagraph(text) {
    var lines = text.split(/\r?\n/);
    var out = [];
    var fenced = false;
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (/^(```|~~~)/.test(l)) {
        fenced = !fenced;
        continue;
      }
      if (fenced) continue;
      var skip = !l || /^(#|!|<|\[!|>|\||-|\*|\+|\d+\.|=|_{3}|-{3})/.test(l);
      if (skip) {
        if (out.length) break;
        continue;
      }
      out.push(l);
    }
    var t = out
      .join(" ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (t.length > 220) {
      var cut = t.slice(0, 220);
      var dot = cut.lastIndexOf(". ");
      t =
        dot > 80
          ? cut.slice(0, dot + 1)
          : cut.replace(/\s+\S*$/, "") + "\u2026";
    }
    return t;
  }

  var readmeCache = {};
  function readme(p) {
    if (readmeCache[p.raw]) return readmeCache[p.raw];
    var key = "nira-readme-" + p.raw;
    try {
      var c = JSON.parse(localStorage.getItem(key));
      if (c && Date.now() - c.t < 864e5)
        return (readmeCache[p.raw] = Promise.resolve(c.d));
    } catch (e) {}
    var names = ["README.md", "readme.md", "Readme.md"];
    function attempt(i) {
      if (i >= names.length) return Promise.resolve({});
      return fetch(p.raw + "/" + names[i])
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          return r.text();
        })
        .then(function (t) {
          var d = { img: firstImage(t, p), text: firstParagraph(t) };
          try {
            localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d }));
          } catch (e) {}
          return d;
        })
        .catch(function () {
          return attempt(i + 1);
        });
    }
    return (readmeCache[p.raw] = attempt(0));
  }

  function repoDescription(p) {
    if (p.isSubfolder) return Promise.resolve("");
    var key = "nira-repo-" + p.slug;
    try {
      var c = JSON.parse(localStorage.getItem(key));
      if (c && Date.now() - c.t < 864e5) return Promise.resolve(c.d);
    } catch (e) {}
    return fetch("https://api.github.com/repos/" + p.slug)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (d) {
        var text = d.description || "";
        try {
          localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: text }));
        } catch (e) {}
        return text;
      })
      .catch(function () {
        return "";
      });
  }

  function fill(p, img, desc) {
    if (!p.image) {
      readme(p).then(function (info) {
        if (!info.img) return;
        var probe = new Image();
        probe.onload = function () {
          img.src = info.img;
        };
        probe.src = info.img;
      });
    }
    if (!p.description) {
      repoDescription(p)
        .then(function (text) {
          return (
            text ||
            readme(p).then(function (info) {
              return info.text || "";
            })
          );
        })
        .then(function (text) {
          desc.textContent = text;
          if (!text && window.console)
            console.warn(
              "[projects] no description found for " +
                p.url +
                " - add a description for it in PROJECTS",
            );
        });
    }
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
    var by = el("p", "featured-author", "by ");
    if (container === grid) {
      var btn = el("button", "author-btn", p.author);
      btn.type = "button";
      btn.title = "Show only projects by " + p.author;
      btn.addEventListener("click", function () {
        setFilter(p.author);
        window.scrollTo({ top: grid.offsetTop - 120, behavior: "smooth" });
      });
      by.appendChild(btn);
    } else {
      by.appendChild(document.createTextNode(p.author));
    }
    body.appendChild(by);
    var desc = el("p", "featured-desc", p.description);
    body.appendChild(desc);

    var links = el("div", "featured-links");
    var gh = el("a", "inline-link", "GitHub");
    gh.href = p.url;
    gh.target = "_blank";
    gh.rel = "noopener";
    links.appendChild(gh);
    body.appendChild(links);

    card.dataset.author = p.author.toLowerCase();
    card.appendChild(body);
    container.appendChild(card);
    fill(p, img, desc);
  }

  // homepage carousel: one card at a time, Prev / Next buttons.
  function carousel(track) {
    var controls = el("div", "slider-controls");
    var prev = el("button", "slider-btn", "\u2190 Prev");
    var next = el("button", "slider-btn", "Next \u2192");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Previous project");
    next.setAttribute("aria-label", "Next project");
    controls.appendChild(prev);
    controls.appendChild(next);
    track.parentNode.insertBefore(controls, track.nextSibling);

    var reduce =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var behavior = reduce ? "auto" : "smooth";

    function go(dir) {
      var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (dir > 0 && end) track.scrollTo({ left: 0, behavior: behavior });
      else if (dir < 0 && track.scrollLeft <= 4)
        track.scrollTo({ left: track.scrollWidth, behavior: behavior });
      else
        track.scrollBy({
          left: dir * (track.clientWidth + 16),
          behavior: behavior,
        });
    }
    function refresh() {
      controls.hidden = track.scrollWidth <= track.clientWidth + 4;
    }

    prev.addEventListener("click", function () {
      go(-1);
    });
    next.addEventListener("click", function () {
      go(1);
    });
    window.addEventListener("resize", refresh);
    refresh();
  }

  // the projects featured this month, counted from the bottom of the list.
  function featuredNow(all) {
    var d = new Date();
    var y = d.getFullYear();
    var m = d.getMonth() + 1;
    var q = /[?&]month=(\d{4})-(\d{2})/.exec(location.search);
    if (q) {
      y = +q[1];
      m = +q[2];
    }
    var s = FEATURED_START.split("-");
    var months = Math.max(0, (y - +s[0]) * 12 + (m - +s[1]));
    var pages = Math.ceil(all.length / FEATURED_COUNT);
    var end = all.length - (months % pages) * FEATURED_COUNT;
    return all.slice(Math.max(0, end - FEATURED_COUNT), end);
  }

  var all = PROJECTS.map(parse).filter(Boolean);

  if (featured && all.length) {
    featuredNow(all).forEach(function (p) {
      render(p, featured);
    });
    document.getElementById("featured").hidden = false;
    carousel(featured);
  }

  if (grid) {
    all.forEach(function (p) {
      render(p, grid);
    });

    // author filter: click "by <name>" on a card to show only that person's projects.
    var bar = el("div", "library-filter");
    bar.hidden = true;
    var label = el("span");
    var reset = el("button", "author-btn", "Show all");
    reset.type = "button";
    reset.addEventListener("click", function () {
      setFilter(null);
    });
    bar.appendChild(label);
    bar.appendChild(reset);
    grid.parentNode.insertBefore(bar, grid);

    setFilter = function (name) {
      var key = name ? name.toLowerCase() : "";
      var shown = 0;
      grid.querySelectorAll(".featured-card").forEach(function (c) {
        var hide = key && c.dataset.author !== key;
        c.hidden = !!hide;
        if (!hide) shown++;
      });
      bar.hidden = !key;
      if (key) {
        label.textContent =
          shown + (shown === 1 ? " project" : " projects") + " by " + name;
      }
      try {
        history.replaceState(
          null,
          "",
          key
            ? "#author=" + encodeURIComponent(key)
            : location.pathname + location.search,
        );
      } catch (e) {}
    };

    var m = /#author=([^&]+)/.exec(location.hash);
    if (m) {
      var wanted = decodeURIComponent(m[1]).toLowerCase();
      var match = all.filter(function (p) {
        return p.author.toLowerCase() === wanted;
      })[0];
      if (match) setFilter(match.author);
    }
  }
})();
