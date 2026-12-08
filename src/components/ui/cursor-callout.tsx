"use client"

/**
 * Cursor Callout – show a product the way a launch film does: the screen stays still, a cursor uses it, and
 * the detail that matters lifts out of the page so it can be read.
 *
 * The screenshot (an image URL, or a drawn product screen when none is given) never moves. A drawn arrow cursor
 * glides between keyframes on an eased, slightly bowed path, rests for 6 frames and presses (a 4-frame dip and a
 * small ring at the tip). A callout copies a rectangle of the same image, scales it from its own place to about
 * 2× as a card with a soft shadow, dims the rest of the page to 55% and writes a short caption above it; at its
 * end it drops back to where it came from. All positions are in image pixels, so keyframes can be read straight
 * off the capture.
 *
 * ## One clock, two homes
 *
 * Everything on screen is a pure function of one number, `time` in seconds.
 *
 * - **Browser (live):** leave `time` out. The piece runs its own clock (one requestAnimationFrame loop that stops
 *   when paused, off screen or in a hidden tab) and shows a transport: play / pause, a scrubber and the time.
 * - **Remotion (frame-accurate):** pass `time={frame / fps}`. There is no internal timer and no transport, so the
 *   same `time` always renders the same frame. Use `<Img>`-safe URLs (`staticFile("img/app.png")`) for `src`.
 *
 * ```tsx
 * <CursorCallout
 *   src="/captures/runs@2x.png" imageWidth={2880} imageHeight={1800}
 *   cursor={[{ at: 0, x: 2200, y: 1400 }, { at: 0.9, x: 1200, y: 524, click: true }]}
 *   callouts={[{ from: 1.4, to: 3.4, rect: [2120, 600, 680, 300], caption: "Every answer shows its source" }]}
 * />
 * // Remotion: <CursorCallout time={frame / fps} … />
 * ```
 *
 * Reduced motion does not autoplay and shows the first callout lifted, a still that still says the point.
 */

