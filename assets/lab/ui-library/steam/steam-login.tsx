"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./steam-login.module.css";

type Point = { x: number; y: number };

/** Steam is kept on a grid of 2px cells (1 is fogged, 0 is clear). */
const CELL = 2;
/** The wipe: a fingertip's radius. */
const WIPE = 14;
/** How the steam comes back: how long the glass stays clear first (ms), and steam regained per ms at an average spot (blotchy: some spots fog up about twice as fast as others). */
const RETURN = { fast: { hold: 300, back: 1 / 1000 }, slow: { hold: 1200, back: 1 / 2600 } };
/** How far the vapour drifts each way, in px. */
const SWAY = 46;
/** The glass drawn on a light page and on a dark one: wiped, steamed up, the milk over the steam, the wisps, the text. */
const TONES = {
  light: { clear: "#e1e1e2", steam: "#e7e7e8", milk: "rgb(255 255 255 / .42)", wisps: [.85, .55], blur: .42, ink: "#26262b" },
  dark: { clear: "#1d1d21", steam: "#2d2d32", milk: "rgb(255 255 255 / .07)", wisps: [.3, .2], blur: .5, ink: "#ededf0" },
};

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const ease = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), u = ease(x - xi), v = ease(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x: number, y: number) => .6 * noise(x, y) + .3 * noise(x * 2.1, y * 2.1) + .1 * noise(x * 4.3, y * 4.3);
const step = (a: number, b: number, v: number) => ease(Math.min(1, Math.max(0, (v - a) / (b - a))));

const PHASES = ["idle", "busy", "done"] as const;
type Phase = (typeof PHASES)[number];

/**
 * Log in: a soft press that springs back, then the label changes without a jump: "Log in" lifts away, a spinner turns,
 * "Logged in" rises in with its tick drawn. It goes back to "Log in" after a moment so it can be pressed again.
 */
