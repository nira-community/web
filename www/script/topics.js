// Native grouped disclosures handle tap, click and keyboard activation.
for (const topic of document.querySelectorAll(".topic")) {
  const title = topic.querySelector("summary");

  topic.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") topic.open = true;
  });
  topic.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && !title.matches(":focus-visible")) {
      topic.open = false;
    }
  });
  title.addEventListener("focus", () => {
    if (title.matches(":focus-visible")) topic.open = true;
  });
  title.addEventListener("blur", () => {
    if (!topic.matches(":hover")) topic.open = false;
  });
  title.addEventListener("keydown", (event) => {
    if (event.key === "Escape") topic.open = false;
  });
}