import * as React from "react"
import { Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

/** A cursor keyframe: the cursor arrives at (x, y) image pixels at `at` seconds; with `click` it presses 0.1 s later. */
export type CursorKey = { at: number; x: number; y: number; click?: boolean }

/** A rectangle in image pixels: [x, y, width, height]. */
export type CalloutRect = [number, number, number, number]

export type CalloutKey = {
  /** Lift starts (seconds). */
  from: number
  /** Drop back starts (seconds). */
  to: number
  rect: CalloutRect
  /** One short line above the lifted card. */
  caption: string
  /** Target scale. Default 2 (kept inside the frame). */
  scale?: number
}

export type CursorCalloutProps = {
  /** Screenshot URL. Leave out for the built-in drawn product screen. */
  src?: string
  /** Pixel size of the image; keyframes and rects use these pixels. Default 1440 × 900 (the drawn screen). */
  imageWidth?: number
  imageHeight?: number
  /** Describes the screenshot for screen readers. */
  alt?: string
  cursor?: CursorKey[]
  callouts?: CalloutKey[]
  /** Text in the window bar, or `false` for no bar. */
  chrome?: string | false
  /** Page brightness while a callout is up, 0–1. Default 0.55. */
  dim?: number

  /** Controlled time in seconds. When set there is no internal clock (use `frame / fps` in Remotion). */
  time?: number
  /** Length of the live loop in seconds. Default: last keyframe or callout + 1.2 s. */
  duration?: number
  autoPlay?: boolean
  loop?: boolean
  controls?: boolean
  className?: string
}

export const DEFAULT_CURSOR_CALLOUT = {
  imageWidth: 1440,
  imageHeight: 900,
  alt: "Harbor & Finch, the Runs page: a table of agent runs and the selected run's details",
  chrome: "harbor-finch.app/runs",
  cursor: [
    { at: 0, x: 1160, y: 720 },
    { at: 0.9, x: 470, y: 331, click: true },
    { at: 4.3, x: 1300, y: 820, click: true },
    { at: 7.9, x: 690, y: 34, click: true },
  ] as CursorKey[],
  callouts: [
    { from: 1.45, to: 3.6, rect: [1068, 276, 328, 168], caption: "Every answer shows its source", scale: 2 },
    { from: 4.85, to: 7.0, rect: [1068, 612, 328, 80], caption: "Cost and time for each run", scale: 2.2 },
  ] as CalloutKey[],
  dim: 0.55,
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.ccl {
  --ccl-ink: #000;
  --ccl-surface: #fff;
  --ccl-ground: #f6f6f7;
  --ccl-accent: var(--pane-accent, #0060e2);
  --ccl-t1: color-mix(in oklab, var(--ccl-ink) 88%, transparent);
  --ccl-t2: color-mix(in oklab, var(--ccl-ink) 61%, transparent);
  --ccl-t3: color-mix(in oklab, var(--ccl-ink) 45%, transparent);
  --ccl-t4: color-mix(in oklab, var(--ccl-ink) 27%, transparent);
  --ccl-fill: color-mix(in oklab, var(--ccl-ink) 5%, transparent);
  --ccl-line: color-mix(in oklab, var(--ccl-ink) 8%, transparent);
  --ccl-shadow: 0 0 0 .5px rgb(0 0 0 / .08), 0 1px 2px rgb(0 0 0 / .06), 0 16px 40px -18px rgb(0 0 0 / .22);
  --ccl-lift: 0 0 0 .5px rgb(0 0 0 / .08), 0 2px 6px rgb(0 0 0 / .06), 0 30px 70px -24px rgb(11 11 13 / .42);
  --ccl-ease: cubic-bezier(.22, 1, .36, 1);
  --ccl-radius: 14px;
  --ccl-card-radius: 12px;
  --ccl-display: var(--ccl-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif));
  container-type: inline-size;
  font: 13px/20px var(--ccl-display);
  color: var(--ccl-t1); -webkit-font-smoothing: antialiased; text-align: left;
  display: flex; flex-direction: column; gap: 14px; min-width: 0;
}
:is(.dark, [data-theme="dark"]) .ccl {
  --ccl-ink: #fff; --ccl-surface: #1c1c1e; --ccl-ground: #141416; --ccl-accent: var(--pane-accent, #4d8dff);
  --ccl-line: color-mix(in oklab, var(--ccl-ink) 11%, transparent);
  --ccl-fill: color-mix(in oklab, var(--ccl-ink) 7%, transparent);
  --ccl-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px rgb(0 0 0 / .4), 0 16px 40px -18px rgb(0 0 0 / .7);
  --ccl-lift: 0 0 0 .5px rgb(255 255 255 / .14), 0 2px 6px rgb(0 0 0 / .3), 0 30px 70px -24px rgb(0 0 0 / .85);
}
html[data-style="mono"] .ccl {
  --ccl-ink: #000; --ccl-accent: #000; --ccl-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  --ccl-radius: 6px; --ccl-card-radius: 4px; --ccl-ease: cubic-bezier(.2, .9, .1, 1);
  --ccl-shadow: 0 0 0 1px rgb(0 0 0 / .16); --ccl-lift: 0 0 0 1px rgb(0 0 0 / .5), 6px 6px 0 rgb(0 0 0 / .08);
}
html[data-style="mono"].dark .ccl { --ccl-ink: #fff; --ccl-accent: #fff; --ccl-surface: #0a0a0a; --ccl-ground: #0a0a0a;
  --ccl-shadow: 0 0 0 1px rgb(255 255 255 / .18); --ccl-lift: 0 0 0 1px rgb(255 255 255 / .6), 6px 6px 0 rgb(255 255 255 / .06) }
html[data-style="glass"] .ccl {
  --ccl-ink: var(--pane-ink); --ccl-accent: var(--pane-accent); --ccl-ease: var(--pane-ease); --ccl-font: var(--pane-font);
  --ccl-t1: var(--pane-t1); --ccl-t2: var(--pane-t2); --ccl-t3: var(--pane-t3); --ccl-t4: var(--pane-t4);
  --ccl-line: color-mix(in oklab, var(--pane-ink) 12%, transparent); --ccl-radius: 22px; --ccl-card-radius: 16px;
}
html[data-style="glass"] .ccl-window { background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .ccl-window { -webkit-backdrop-filter: blur(22px) saturate(2); backdrop-filter: blur(22px) saturate(2) }
  html[data-style="glass"].dark .ccl-window { -webkit-backdrop-filter: blur(22px) saturate(1.8); backdrop-filter: blur(22px) saturate(1.8) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .ccl-window { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.ccl *, .ccl *::before, .ccl *::after { box-sizing: border-box }
:where(.ccl) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; -webkit-tap-highlight-color: transparent }
:where(.ccl) figure { margin: 0 }
.ccl-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }

.ccl-window { background: var(--ccl-surface); border-radius: var(--ccl-radius); box-shadow: var(--ccl-shadow); overflow: hidden; position: relative }
.ccl-chrome { height: clamp(26px, 3.4cqw, 38px); display: flex; align-items: center; gap: 6px; padding: 0 14px; position: relative;
  box-shadow: inset 0 -1px 0 var(--ccl-line) }
.ccl-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--ccl-fill); box-shadow: inset 0 0 0 .5px var(--ccl-line) }
.ccl-url { position: absolute; inset: 0; display: grid; place-items: center; font-size: clamp(11px, 1.2cqw, 12.5px); color: var(--ccl-t3); pointer-events: none }
.ccl-stage { position: relative; width: 100%; container-type: inline-size; overflow: hidden; background: var(--ccl-surface) }
.ccl-page { position: absolute; inset: 0 }
.ccl-page > :is(img, svg), .ccl-card > :is(img, svg) { position: absolute; display: block; max-width: none; user-select: none; -webkit-user-drag: none }
.ccl-page > :is(img, svg) { inset: 0; width: 100%; height: 100% }

.ccl-card { position: absolute; overflow: hidden; background: var(--ccl-surface) }
/* The caption sits on a cut-out of the page surface, so the dimmed page never reads through it */
.ccl-caption { position: absolute; margin: 0; font-family: var(--ccl-display); font-weight: 600; letter-spacing: -.02em;
  font-size: clamp(13px, 2.5cqw, 34px); line-height: 1.15; color: var(--ccl-t1); white-space: nowrap;
  padding: .14em .32em .18em; margin-inline: -.32em; border-radius: .3em; background: var(--ccl-surface) }
html[data-style="mono"] .ccl-caption { font-weight: 500; letter-spacing: -.04em }

.ccl-cursor { position: absolute; width: 0; height: 0; pointer-events: none }
.ccl-cursor svg { position: absolute; left: -2px; top: -2px; width: clamp(15px, 1.95cqw, 28px); height: auto; overflow: visible;
  transform-origin: 2px 2px; filter: drop-shadow(0 2px 3px rgb(23 23 26 / .28)) }
.ccl-arrow { fill: #17171a; stroke: #fff }
.ccl-ring { position: absolute; border-radius: 50%; border: 2px solid var(--ccl-accent) }

/* Drawn product screen (used when no src is given) */
.ccl-mock { font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif }
.ccl-mock .m-bg { fill: var(--ccl-surface) }
.ccl-mock .m-side { fill: var(--ccl-ground) }
.ccl-mock .m-line { fill: var(--ccl-line) }
.ccl-mock .m-fill { fill: var(--ccl-fill) }
.ccl-mock .m-t1 { fill: var(--ccl-t1) }
.ccl-mock .m-t2 { fill: var(--ccl-t2) }
.ccl-mock .m-t3 { fill: var(--ccl-t3) }
.ccl-mock .m-t4 { fill: var(--ccl-t4) }
.ccl-mock .m-ink { fill: var(--ccl-ink) }
.ccl-mock .m-surface { fill: var(--ccl-surface) }
.ccl-mock .m-accent { fill: var(--ccl-accent) }
.ccl-mock .m-stroke { fill: none; stroke: var(--ccl-line); stroke-width: 1 }

/* Transport (live mode only) */
.ccl-bar { display: flex; align-items: center; gap: 10px; min-width: 0 }
.ccl-play { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--ccl-t2); flex: none;
  transition: background-color .16s var(--ccl-ease), color .16s var(--ccl-ease) }
.ccl-play:hover { background: var(--ccl-fill); color: var(--ccl-t1) }
.ccl-play:focus-visible, .ccl-range:focus-visible { outline: 2px solid var(--ccl-accent); outline-offset: 2px }
.ccl-play svg { width: 14px; height: 14px }
.ccl-range { flex: 1; min-width: 0; height: 20px; margin: 0; background: transparent; appearance: none; -webkit-appearance: none; cursor: pointer; border-radius: 4px }
.ccl-range::-webkit-slider-runnable-track { height: 2px; border-radius: 2px;
  background: linear-gradient(to right, var(--ccl-t2) var(--ccl-p), var(--ccl-line) var(--ccl-p)) }
.ccl-range::-moz-range-track { height: 2px; border-radius: 2px; background: var(--ccl-line) }
.ccl-range::-moz-range-progress { height: 2px; background: var(--ccl-t2) }
.ccl-range::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; margin-top: -5px; border-radius: 50%;
  background: #fff; box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2) }
.ccl-range::-moz-range-thumb { width: 12px; height: 12px; border: 0; border-radius: 50%; background: #fff; box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2) }
.ccl-clock { font: 12px/16px "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; color: var(--ccl-t3); font-variant-numeric: tabular-nums; flex: none }
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .ccl { --ccl-ink: #000; --ccl-surface: #fff; --ccl-accent: #111; --ccl-shadow: 0 0 0 1px rgb(0 0 0 / .14); --ccl-ease: cubic-bezier(.2, .9, .1, 1); --ccl-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .ccl { --ccl-ink: #fff; --ccl-surface: #0a0a0a; --ccl-accent: #f2f2f2; --ccl-shadow: 0 0 0 1px rgb(255 255 255 / .16); --ccl-ease: cubic-bezier(.2, .9, .1, 1); --ccl-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .ccl { --ccl-ink: var(--pane-ink); --ccl-surface: var(--pane-solid); --ccl-accent: var(--pane-accent); --ccl-shadow: var(--pane-shadow); --ccl-ease: var(--pane-ease); --ccl-font: var(--pane-font) }
html[data-style="glass"] .ccl { --ccl-t1: var(--pane-t1); --ccl-t2: var(--pane-t2); --ccl-t3: var(--pane-t3); --ccl-t4: var(--pane-t4) }
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                Motion maths                                */
/* -------------------------------------------------------------------------- */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** cubic-bezier(.22, 1, .36, 1) as a function of progress. */
function ease(p: number) {
  const x = clamp01(p)
  if (x === 0 || x === 1) return x
  const cx = 0.66, bx = 3 * (0.36 - 0.22) - cx, ax = 1 - cx - bx
  const cy = 3, by = -3, ay = 1 - cy - by
  let t = x
  for (let i = 0; i < 6; i++) {
    const f = ((ax * t + bx) * t + cx) * t - x
    const d = (3 * ax * t + 2 * bx) * t + cx
    if (Math.abs(d) < 1e-6) break
    t = clamp01(t - f / d)
  }
  return ((ay * t + by) * t + cy) * t
}

/** A critically damped slam: fast, no float; ~99% at `dur` seconds. */
function slam(t: number, dur: number) {
  if (t <= 0) return 0
  const w = 6.6 / dur
  return Math.min(1, 1 - (1 + w * t) * Math.exp(-w * t))
}

const PAUSE = 0.1 // 6 frames between arriving and pressing
const PRESS = 4 / 60
const RIPPLE = 14 / 60
const DROP = 10 / 60

/** Cursor position (image px) and press state at time t. */
export function cursorAt(keys: CursorKey[], t: number) {
  if (!keys.length) return null
  let x = keys[0].x
  let y = keys[0].y
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]
    const b = keys[i]
    const glide = Math.max(0.12, Math.min(0.45, b.at - a.at - PAUSE))
    const s = b.at - glide
    if (t <= s) break
    const p = ease((t - s) / glide)
    const dx = b.x - a.x
    const dy = b.y - a.y
    const bow = Math.sin(Math.PI * p) * 0.08
    x = a.x + dx * p - dy * bow
    y = a.y + dy * p + dx * bow
    if (t >= b.at) {
      x = b.x
      y = b.y
    }
  }
  // Most recent click
  let press = 1
  let ring = -1
  for (const k of keys) {
    if (!k.click) continue
    const c = k.at + PAUSE
    if (t >= c && t < c + PRESS) press = 0.84
    if (t >= c && t < c + RIPPLE) ring = (t - c) / RIPPLE
  }
  return { x, y, press, ring }
}

/** The callout that is up at time t, with its lift (k), page dim and caption progress. */
export function calloutAt(callouts: CalloutKey[], t: number) {
  for (const c of callouts) {
    if (t < c.from || t >= c.to + DROP) continue
    const up = slam(t - c.from, 0.3)
    const down = ease((t - c.to) / DROP)
    const dim = clamp01((t - c.from) / (8 / 60)) * (1 - down)
    const cap = t < c.to ? slam(t - c.from - 4 / 60, 0.3) : 1 - down
    return { c, k: up * (1 - down), dim, cap }
  }
  return null
}

/* -------------------------------------------------------------------------- */
/*                                   Clock                                    */
/* -------------------------------------------------------------------------- */

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia?.("(prefers-reduced-motion: reduce)")
      m?.addEventListener("change", cb)
      return () => m?.removeEventListener("change", cb)
    },
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
    () => false,
  )
}

