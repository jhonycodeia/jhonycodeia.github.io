const artwork = document.querySelector(".hero-visual");
const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
let tiltFrame = 0;

function resetTilt() {
  cancelAnimationFrame(tiltFrame);
  tiltFrame = 0;
  artwork.style.removeProperty("--rotate-x");
  artwork.style.removeProperty("--rotate-y");
}

artwork.addEventListener("pointermove", (event) => {
  if (!motion.matches || event.pointerType === "touch") return;
  cancelAnimationFrame(tiltFrame);
  const { clientX, clientY } = event;

  tiltFrame = requestAnimationFrame(() => {
    const bounds = artwork.getBoundingClientRect();
    const x = (clientX - bounds.left) / bounds.width - 0.5;
    const y = (clientY - bounds.top) / bounds.height - 0.5;
    artwork.style.setProperty("--rotate-x", `${-y * 9}deg`);
    artwork.style.setProperty("--rotate-y", `${x * 11}deg`);
  });
});
artwork.addEventListener("pointerleave", resetTilt);
motion.addEventListener("change", resetTilt);

const viewer = document.querySelector(".viewer");
const title = viewer.querySelector("h2");
const stage = viewer.querySelector(".viewer-stage");
const status = viewer.querySelector(".viewer-status");
const original = viewer.querySelector("[data-original]");
const previous = viewer.querySelector("[data-previous]");
const next = viewer.querySelector("[data-next]");
const close = viewer.querySelector("[data-close]");
let opener;
let group = [];
let current = 0;

function showDocument(index) {
  current = (index + group.length) % group.length;
  const link = group[current];
  const label = link.querySelector(".doc-title, .course-title").textContent.trim();
  title.textContent = label;
  original.href = link.href;
  previous.hidden = next.hidden = group.length < 2;

  const image = new Image();
  image.alt = label;
  image.hidden = true;
  stage.querySelector("img")?.remove();
  stage.append(image);
  status.textContent = viewer.dataset.loading;

  image.addEventListener("load", () => {
    if (!image.isConnected) return;
    image.hidden = false;
    status.textContent = "";
  }, { once: true });
  image.addEventListener("error", () => {
    if (!image.isConnected) return;
    status.textContent = viewer.dataset.error;
  }, { once: true });
  image.src = link.href;
}

if (typeof viewer.showModal === "function") {
  document.querySelector(".documents").addEventListener("click", (event) => {
    const link = event.target.closest(".doc-link");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    group = Array.from(link.closest(".document-grid").querySelectorAll(".doc-link"));
    showDocument(group.indexOf(link));
    viewer.showModal();
    close.focus();
  });

  close.addEventListener("click", () => viewer.close());
  previous.addEventListener("click", () => showDocument(current - 1));
  next.addEventListener("click", () => showDocument(current + 1));
  viewer.addEventListener("keydown", (event) => {
    if (group.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    showDocument(current + (event.key === "ArrowLeft" ? -1 : 1));
  });

  let pressedBackdrop = false;
  viewer.addEventListener("pointerdown", (event) => {
    pressedBackdrop = event.target === viewer;
  });
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer && pressedBackdrop) viewer.close();
    pressedBackdrop = false;
  });
  viewer.addEventListener("close", () => {
    stage.querySelector("img")?.remove();
    opener?.focus({ preventScroll: true });
    opener = undefined;
    pressedBackdrop = false;
  });
}