function LogIn({ hold = 3300, onReset }: { hold?: number; onReset?: () => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const press = () => {
    if (phase !== "idle") return;
    setPhase("busy");
    timers.current = [window.setTimeout(() => setPhase("done"), 950), window.setTimeout(() => { setPhase("idle"); onReset?.(); }, hold)];
  };
  const now = PHASES.indexOf(phase);
  const at = (p: Phase) => { const i = PHASES.indexOf(p); return i < now ? "past" : i === now ? "now" : "next"; };
  return (
    <button type="button" className={styles.login} onClick={press} aria-live="polite" data-phase={phase}>
      <span className={styles.labels}>
        <span data-at={phase === "idle" ? "now" : "past"}>Log in</span>
        <span data-at={at("busy")} aria-hidden={phase !== "busy"}>
          <svg className={styles.spinner} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-label="Logging in">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="2.5" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>
        <span data-at={phase === "idle" ? "next" : at("done")} aria-hidden={phase !== "done"}>
          <svg className={styles.tick} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
          </svg>
          Logged in
        </span>
      </span>
    </button>
  );
}

/**
 * The form. `film` is the take for a video: "Log in" turns back sooner, and as it does the form empties, the username
 * fading out, so the last frame is the empty form the video opened on.
 */
export type SteamLoginProps = {
  /** Seconds the drifting vapour takes to come round; a video sets its own length so it loops. */
  period?: number;
  /** How quickly the steam comes back after a wipe. */
  steam?: keyof typeof RETURN;
  /** Whether the username field is there, above the password. */
  username?: boolean;
  dark?: boolean;
  /** Starting values, and a wipe already made (points in px across the glass) that stays: for a still picture. */
  name?: string;
  password?: string;
  wiped?: [number, number][];
  /** After "Logged in", how long before it is Log in again; `reset` empties the form then (for the video). */
  hold?: number;
  reset?: boolean;
};

/**
 * A login form whose password field is behind steamed-up glass: the password sits blurred under drifting steam, moving
 * the pointer over the field wipes it clear like a finger on a bathroom mirror, and the steam creeps back. The username
 * above has no steam.
 */
export function SteamLogin({ period = 10, steam = "fast", username = true, dark = false, name, password, wiped: made, hold = 3300, reset = false }: SteamLoginProps) {
  const id = useId();
  const glass = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const user = useRef<HTMLInputElement>(null);
  const empty = () => {
    const named = user.current, secret = input.current!;
    if (named) { named.style.transition = "color .35s ease"; named.style.color = "transparent"; }
    window.setTimeout(() => { if (named) { named.value = ""; named.style.color = ""; } secret.value = ""; }, 380);
  };
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = glass.current!, field = input.current!, cv = canvas.current!;
    const tone = TONES[dark ? "dark" : "light"], { hold: HOLD, back: BACK } = RETURN[steam];
    const W = box.offsetWidth, H = box.offsetHeight, DPR = Math.max(2, Math.min(5, devicePixelRatio));
    cv.width = W * DPR; cv.height = H * DPR;
    const ctx = cv.getContext("2d")!;
    ctx.scale(DPR, DPR);

    const gw = Math.ceil(W / CELL), gh = Math.ceil(H / CELL);
    const fog = new Float32Array(gw * gh).fill(1);
    const pace = new Float32Array(gw * gh);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) pace[y * gw + x] = .35 + 1.3 * fbm(x * .07, y * .11);

    const layer = () => {
      const c = document.createElement("canvas");
      c.width = W * DPR; c.height = H * DPR;
      const x = c.getContext("2d")!;
      x.scale(DPR, DPR);
      return [c, x] as const;
    };
    const [fogged, fx] = layer(), [clear, cx] = layer(), [held, hx] = layer();
    const mask = document.createElement("canvas");
    mask.width = gw; mask.height = gh;
    const mx = mask.getContext("2d")!;
    const img = mx.createImageData(gw, gh);

    // Steam is not even: soft clouds of it, thicker in some places than others.
    // The vapour: soft white wisps, stretched sideways, on a sheet a little larger than the glass so it can drift.
    // Drawn once at a third of the size and scaled up, which keeps it soft.
    const VW = W + 2 * SWAY, VH = H + 24;
    const vapour = document.createElement("canvas");
    vapour.width = Math.ceil(VW / 3); vapour.height = Math.ceil(VH / 3);
    {
      const vx = vapour.getContext("2d")!, data = vx.createImageData(vapour.width, vapour.height), seed = Math.random() * 100;
      for (let y = 0; y < vapour.height; y++) for (let x = 0; x < vapour.width; x++) {
        const n = fbm(x * .085 + seed, y * .2 + seed), i = (y * vapour.width + x) * 4;
        data.data[i] = data.data[i + 1] = data.data[i + 2] = 255;
        data.data[i + 3] = 255 * .62 * step(.32, .78, n);
      }
      vx.putImageData(data, 0, 0);
    }
    const [steamed, sx] = layer();
    const born = performance.now();

    const style = getComputedStyle(field);
    const left = parseFloat(style.paddingLeft);
    /** The text, and the caret at `caret` (a character index, or -1 while it blinks off), as the input lays them out. */
    const write = (x: CanvasRenderingContext2D, text: string, caret: number) => {
      x.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      x.letterSpacing = style.letterSpacing;
      x.textBaseline = "middle";
      x.fillStyle = tone.ink;
      x.fillText(text, left - field.scrollLeft, H / 2 + 1);
      if (caret >= 0) x.fillRect(left - field.scrollLeft + x.measureText(text.slice(0, caret)).width - .75, H / 2 - 11, 1.5, 22);
    };

    // The caret is drawn too, so it sits under the steam like the text: it blinks, and restarts its blink on each change.
    let typed = "", blinkFrom = 0;
    const caretAt = (now: number) => {
      const at = field.selectionStart ?? 0, key = `${field.value}|${at}|${field.selectionEnd}`;
      if (key !== typed) { typed = key; blinkFrom = now; }
      const shown = document.activeElement === field && field.selectionStart === field.selectionEnd && (now - blinkFrom) % 1060 < 530;
      return shown ? at : -1;
    };

    // Two pictures of the field, wiped and steamed up; the steam decides, spot by spot, which one shows.
    let drawn = "";
    const paint = (now: number) => {
      const text = field.value, caret = caretAt(now), key = `${text}|${field.scrollLeft}|${caret}`;
      if (key === drawn) return;
      drawn = key;
      cx.clearRect(0, 0, W, H);
      cx.fillStyle = tone.clear; cx.fillRect(0, 0, W, H);
      write(cx, text, caret);
      fx.clearRect(0, 0, W, H);
      fx.fillStyle = tone.steam; fx.fillRect(0, 0, W, H);
      fx.filter = "blur(6px)"; fx.globalAlpha = tone.blur;
      write(fx, text, caret);
      fx.filter = "none"; fx.globalAlpha = 1;
      fx.fillStyle = tone.milk; fx.fillRect(0, 0, W, H);
    };

    /** One step of the finger: clears a soft round spot, fully in the middle, feathered at the rim. One pass is enough. */
    const rub = (p: Point, radius: number) => {
      const x0 = Math.max(0, Math.floor((p.x - radius) / CELL)), x1 = Math.min(gw - 1, Math.ceil((p.x + radius) / CELL));
      const y0 = Math.max(0, Math.floor((p.y - radius) / CELL)), y1 = Math.min(gh - 1, Math.ceil((p.y + radius) / CELL));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const d = Math.hypot((x + .5) * CELL - p.x, (y + .5) * CELL - p.y);
        if (d >= radius) continue;
        const i = y * gw + x;
        fog[i] = Math.min(fog[i], step(radius * .45, radius, d));
      }
    };

    let last: Point | null = null, wiped = -Infinity;
    // A wipe made beforehand stays: the steam does not come back over it.
    if (made?.length) {
      for (let k = 1; k < made.length; k++) {
        const [ax, ay] = made[k - 1], [bx, by] = made[k], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
        for (let s = 1; s <= n; s++) rub({ x: ax + (bx - ax) * s / n, y: ay + (by - ay) * s / n }, WIPE);
      }
      wiped = Infinity;
    }
    const move = (event: PointerEvent) => {
      const r = box.getBoundingClientRect(), k = W / r.width;
      const p = { x: (event.clientX - r.left) * k, y: (event.clientY - r.top) * k };
      const from = last ?? p, len = Math.hypot(p.x - from.x, p.y - from.y);
      last = p; wiped = performance.now();
      const n = Math.max(1, Math.ceil(len / 2));
      for (let s = 1; s <= n; s++) rub({ x: from.x + (p.x - from.x) * s / n, y: from.y + (p.y - from.y) * s / n }, WIPE);
    };
    const leave = () => { last = null; };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);

    let frame = 0, prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - prev);
      prev = now;
      paint(now);
      if (now - wiped > HOLD) for (let i = 0; i < fog.length; i++) fog[i] = Math.min(1, fog[i] + pace[i] * BACK * dt);

      for (let i = 0; i < fog.length; i++) img.data[i * 4 + 3] = (1 - fog[i]) * 255;
      mx.putImageData(img, 0, 0);
      // The steam, with its vapour drifting: two passes of the same wisps sliding past each other, slowly, back and forth.
      // Every motion has a whole number of turns in `period`, so a video that long loops without a jump.
      const turn = ((now - born) / (period * 1000)) * Math.PI * 2;
      sx.clearRect(0, 0, W, H);
      sx.drawImage(fogged, 0, 0, W, H);
      sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = "high";
      sx.globalAlpha = tone.wisps[0];
      sx.drawImage(vapour, -SWAY + SWAY * Math.sin(turn), -12 + 5 * Math.sin(2 * turn + 1), VW, VH);
      sx.globalAlpha = tone.wisps[1];
      sx.drawImage(vapour, -SWAY - SWAY * Math.sin(turn + 1.9), -12 - 6 * Math.sin(turn + .7), VW, VH);
      sx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(steamed, 0, 0, W, H);
      hx.globalCompositeOperation = "copy";
      hx.imageSmoothingEnabled = true; hx.imageSmoothingQuality = "high";
      hx.drawImage(mask, 0, 0, W, H);
      hx.globalCompositeOperation = "source-in";
      hx.drawImage(clear, 0, 0, W, H);
      ctx.drawImage(held, 0, 0, W, H);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, [period, steam, dark, made]);

  return (
    <div className={styles.form} data-dark={dark || undefined}>
      {username && (
        <div className={styles.group}>
          <label className={styles.label} htmlFor={`${id}-username`}>Username</label>
          <input ref={user} id={`${id}-username`} className={styles.plain} type="text" name="username" autoComplete="off" spellCheck={false} defaultValue={name} />
        </div>
      )}
      <div className={styles.group}>
        <label className={styles.label} htmlFor={`${id}-password`}>Password</label>
        <div ref={glass} className={styles.glass}>
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
          <input ref={input} id={`${id}-password`} className={styles.input} type="text" name="password" autoComplete="off" spellCheck={false} defaultValue={password} />
        </div>
      </div>
      <LogIn hold={hold} onReset={reset ? empty : undefined} />
    </div>
  );
}
