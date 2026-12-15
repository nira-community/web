(function () {
  var SCHEDULE = {
    "2026-12": [
      {
        title: "Nordend",
        description:
          "A native file manager for Wayland, written in C++20 directly on Wayland and OpenGL ES, with no GTK or Qt.",
        author: "pankaspe",
        github: "https://github.com/pankaspe/nordend-fm",
        image:
          "https://raw.githubusercontent.com/pankaspe/nordend-fm/HEAD/docs/images/readme-demo.webp",
        socials: [],
      },
      {
        title: "MyShell",
        description:
          "An interactive Linux shell written in x86-64 assembly with NASM, with line editing, command history and expansion of history and environment variables.",
        author: "Guillotine189",
        github:
          "https://github.com/Guillotine189/assembly/tree/main/bin/myshell",
        image: "https://opengraph.githubassets.com/1/Guillotine189/assembly",
        socials: [],
      },
    ],
    "2027-01": [
      {
        title: "sv39-rs",
        description:
          "A Rust implementation of Sv39, one of the RISC-V paging systems, with 39-bit virtual addresses.",
        author: "Juanperias",
        github: "https://github.com/Juanperias/sv39-rs",
        socials: [],
      },
      {
        title: "C DSA Interactive Suite",
        description:
          "A data structures and algorithms library built from scratch in C, with interactive terminal demos for learning how each one works.",
        author: "darshan2456",
        github: "https://github.com/darshan2456/C_DSA_interactive_suite",
        image:
          "https://github.com/user-attachments/assets/ae4fe9e2-172f-4652-941f-b0ee2c9f260b",
        socials: [],
      },
    ],
  };

  var FALLBACK = [
    {
      title: "CPU Ray Tracer",
      description:
        "A community project to build CPU-based ray tracers following Peter Shirley’s Ray Tracing in One Weekend books, with everyone creating their own implementation.",
      author: "Nira community",
      github: "https://github.com/nira-community/cpu-raytracer",
    },
  ];

  var list = document.getElementById("featured-list");
  if (!list) return;

  var now = new Date();
  var month = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2);
  var asked = /[?&]month=(\d{4}-\d{2})/.exec(window.location.search);
  if (asked) month = asked[1];

  var projects =
    SCHEDULE[month] && SCHEDULE[month].length
      ? SCHEDULE[month].slice(0, 2)
      : FALLBACK;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(url, className, text) {
    var a = el("a", className, text);
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  function banner(url) {
    return (
      "https://opengraph.githubassets.com/1/" +
      new URL(url).pathname.replace(/^\/|\/$/g, "")
    );
  }

  projects.forEach(function (p) {
    var card = el("article", "featured-card");

    var media = link(p.github, "featured-media");
    var img = el("img");
    img.src = p.image || banner(p.github);
    img.alt = p.title + " preview";
    img.loading = "lazy";
    img.onerror = function () {
      img.onerror = null;
      img.src = banner(p.github);
    };
    media.appendChild(img);
    card.appendChild(media);

    var body = el("div", "featured-body");
    body.appendChild(el("h3", "featured-title", p.title));
    body.appendChild(el("p", "featured-author", "by " + p.author));
    body.appendChild(el("p", "", p.description));

    var links = el("div", "featured-links");
    links.appendChild(link(p.github, "inline-link", "GitHub"));
    (p.socials || []).forEach(function (s) {
      links.appendChild(link(s.url, "inline-link", s.label));
    });
    body.appendChild(links);

    card.appendChild(body);
    list.appendChild(card);
  });

  document.getElementById("featured").hidden = false;
})();
