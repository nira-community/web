import { createElement } from "./dom.js";

const topics = document.querySelector(".topics");
const banner = topics.querySelector(".topic-banner");
const controls = topics.querySelector(".topic-controls");
const slides = [...banner.children];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let current = 0;
let playing = !motion.matches;
let visible = false;
let hovering = false;
let timer;

const toggle = createElement("button");
toggle.type = "button";
controls.append(toggle);

const dots = slides.map((slide, index) => {
  const dot = createElement("button", "topic-dot");
  dot.type = "button";
  dot.setAttribute("aria-label", slide.querySelector("h3").textContent);
  dot.addEventListener("click", () => {
    setPlaying(false);
    show(index);
  });
  controls.append(dot);
  return dot;
});

function show(index) {
  slides[current].classList.remove("is-current");
  dots[current].removeAttribute("aria-current");
  current = index;
  slides[current].classList.add("is-current");
  dots[current].setAttribute("aria-current", "true");
}

function schedule() {
  clearTimeout(timer);
  if (!playing || !visible || document.hidden || hovering) return;
  timer = setTimeout(() => {
    show((current + 1) % slides.length);
    schedule();
  }, 6000);
}

function setPlaying(enabled) {
  playing = enabled;
  toggle.textContent = playing ? "Ⅱ" : "▶";
  toggle.setAttribute("aria-label", playing ? "Pause topics" : "Play topics");
  banner.setAttribute("aria-live", playing ? "off" : "polite");
  schedule();
}

toggle.addEventListener("click", () => setPlaying(!playing));
topics.addEventListener("pointerenter", (event) => {
  hovering = event.pointerType === "mouse";
  schedule();
});
topics.addEventListener("pointerleave", () => {
  hovering = false;
  schedule();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
}).observe(topics);
topics.addEventListener("focusin", (event) => {
  if (event.target.matches(":focus-visible")) setPlaying(false);
});
document.addEventListener("visibilitychange", schedule);
motion.addEventListener("change", () => setPlaying(false));

show(0);
banner.dataset.ready = "";
controls.hidden = false;
setPlaying(playing);