function useLiveClock(opts: { enabled: boolean; duration: number; autoPlay: boolean; loop: boolean; still: number; root: React.RefObject<HTMLElement | null> }) {
  const reduced = usePrefersReducedMotion()
  const [t, setT] = React.useState(() => (opts.autoPlay ? 0 : opts.still))
  const [playing, setPlaying] = React.useState(false)
  const [visible, setVisible] = React.useState(true)
  const tRef = React.useRef(t)
  tRef.current = t

  React.useEffect(() => {
    if (!opts.enabled) return
    if (reduced) {
      setPlaying(false)
      setT(opts.still)
    } else if (opts.autoPlay) setPlaying(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.enabled, reduced])

  React.useEffect(() => {
    const el = opts.root.current
    if (!opts.enabled || !el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [opts.enabled, opts.root])

  React.useEffect(() => {
    if (!opts.enabled || !playing || !visible) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!document.hidden) {
        let next = tRef.current + dt
        if (next >= opts.duration) {
          if (opts.loop) next = next % opts.duration
          else {
            next = opts.duration
            setPlaying(false)
          }
        }
        tRef.current = next
        setT(next)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [opts.enabled, playing, visible, opts.duration, opts.loop])

  const seek = React.useCallback((v: number) => {
    tRef.current = v
    setT(v)
  }, [])
  return { t, playing, setPlaying, seek }
}

function Transport({ t, duration, playing, onPlay, onSeek }: { t: number; duration: number; playing: boolean; onPlay: () => void; onSeek: (v: number) => void }) {
  return (
    <div className="ccl-bar">
      <button type="button" className="ccl-play" onClick={onPlay} aria-label={playing ? "Pause the walkthrough" : "Play the walkthrough"}>
        {playing ? <Pause aria-hidden strokeWidth={1.75} /> : <Play aria-hidden strokeWidth={1.75} />}
      </button>
      <input
        className="ccl-range"
        type="range"
        min={0}
        max={duration}
        step={1 / 60}
        value={Math.min(t, duration)}
        aria-label="Time in the walkthrough"
        aria-valuetext={`${t.toFixed(2)} seconds of ${duration.toFixed(2)}`}
        style={{ "--ccl-p": `${(Math.min(t, duration) / duration) * 100}%` } as React.CSSProperties}
        onChange={(e) => onSeek(Number(e.currentTarget.value))}
      />
      <span className="ccl-clock" aria-hidden>
        {t.toFixed(2)} s
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                          The drawn product screen                          */
/* -------------------------------------------------------------------------- */

const RUNS = [
  { name: "Invoice triage", agent: "Atlas", size: "1,240 invoices", when: "08:14", state: "Done" },
  { name: "Refund replies", agent: "Sage", size: "86 tickets", when: "08:02", state: "Waiting for you" },
  { name: "Contract summary", agent: "Quill", size: "12 contracts", when: "07:48", state: "Done" },
  { name: "Supplier check", agent: "Atlas", size: "41 suppliers", when: "07:30", state: "Done" },
  { name: "Weekly report", agent: "Quill", size: "1 report", when: "Mon", state: "Done" },
  { name: "Churn follow-up", agent: "Sage", size: "19 accounts", when: "Mon", state: "Stopped" },
  { name: "Price list update", agent: "Atlas", size: "310 rows", when: "Sun", state: "Done" },
]

/** A product screen drawn as SVG on a 1440 × 900 design stage, so it is sharp at any size and can be cropped. */
function MockScreen({ style }: { style?: React.CSSProperties }) {
  return (
    <svg className="ccl-mock" viewBox="0 0 1440 900" preserveAspectRatio="none" style={style} aria-hidden>
      <rect className="m-bg" width="1440" height="900" />
      {/* Sidebar */}
      <rect className="m-side" width="220" height="900" />
      <rect className="m-line" x="219" width="1" height="900" />
      <rect className="m-ink" x="24" y="22" width="24" height="24" rx="7" />
      <text className="m-t1" x="58" y="39" fontSize="15" fontWeight="600">Harbor &amp; Finch</text>
      {["Inbox", "Runs", "Agents", "Sources", "Budgets", "Settings"].map((n, i) => (
        <g key={n}>
          {i === 1 && <rect className="m-fill" x="12" y={84 + i * 38} width="196" height="32" rx="8" />}
          <rect className={i === 1 ? "m-t2" : "m-t4"} x="28" y={95 + i * 38} width="10" height="10" rx="3" />
          <text className={i === 1 ? "m-t1" : "m-t2"} x="50" y={105 + i * 38} fontSize="14" fontWeight={i === 1 ? 500 : 400}>{n}</text>
        </g>
      ))}
      <text className="m-t3" x="28" y="852" fontSize="13">Northwind workspace</text>

      {/* Top bar */}
      <rect className="m-line" x="220" y="67" width="1220" height="1" />
      <text className="m-t1" x="248" y="42" fontSize="18" fontWeight="600">Runs</text>
      <rect className="m-fill" x="500" y="18" width="380" height="32" rx="9" />
      <text className="m-t3" x="526" y="39" fontSize="13.5">Search runs, agents, sources</text>
      <text className="m-t4" x="846" y="39" fontSize="12">⌘K</text>
      <rect className="m-ink" x="1300" y="18" width="116" height="32" rx="9" />
      <text className="m-surface" x="1324" y="39" fontSize="13.5" fontWeight="500">New run</text>

      {/* Table */}
      <text className="m-t3" x="248" y="112" fontSize="12.5">Today and this week</text>
      {["Run", "Agent", "Size", "Started", "State"].map((h, i) => (
        <text key={h} className="m-t3" x={[248, 520, 640, 800, 900][i]} y="156" fontSize="12.5">{h}</text>
      ))}
      <rect className="m-line" x="248" y="170" width="772" height="1" />
      {RUNS.map((r, i) => {
        const y = 171 + i * 64
        return (
          <g key={r.name}>
            {i === 2 && <rect className="m-fill" x="236" y={y + 4} width="796" height="56" rx="10" />}
            <text className="m-t1" x="248" y={y + 37} fontSize="14.5" fontWeight="500">{r.name}</text>
            <circle className="m-t4" cx="528" cy={y + 32} r="8" />
            <text className="m-t2" x="544" y={y + 37} fontSize="14">{r.agent}</text>
            <text className="m-t2" x="640" y={y + 37} fontSize="14">{r.size}</text>
            <text className="m-t2" x="800" y={y + 37} fontSize="14">{r.when}</text>
            <text className={r.state === "Waiting for you" ? "m-t1" : "m-t3"} x="900" y={y + 37} fontSize="14" fontWeight={r.state === "Waiting for you" ? 500 : 400}>{r.state}</text>
            <rect className="m-line" x="248" y={y + 63} width="772" height="1" />
          </g>
        )
      })}

      {/* Detail panel */}
      <rect className="m-line" x="1040" y="68" width="1" height="832" />
      <text className="m-t3" x="1068" y="112" fontSize="12.5">Run 4182</text>
      <text className="m-t1" x="1068" y="146" fontSize="20" fontWeight="600">Contract summary</text>
      <text className="m-t2" x="1068" y="176" fontSize="14">Quill read 12 supplier contracts and</text>
      <text className="m-t2" x="1068" y="198" fontSize="14">flagged two renewal clauses.</text>

      <text className="m-t3" x="1068" y="252" fontSize="12.5">Where this comes from</text>
      <rect className="m-stroke" x="1060.5" y="268.5" width="343" height="183" rx="12" />
      <rect className="m-t4" x="1080" y="292" width="2" height="62" rx="1" />
      <text className="m-t1" x="1094" y="306" fontSize="14.5">“Either party may end this</text>
      <text className="m-t1" x="1094" y="328" fontSize="14.5">agreement with 90 days’ notice</text>
      <text className="m-t1" x="1094" y="350" fontSize="14.5">before each renewal date.”</text>
      <text className="m-t3" x="1080" y="392" fontSize="13">Harbor supply agreement, §14.2</text>
      <text className="m-t3" x="1080" y="414" fontSize="13">Page 9 · checked word for word</text>
      <text className="m-accent" x="1080" y="436" fontSize="13" fontWeight="500">Open the page</text>

      <text className="m-t3" x="1068" y="510" fontSize="12.5">Second clause</text>
      <text className="m-t2" x="1068" y="538" fontSize="14">Price review each April, capped at 4%.</text>
      <text className="m-t3" x="1068" y="560" fontSize="13">Northwind logistics terms, §6.1</text>

      <rect className="m-stroke" x="1060.5" y="604.5" width="343" height="95" rx="12" />
      <text className="m-t3" x="1080" y="636" fontSize="12.5">Cost</text>
      <text className="m-t1" x="1080" y="672" fontSize="24" fontWeight="600">$4.12</text>
      <text className="m-t3" x="1194" y="636" fontSize="12.5">Time</text>
      <text className="m-t1" x="1194" y="672" fontSize="24" fontWeight="600">38 s</text>
      <text className="m-t3" x="1296" y="636" fontSize="12.5">Tokens</text>
      <text className="m-t1" x="1296" y="672" fontSize="24" fontWeight="600">61k</text>

      <rect className="m-ink" x="1196" y="800" width="208" height="40" rx="10" />
      <text className="m-surface" x="1256" y="826" fontSize="14.5" fontWeight="500">Approve run</text>
      <rect className="m-stroke" x="1068.5" y="800.5" width="116" height="39" rx="10" />
      <text className="m-t1" x="1100" y="826" fontSize="14.5">Discard</text>
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/**
 * Cursor Callout: a still product screen with a drawn cursor that glides, rests and presses, and callouts that lift a
 * crop of the same image to about 2× with a caption while the page dims. Positions are image pixels. Leave `time` out
 * to play live, or pass `time={frame / fps}` in Remotion.
 *
 * ```tsx
 * <CursorCallout src="/captures/runs@2x.png" imageWidth={2880} imageHeight={1800}
 *   cursor={[{ at: 0.5, x: 1300, y: 820, click: true }]} callouts={[{ from: 1, to: 3, rect: [1180, 760, 480, 120], caption: "One click" }]} />
 * ```
 */
export function CursorCallout({
  src,
  imageWidth = DEFAULT_CURSOR_CALLOUT.imageWidth,
  imageHeight = DEFAULT_CURSOR_CALLOUT.imageHeight,
  alt,
  cursor = DEFAULT_CURSOR_CALLOUT.cursor,
  callouts = DEFAULT_CURSOR_CALLOUT.callouts,
  chrome = DEFAULT_CURSOR_CALLOUT.chrome,
  dim = DEFAULT_CURSOR_CALLOUT.dim,
  time,
  duration,
  autoPlay = true,
  loop = true,
  controls = true,
  className,
}: CursorCalloutProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const W = imageWidth
  const H = imageHeight
  const controlled = time !== undefined
  const lastKey = Math.max(0, ...cursor.map((k) => k.at + (k.click ? PAUSE + RIPPLE : 0)), ...callouts.map((c) => c.to + DROP))
  const length = duration ?? lastKey + 1.2
  const first = callouts[0]
  const still = first ? Math.min(first.to - 0.05, first.from + 0.8) : 0
  const clock = useLiveClock({ enabled: !controlled, duration: length, autoPlay, loop, still, root })
  const t = controlled ? time : clock.t

  const cur = cursorAt(cursor, t)
  const co = calloutAt(callouts, t)
  const description = alt ?? (src ? "Product screenshot" : DEFAULT_CURSOR_CALLOUT.alt)

  const pageImage = (style?: React.CSSProperties) =>
    src ? <img src={src} alt="" draggable={false} style={style} /> : <MockScreen style={style} />

  let card: React.ReactNode = null
  if (co) {
    const [x, y, w, h] = co.c.rect
    // Fractions of the stage
    const a = { x: x / W, y: y / H, w: w / W, h: h / H }
    const mx = 0.04
    const top = 0.14 // room for the caption
    const my = 0.05
    const s = Math.min(co.c.scale ?? 2, (1 - 2 * mx) / a.w, (1 - top - my) / a.h)
    const bw = a.w * s
    const bh = a.h * s
    const cx = clamp(a.x + a.w / 2, mx + bw / 2, 1 - mx - bw / 2)
    const cy = clamp(a.y + a.h / 2, top + bh / 2, 1 - my - bh / 2)
    const b = { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh }
    const k = co.k
    const r = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k) }
    const kk = clamp01(k)
    const pct = (v: number) => `${(v * 100).toFixed(4)}%`
    // The caption may be wider than the card: keep it inside the stage on the right.
    const capRight = b.x + b.w > 0.62
    card = (
      <>
        <div
          className="ccl-card"
          style={{
            left: pct(r.x),
            top: pct(r.y),
            width: pct(r.w),
            height: pct(r.h),
            borderRadius: `calc(var(--ccl-card-radius) * ${kk.toFixed(3)})`,
            boxShadow: kk > 0.02 ? "var(--ccl-lift)" : "none",
          }}
          aria-hidden
        >
          {pageImage({ width: pct(1 / a.w), height: pct(1 / a.h), left: pct(-a.x / a.w), top: pct(-a.y / a.h) })}
        </div>
        {co.cap > 0 && (
          <p
            className="ccl-caption"
            aria-hidden
            style={{
              ...(capRight ? { right: pct(1 - (b.x + b.w)) } : { left: pct(b.x) }),
              bottom: `calc(${pct(1 - b.y)} + clamp(8px, 1.4cqw, 18px))`,
              opacity: clamp01(co.cap * 2),
              transform: `translateY(${((1 - clamp01(co.cap)) * 0.5).toFixed(4)}em)`,
            }}
          >
            {co.c.caption}
          </p>
        )}
      </>
    )
  }

  return (
    <div ref={root} className={cn("ccl", className)}>
      <figure className="ccl-window">
        {chrome !== false && (
          <div className="ccl-chrome" aria-hidden>
            <span className="ccl-dot" />
            <span className="ccl-dot" />
            <span className="ccl-dot" />
            <span className="ccl-url">{chrome}</span>
          </div>
        )}
        <div className="ccl-stage" style={{ aspectRatio: `${W} / ${H}` }}>
          <div className="ccl-page" style={{ opacity: co ? (1 - (1 - dim) * co.dim).toFixed(4) : 1 }}>
            {pageImage()}
          </div>
          {cur && (
            <div className="ccl-cursor" style={{ left: `${((cur.x / W) * 100).toFixed(4)}%`, top: `${((cur.y / H) * 100).toFixed(4)}%` }} aria-hidden>
              {cur.ring >= 0 && (
                <span
                  className="ccl-ring"
                  style={{
                    width: `${(48 * ease(cur.ring)).toFixed(2)}px`,
                    height: `${(48 * ease(cur.ring)).toFixed(2)}px`,
                    left: `${(-24 * ease(cur.ring)).toFixed(2)}px`,
                    top: `${(-24 * ease(cur.ring)).toFixed(2)}px`,
                    opacity: (0.7 * (1 - cur.ring)).toFixed(3),
                  }}
                />
              )}
              <svg viewBox="0 0 28 28" style={{ transform: `scale(${cur.press})` }}>
                <path className="ccl-arrow" d="M2 2 L2 22 L7.5 17 L11.5 25.5 L15 24 L11 15.5 L18.5 15.5 Z" strokeWidth={1.8} strokeLinejoin="round" />
              </svg>
            </div>
          )}
          {card}
        </div>
        <figcaption className="ccl-sr">
          {description}. Highlights: {callouts.map((c) => c.caption).join("; ")}.
        </figcaption>
        <p className="ccl-sr" aria-live="polite">
          {co && co.cap > 0.5 ? co.c.caption : ""}
        </p>
      </figure>
      {!controlled && controls && (
        <Transport
          t={clock.t}
          duration={length}
          playing={clock.playing}
          onPlay={() => {
            if (!clock.playing && clock.t >= length - 1e-3) clock.seek(0)
            clock.setPlaying(!clock.playing)
          }}
          onSeek={(v) => {
            clock.setPlaying(false)
            clock.seek(v)
          }}
        />
      )}
      <style href="ccl" precedence="default">
        {CSS}
      </style>
    </div>
  )
}

export default CursorCallout
