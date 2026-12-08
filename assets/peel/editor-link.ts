import { Sheet } from "./ui-library/peel/sheet";
import styles from "./ui-library/peel/peel.module.css";
import "./editor-link.css";

const layoutReady = document.fonts?.ready ?? Promise.resolve();

// The UI Library film attaches to any element. These actions use native links for navigation.
for (const room of document.querySelectorAll<HTMLElement>("[data-peel-room]")) {
  const link = room.querySelector<HTMLAnchorElement>("[data-editor-peel]");
  if (!link) continue;

  link.classList.add(styles.button);
  link.setAttribute("data-peel-ready", "");
  const release = () => { delete link.dataset.pressed; };
  link.addEventListener("pointerdown", (event) => {
    if (event.button === 0 && !event.defaultPrevented) link.dataset.pressed = "";
  });
  for (const name of ["pointerup", "pointerleave", "pointercancel"]) link.addEventListener(name, release);
  link.addEventListener("keydown", (event) => {
    if ((event.key !== "Enter" && event.key !== " ") || event.repeat) return;
    link.dataset.pressed = "";
    setTimeout(release, 120);
  });

  if (!("ResizeObserver" in window)) continue;
  const canvas = document.createElement("canvas");
  canvas.className = styles.room;
  canvas.setAttribute("aria-hidden", "true");
  room.append(canvas);
  const sheet = new Sheet();
  sheet.add(link);
  void layoutReady.then(() => sheet.mount(canvas));
}
