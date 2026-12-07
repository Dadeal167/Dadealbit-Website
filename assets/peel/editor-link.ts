import { Sheet } from "./ui-library/peel/sheet";
import styles from "./ui-library/peel/peel.module.css";
import "./editor-link.css";

const root = document.documentElement;
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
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
  let unmount: (() => void) | undefined;

  function syncSiteMotion() {
    // The OS setting still uses the original component's reduced-motion CSS.
    const paused = root.classList.contains("motion-paused") && !motionPreference.matches;
    if (paused) {
      unmount?.();
      unmount = undefined;
      canvas.hidden = true;
    } else if (!unmount) {
      canvas.hidden = false;
      unmount = sheet.mount(canvas);
    }
  }

  void layoutReady.then(() => {
    syncSiteMotion();
    new MutationObserver(syncSiteMotion).observe(root, { attributeFilter: ["class"] });
    motionPreference.addEventListener("change", syncSiteMotion);
  });
}
