"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import styles from "./glow-button.module.css";

// The badges' palettes (app/scenes/pro-card), each as four colors from the light's middle outward, and the color
// the words take on it. The full seven colors of each were tried on 2026-12-04 and these four were liked better.
const PALETTES = [
  { name: "Thermal", colors: ["#ffe052", "#ff9429", "#ff3342", "#ff47a8"], ink: "#2b1700" },
  { name: "Holo", colors: ["#f7f08f", "#86f5cf", "#8aa8ff", "#ff7fd1"], ink: "#1b1440" },
  { name: "Spectrum", colors: ["#ffd60a", "#34c759", "#00c7ff", "#9b3dff"], ink: "#101010" },
  { name: "Chrome", colors: ["#ffffff", "#b3cbff", "#5373f0", "#26357f"], ink: "#0d1640" },
  { name: "Aurora", colors: ["#effff4", "#69f0ae", "#00b8d4", "#8a5cff"], ink: "#062a2a" },
];

// The glow outside is not rings but a handful of soft patches of color around the pill, each with its own place,
// size and palette color (1 to 4), its own slow wander (how far, how fast, where in its cycle), and its own pull
// toward the pointer, so the whole glow shifts unevenly as the mouse moves. Places and sizes are in px from the middle.
// The whole glow's size: 1 was a cloud some 300px across, far too big for a 36px pill; this keeps it close around it.
const SIZE = .42;
const PATCHES = [
  { x: -74, y: -16, r: 86, c: 1, far: 20, speed: .9, phase: 0, pull: 30 },
  { x: 62, y: -28, r: 78, c: 2, far: 26, speed: 1.3, phase: 1.9, pull: 18 },
  { x: -28, y: 34, r: 104, c: 3, far: 16, speed: .7, phase: 3.4, pull: 40 },
  { x: 92, y: 20, r: 96, c: 4, far: 24, speed: 1.1, phase: 5.1, pull: 26 },
  { x: 4, y: -8, r: 66, c: 1, far: 12, speed: 1.6, phase: 2.6, pull: 46 },
  { x: -108, y: 14, r: 88, c: 4, far: 22, speed: .8, phase: 4.2, pull: 14 },
  { x: 26, y: 44, r: 74, c: 2, far: 28, speed: 1.2, phase: .8, pull: 34 },
  { x: -6, y: -44, r: 70, c: 3, far: 18, speed: 1.4, phase: 5.8, pull: 22 },
];
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * A pill button that glows (first tried at /scenes/glow-join, 2026-12-04). It takes a button's props; `palette` names
 * the colors it starts on (thermal, holo, spectrum, chrome, aurora). Pointed at, the light comes up slowly; it is brightest under the pointer, and the glow outside
 * leans toward the pointer and never holds still. Pressed, the glow swells out to about twice its size and settles
 * back, a tap you can see, and the colors move on to the next palette, faded to, not cut to. Everything is eased
 * here and handed to the styles as numbers, so nothing snaps.
 */
export function GlowButton({ palette, onClick, children, ...rest }: { palette?: string } & ComponentProps<"button">) {
  const [picked, setPicked] = useState(() => Math.max(0, PALETTES.findIndex(option => option.name.toLowerCase() === palette?.toLowerCase())));
  const widget = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const aura = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = widget.current, pill = button.current;
    if (!root || !pill) return;
    const patches = Array.from(aura.current?.children ?? []) as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, over = false, lit = 0, x = .5, y = .5, tx = .5, ty = .5, kick = 0, burst = 0;
    const tick = (now: number) => {
      frame = 0;
      lit += ((over ? 1 : 0) - lit) * (over ? .03 : .05);
      x += (tx - x) * .08; y += (ty - y) * .08;
      // A press kicks the glow out; the kick dies away and the glow follows it up, then back down.
      burst += (kick - burst) * .16; kick *= .93;
      root.style.setProperty("--burst", burst.toFixed(3));
      root.style.setProperty("--lit", lit.toFixed(3));
      root.style.setProperty("--x", `${(x * 100).toFixed(1)}%`);
      root.style.setProperty("--y", `${(y * 100).toFixed(1)}%`);
      // Each patch: its place, its wander, and its own share of the pointer's offset from the pill's middle.
      const T = still ? 0 : now * .001, px = (x - .5) * 2, py = (y - .5) * 2, out = 1 + burst * .75;
      patches.forEach((patch, i) => {
        const at = PATCHES[i];
        const dx = SIZE * out * (at.x + Math.sin(T * .6 * at.speed + at.phase) * at.far + Math.sin(T * .23 * at.speed + at.phase * 2.1) * at.far * .6 + px * at.pull);
        const dy = SIZE * out * (at.y * .8 + Math.cos(T * .5 * at.speed + at.phase * 1.3) * at.far * .7 + py * at.pull * .6);
        const size = (1 + .14 * Math.sin(T * .8 * at.speed + at.phase * 3)) * (1 + burst * 1.1);
        patch.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${size.toFixed(3)})`;
      });
      if (over || lit > .004 || burst > .004) frame = requestAnimationFrame(tick);
      else { root.style.setProperty("--lit", "0"); root.style.setProperty("--burst", "0"); }
    };
    // Where the pointer is, measured against the pill (0 to 1 across it), and held to a little way past its edges.
    const place = (event: PointerEvent) => {
      const box = pill.getBoundingClientRect();
      tx = clamp((event.clientX - box.left) / box.width, -.25, 1.25); ty = clamp((event.clientY - box.top) / box.height, -.3, 1.3);
    };
    const enter = (event: PointerEvent) => { over = true; place(event); if (!frame) frame = requestAnimationFrame(tick); };
    const leave = () => { over = false; tx = .5; ty = .5; };
    const press = () => { kick = 1; if (!frame) frame = requestAnimationFrame(tick); };
    pill.addEventListener("pointerdown", press);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointermove", place);
    root.addEventListener("pointerleave", leave);
    return () => { root.removeEventListener("pointerenter", enter); root.removeEventListener("pointermove", place); root.removeEventListener("pointerleave", leave); pill.removeEventListener("pointerdown", press); cancelAnimationFrame(frame); };
  }, []);
  const colors = PALETTES[picked];
  const vars = { "--gj-1": colors.colors[0], "--gj-2": colors.colors[1], "--gj-3": colors.colors[2], "--gj-4": colors.colors[3], "--gj-ink": colors.ink } as CSSProperties;
  return (
    <span ref={widget} className={styles.widget} style={vars}>
      <span className={styles.wrap}>
        <span ref={aura} className={styles.aura} aria-hidden="true">
          {PATCHES.map((patch, i) => <i key={i} data-pale={patch.c === 1 ? "" : undefined} style={{ width: patch.r * 2 * SIZE, height: patch.r * 2 * SIZE, margin: -patch.r * SIZE, "--c": `var(--gj-${patch.c})` } as CSSProperties} />)}
        </span>
        <button type="button" {...rest} ref={button} className={styles.button} onClick={event => { setPicked(now => (now + 1) % PALETTES.length); onClick?.(event); }}>
          <span className={styles.fill} aria-hidden="true" />
          <span className={styles.label}>{children}</span>
        </button>
      </span>
    </span>
  );
}
