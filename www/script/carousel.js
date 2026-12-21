import { createElement, scrollBehavior } from "./dom.js";

/** @param {!HTMLElement} track */
export function initializeCarousel(track) {
  const controls = createElement("div", "slider-controls");
  const previous = createElement("button", "slider-btn", "← Prev");
  const next = createElement("button", "slider-btn", "Next →");
  previous.type = "button";
  next.type = "button";
  previous.setAttribute("aria-label", "Previous project");
  next.setAttribute("aria-label", "Next project");
  controls.append(previous, next);
  track.after(controls);

  /** @param {number} direction */
  function move(direction) {
    const behavior = scrollBehavior();
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    if (direction > 0 && atEnd) {
      track.scrollTo({ left: 0, behavior });
    } else if (direction < 0 && track.scrollLeft <= 4) {
      track.scrollTo({ left: track.scrollWidth, behavior });
    } else {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      track.scrollBy({ left: direction * (track.clientWidth + gap), behavior });
    }
  }

  function refresh() {
    controls.hidden = track.scrollWidth <= track.clientWidth + 4;
  }

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  window.addEventListener("resize", refresh);
  refresh();
}
