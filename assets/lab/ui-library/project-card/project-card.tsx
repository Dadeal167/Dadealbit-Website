"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import styles from "./project-card.module.css";

/**
 * `people` are the members a subtask belongs to, one or two. `assigned` and `finished` are ready-to-show times ("2d ago",
 * "yesterday"): when they took it on and when it was ticked.
 */
export type ProjectTask = { id: string; label: string; done?: boolean; people?: string[]; assigned?: string; finished?: string };
export type ProjectMember = { name: string; avatar: string };
type Tone = "violet" | "amber" | "blue" | "green";
type Status = { id: string; label: string; tone: Tone };

// The stages of a deal. The last tick moves it to Won by itself.
const STATUSES: Status[] = [
  { id: "lead", label: "Lead", tone: "violet" },
  { id: "talks", label: "Negotiating", tone: "amber" },
  { id: "legal", label: "Legal", tone: "blue" },
  { id: "won", label: "Won", tone: "green" },
];
const WON = "won";

/** One colour per subtask, running round the ring: its segment, its tick and the wash under its row all wear it. */
export const SPECTRUM = ["#2f7bff", "#8b5cf6", "#ec4899", "#f97316", "#f5a50b"];

// The ring, measured from the reference: 32 across, the stroke's middle 12.5 from the centre, and each segment stopping
// 2.16px of arc short of its slice on both sides, so the round caps of two neighbours leave a hair of space between them.
const RING = 32, RADIUS = 12.5, SHORT = 2.16;
// How long the mouse rests on the card before it opens, and how long after it leaves before it closes (measured: about 90 and 220ms).
const OPEN_AFTER = 90, CLOSE_AFTER = 220;
// The ending: the stage turns to Won while the last tick is still landing, and the card folds itself shut a beat later.
const WIN_AFTER = 520, FOLD_AFTER = 1900;

// The sparks a tick throws: seven dots round the circle, uneven in size and reach so they do not read as a gear.
const SPARKS = [
  { turn: 8, far: 13.5, size: 1.15 }, { turn: 62, far: 11.5, size: .8 }, { turn: 113, far: 14, size: 1 }, { turn: 168, far: 12, size: .85 },
  { turn: 221, far: 13.5, size: 1.1 }, { turn: 274, far: 11.5, size: .8 }, { turn: 322, far: 13, size: .95 },
];

function arc(at: number, of: number) {
  const pad = SHORT / RADIUS, turn = (Math.PI * 2) / of;
  const from = at * turn + pad, to = (at + 1) * turn - pad;
  const point = (angle: number) => `${(RING / 2 + RADIUS * Math.sin(angle)).toFixed(2)} ${(RING / 2 - RADIUS * Math.cos(angle)).toFixed(2)}`;
  return `M ${point(from)} A ${RADIUS} ${RADIUS} 0 ${to - from > Math.PI ? 1 : 0} 1 ${point(to)}`;
}

function StatusIcon({ tone }: { tone: Tone }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {tone === "violet" && <circle cx="6" cy="6" r="4.25" strokeDasharray="1.7 1.64" />}
      {tone === "amber" && <><circle cx="6" cy="6" r="4.25" /><path d="M6 3.5a2.5 2.5 0 0 1 0 5Z" fill="currentColor" stroke="none" /></>}
      {tone === "blue" && <><path d="M1.2 6S3 2.9 6 2.9 10.8 6 10.8 6 9 9.1 6 9.1 1.2 6 1.2 6Z" /><circle cx="6" cy="6" r="1.3" fill="currentColor" stroke="none" /></>}
      {tone === "green" && <><circle cx="6" cy="6" r="4.25" /><path d="m4.2 6.1 1.3 1.3 2.4-2.6" /></>}
    </svg>
  );
}

/**
 * A line of words that changes with a moment of its own: the old line blurs away upward where it stood while the new one
 * rises into its place out of a blur. `id` names the line; the swap plays whenever it changes.
 */
function Swap({ id, children }: { id: string; children: ReactNode }) {
  const [line, setLine] = useState({ id, words: children, count: 0, leaving: [] as { key: number; words: ReactNode }[] });
  if (line.id !== id) setLine({ id, words: children, count: line.count + 1, leaving: [...line.leaving, { key: line.count, words: line.words }] });
  return (
    <>
      {line.leaving.map(old => (
        <span key={`out-${old.key}`} data-out="" aria-hidden="true" onAnimationEnd={() => setLine(now => ({ ...now, leaving: now.leaving.filter(other => other.key !== old.key) }))}>{old.words}</span>
      ))}
      {/* The line the card starts with is simply there; only a change plays the swap. */}
      <span key={`in-${line.count}`} data-still={line.count ? undefined : ""}>{children}</span>
    </>
  );
}

