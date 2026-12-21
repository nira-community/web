import { createElement, scrollBehavior } from "./dom.js";

const button = createElement("button", "back-to-top", "↑");
button.type = "button";
button.setAttribute("aria-label", "Back to top");
document.body.appendChild(button);

function updateVisibility() {
  button.classList.toggle("is-visible", window.scrollY > 300);
}

button.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
});

window.addEventListener("scroll", updateVisibility, { passive: true });
updateVisibility();