/**
 * A project that rests as a pill (a ring with one segment per subtask, its name, its stage) and grows into a card under the
 * mouse: the people appear under the name, the subtasks unfold below, and the last row tells who has what. It began as a
 * study of affectUI's Project Card by Flo Höller (the 520ms unfold, the hover delays and the ring's geometry are measured
 * from its live page, 2026-12-01). What is ours, at the user's direction the same day: a colour for every subtask; the pill
 * that the card grows out of (its stage a round tag while it is a pill); the moment of a tick (a ring of colour, sparks, a line through the words, the segment drawing itself); and an ending, where the last
 * tick melts the segments into one ring, turns the stage to Won and folds the card back into its pill. The sample is a sales
 * deal (the user's choice, 2026-12-01), so the stages are a deal's and a subtask can belong to two people.
 */
export function ProjectCard({ title, tasks: first, members, colors = SPECTRUM, defaultStatus = "talks", defaultOpen = false, dark = false }: {
  title: string;
  tasks: ProjectTask[];
  members: ProjectMember[];
  colors?: string[];
  defaultStatus?: string;
  defaultOpen?: boolean;
  dark?: boolean;
}) {
  const [tasks, setTasks] = useState(first);
  const [open, setOpen] = useState(defaultOpen);
  const [status, setStatus] = useState(defaultStatus);
  // The stage the deal was in before the last tick turned it to Won, so that an untick can give it back.
  const [before, setBefore] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  // The subtask under the mouse (its row or its ring segment), the person under the mouse, and the person kept with a press.
  const [hot, setHot] = useState<string | null>(null);
  const [peek, setPeek] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  // The subtask ticked last, while it is still ticked: its row, its tick and its ring segment play their "done" moment once.
  const [fresh, setFresh] = useState<string | null>(null);
  // Whether the count and the stage have changed since the card appeared: what it starts with is simply there, and only a
  // change pops in. Each is set in the same render that changes its key, so no element on the page ever starts animating.
  const [counted, setCounted] = useState(false);
  const [staged, setStaged] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const sizer = useRef<HTMLSpanElement>(null);
  const hover = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ending = useRef<ReturnType<typeof setTimeout>[]>([]);
  const finger = useRef(false);
  const bodyId = useId();

  useEffect(() => () => { clearTimeout(hover.current); ending.current.forEach(clearTimeout); }, []);

  // The pill is as wide as its words: the name and the stage are measured (their layout widths, so a scaled page changes
  // nothing) and handed to the stylesheet, which adds the ring and the spacing. The first frame uses the stylesheet's guess.
  useLayoutEffect(() => {
    const card = root.current;
    if (!card) return;
    let live = true;
    const fit = () => {
      const label = sizer.current?.querySelector<HTMLElement>(`[data-id="${status}"]`);
      if (name.current) card.style.setProperty("--pc-name", `${name.current.offsetWidth + 1}px`);
      if (label) card.style.setProperty("--pc-label", `${label.offsetWidth + 1}px`);
    };
    fit();
    document.fonts.ready.then(() => { if (live) fit(); });
    // Widths ease only from the second frame on, so the measured size is not animated in from the guess.
    const frame = requestAnimationFrame(() => card.setAttribute("data-ready", ""));
    return () => { live = false; cancelAnimationFrame(frame); };
  }, [status, title]);

  /** The mouse (or the focus) is on a subtask, or on none: its row's tick, its segment and its person light up. */
  const point = (task: ProjectTask | null) => setHot(task?.id ?? null);

  const later = (next: boolean, wait: number) => {
    clearTimeout(hover.current);
    hover.current = setTimeout(() => {
      setOpen(next);
      if (!next) setPicking(false);
    }, wait);
  };
  const enter = (event: PointerEvent) => { if (event.pointerType === "mouse") later(true, OPEN_AFTER); };
  const leave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    point(null); setPeek(null);
    later(false, CLOSE_AFTER);
  };
  const escape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    if (picking) setPicking(false); else setOpen(false);
  };

  const done = tasks.filter(task => task.done).length, left = tasks.length - done;
  const tick = (id: string) => {
    const task = tasks.find(other => other.id === id);
    if (!task) return;
    ending.current.forEach(clearTimeout);
    ending.current = [];
    setFresh(task.done ? null : id);
    setCounted(true);
    // A subtask ticked here was finished "just now"; unticked, it goes back to the day it was taken on.
    setTasks(all => all.map(other => (other.id === id ? { ...other, done: !other.done, finished: other.done ? undefined : "just now" } : other)));
    if (task.done) {
      // Unticked: if the last tick had turned the stage to Won, it goes back to what it was.
      if (before !== null) { setStatus(before); setBefore(null); setStaged(true); }
    } else if (left === 1) {
      // The last one: the stage turns to Won by itself, and the card folds back into its pill a beat later.
      const was = status;
      ending.current = [
        setTimeout(() => { if (was !== WON) { setBefore(was); setStatus(WON); setStaged(true); } setPicking(false); }, WIN_AFTER),
        setTimeout(() => { clearTimeout(hover.current); point(null); setPeek(null); setOpen(false); }, FOLD_AFTER),
      ];
    }
  };
  const choose = (id: string) => { if (id !== status) { setStatus(id); setStaged(true); } setBefore(null); setPicking(false); };

  const current = STATUSES.find(option => option.id === status) ?? STATUSES[0]!;
  const filter = peek ?? pinned;
  const face = (name: string) => members.find(member => member.name === name);
  const owns = (task: ProjectTask, name: string) => !!task.people?.includes(name);
  // "Nora", "Nora and Dan": the people of a subtask, each name in the stronger ink.
  const names = (people: string[]) => people.map((person, at) => <span key={person}>{at ? " and " : ""}<b>{person}</b></span>);
  const color = (at: number) => ({ "--pc-c": colors[at % colors.length] }) as CSSProperties;
  // The ring as one piece: every subtask's colour at the middle of its segment, running into the next.
  const whole = `conic-gradient(from ${180 / tasks.length}deg, ${[...tasks.map((_, at) => colors[at % colors.length]), colors[0]].join(", ")})`;

  // The line in the last row: about the subtask under the mouse, else about the person; with neither it is empty until
  // every subtask is ticked (the user had the "5 left" count removed, 2026-12-01: the ring already says it).
  const hotTask = tasks.find(task => task.id === hot);
  let caption: { key: string; text: ReactNode };
  if (hotTask?.people?.length) {
    const when = hotTask.done ? hotTask.finished : hotTask.assigned;
    caption = { key: `task-${hotTask.id}-${hotTask.done ? "done" : "open"}`, text: <>{names(hotTask.people)} {hotTask.done ? "closed this" : "took this on"}{when && ` ${when}`}</> };
  } else if (filter) {
    const theirs = tasks.filter(task => owns(task, filter));
    caption = { key: `person-${filter}`, text: <><b>{filter}</b> · {theirs.filter(task => task.done).length} of {theirs.length} closed</> };
  } else caption = { key: left ? "none" : "all", text: left ? null : `All ${tasks.length} closed` };

  return (
    <div ref={root} className={styles.root} data-open={open ? "" : undefined} data-dark={dark ? "" : undefined} onPointerEnter={enter} onPointerLeave={leave} onKeyDown={escape}>
      {/* Every stage's name, unseen, for measuring. */}
      <span ref={sizer} className={styles.sizer} aria-hidden="true">{STATUSES.map(option => <span key={option.id} data-id={option.id}>{option.label}</span>)}</span>
      <div className={styles.tray}>
        <div className={styles.panel}>
          <div className={styles.head}>
            {/* The whole head is one button. A mouse opens the card by resting on it; a finger or a key toggles it, and a click opens it if it has folded itself shut. */}
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={open}
              aria-controls={bodyId}
              aria-label={`${title}: ${done} of ${tasks.length} closed, ${current.label}`}
              onPointerDown={event => { finger.current = event.pointerType !== "mouse"; }}
              onClick={event => {
                if (event.detail !== 0 && !finger.current && open) return;
                clearTimeout(hover.current); setOpen(!open); setPicking(false);
              }}
            />
            <span className={styles.ring} data-all={left ? undefined : ""} data-cheer={fresh && !left ? "" : undefined}>
              {/* The whole ring takes one turn when the last subtask is ticked, and its segments melt into one. */}
              <span className={styles.spin}>
                <svg width={RING} height={RING} viewBox={`0 0 ${RING} ${RING}`} fill="none" aria-hidden="true">
                  {tasks.map((task, at) => (
                    <g
                      key={task.id}
                      className={styles.slice}
                      style={color(at)}
                      data-done={task.done ? "" : undefined}
                      data-hot={hot === task.id ? "" : undefined}
                      data-dim={filter && !owns(task, filter) ? "" : undefined}
                      data-fresh={fresh === task.id ? "" : undefined}
                      onPointerEnter={() => point(task)}
                      onPointerLeave={() => point(null)}
                      onClick={() => tick(task.id)}
                    >
                      <path className={styles.seg} d={arc(at, tasks.length)} />
                      <path className={styles.fill} d={arc(at, tasks.length)} pathLength={1} />
                    </g>
                  ))}
                </svg>
                <span className={styles.whole} style={{ background: whole }} />
              </span>
              {left ? <span key={done} className={styles.count} data-still={counted ? undefined : ""}>{done}</span> : (
                <svg key="all" className={styles.all} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3.3 7.4 5.9 9.9 10.7 4.5" pathLength={1} /></svg>
              )}
            </span>
            {/* The name, and under it, once the card is open, the people. */}
            <span className={styles.titles}>
              <span className={styles.name}><span ref={name}>{title}</span></span>
              <span className={styles.people}>
                {members.map(member => (
                  <button
                    key={member.name}
                    type="button"
                    className={styles.member}
                    aria-label={`Only ${member.name}'s subtasks`}
                    aria-pressed={pinned === member.name}
                    tabIndex={open ? 0 : -1}
                    data-member={member.name}
                    data-on={filter === member.name ? "" : undefined}
                    data-off={filter && filter !== member.name ? "" : undefined}
                    onPointerEnter={() => setPeek(member.name)}
                    onPointerLeave={() => setPeek(null)}
                    onFocus={() => setPeek(member.name)}
                    onBlur={() => setPeek(null)}
                    onClick={() => setPinned(pinned === member.name ? null : member.name)}
                  >
                    <span className={styles.face} style={{ backgroundImage: `url(${member.avatar})` }} />
                  </button>
                ))}
              </span>
            </span>
            {/* The end of the head: the stage the project is in. */}
            <button type="button" className={styles.status} data-tone={current.tone} aria-expanded={picking} tabIndex={open ? 0 : -1} onClick={() => setPicking(!picking)}>
              <span key={current.id} className={styles.glyph} data-still={staged ? undefined : ""}><StatusIcon tone={current.tone} /></span>
              <span className={styles.words}><Swap id={current.id}>{current.label}</Swap></span>
            </button>
          </div>

          <div className={`${styles.fold} ${styles.wide}`} inert={!open}>
            <div id={bodyId} className={styles.body}>
              <div className={`${styles.fold} ${styles.pick}`} data-open={picking ? "" : undefined} inert={!picking}>
                <div className={styles.clip}>
                  <div className={styles.options} role="radiogroup" aria-label="Stage">
                    {STATUSES.map(option => (
                      <button key={option.id} type="button" role="radio" aria-checked={option.id === status} className={styles.option} data-tone={option.tone} onClick={() => choose(option.id)}>
                        <StatusIcon tone={option.tone} />
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <ul className={styles.tasks}>
                {tasks.map((task, at) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={!!task.done}
                      className={styles.task}
                      style={color(at)}
                      data-hot={hot === task.id ? "" : undefined}
                      data-dim={filter && !owns(task, filter) ? "" : undefined}
                      data-fresh={fresh === task.id ? "" : undefined}
                      onPointerEnter={() => point(task)}
                      onPointerLeave={() => point(null)}
                      onFocus={() => point(task)}
                      onBlur={() => point(null)}
                      onClick={() => tick(task.id)}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle className={styles.circle} cx="8" cy="8" r="6.3" />
                        <circle className={styles.burst} cx="8" cy="8" r="7" />
                        {SPARKS.map((spark, i) => <circle key={i} className={styles.spark} cx="8" cy="8" r={spark.size} style={{ "--pc-turn": `${spark.turn}deg`, "--pc-far": `${-spark.far}px` } as CSSProperties} />)}
                        <circle className={styles.disc} cx="8" cy="8" r="7" />
                        <path className={styles.check} d="M5.15 8.25 7.05 10.1 10.8 6.1" />
                      </svg>
                      <span className={styles.label}><span className={styles.text}>{task.label}</span></span>
                      {/* The people it belongs to, shown at the end of the row while the mouse is on it. */}
                      <span className={styles.faces}>
                        {(task.people ?? []).map(person => face(person) && <span key={person} className={styles.face} style={{ backgroundImage: `url(${face(person)!.avatar})` }} />)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className={`${styles.fold} ${styles.wide}`} inert={!open}>
          <div>
            <div className={styles.foot}>
              <span className={`${styles.caption} ${styles.swap}`} aria-live="polite"><Swap id={caption.key}>{caption.text}</Swap></span>
              <button type="button" className={styles.action}>
                View deal
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 6h7M6.5 3l3 3-3 3" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
