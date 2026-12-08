"use client"

/**
 * Beat Timeline – plan a film on its music grid before building it.
 *
 * A horizontal timeline at 120 bpm and 60 fps (one beat = 30 frames, one bar = 120): bars and beats on the ruler,
 * scenes as blocks, and cues (hits, whooshes, lines, clicks) as markers, all from plain data in frames. A playhead
 * you can drag, or move with the keyboard by frame, beat or bar, reads out frame, seconds, bar.beat and scene.
 * Under it, the cue table is written in the format the film playbook uses (frame, time, scene, sound, volume,
 * event) and can be copied as Markdown or as the `cues.json` a Remotion build script reads. While it plays, each
 * cue sounds through the UI Sounds kit, a whoosh started early so its peak lands on its frame.
 *
 * ## One clock, two homes
 *
 * The playhead is a pure function of one number, `time` in seconds.
 *
 * - **Browser (live):** leave `time` out. The timeline keeps its own clock (one requestAnimationFrame loop while
 *   playing), with play / pause, dragging and keys, and plays cue sounds.
 * - **Remotion or a player (controlled):** pass `time={frame / fps}` to draw the playhead at that frame, e.g. as
 *   a burnt-in planning overlay on a draft render. No timers run and no sounds play; `onSeek` reports drags.
 *
 * ```tsx
 * <BeatTimeline scenes={[{ id: "pain", label: "Pain", from: 0, to: 240 }]}
 *   cues={[{ frame: 120, kind: "hit", label: "the question slams in", sound: "land", volume: 0.8 }]} />
 * ```
 */

import * as React from "react"
import { Check, Copy, Pause, Play, Volume2, VolumeX } from "lucide-react"

import { cn } from "@/lib/utils"
import { uiSoundLength, useUiSound, type UiSoundName } from "@/components/ui/ui-sounds"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type BeatScene = {
  id: string
  label: string
  /** First frame. */
  from: number
  /** Frame after the last (exclusive). */
  to: number
}

export type BeatCueKind = "hit" | "whoosh" | "line" | "click"

export type BeatCue = {
  /** The frame the sound's key moment lands on (a whoosh's peak, a hit's attack). */
  frame: number
  kind: BeatCueKind
  /** The on-screen event, e.g. "the question slams in". */
  label: string
  /** A UI Sounds name. Default by kind: hit "land", whoosh "whoosh-short", line "pop", click "tap". */
  sound?: UiSoundName
  /** 0–1. Default 0.8. */
  volume?: number
}

export type BeatTimelineProps = {
  title?: string
  bpm?: number
  fps?: number
  beatsPerBar?: number
  /** Length in frames. Default: the last scene's end. */
  frames?: number
  scenes?: BeatScene[]
  cues?: BeatCue[]
  /** Path written for the music bed in cues.json. */
  bed?: string

  /** Controlled playhead in seconds. No clock, no sounds. */
  time?: number
  /** Called when the playhead is dragged or moved by key (seconds). */
  onSeek?: (time: number) => void
  /** Live mode: first frame of the playhead. Default 0. */
  defaultFrame?: number
  /** Live mode: start playing on mount. Default false. */
  autoPlay?: boolean
  /** Play cue sounds while playing (live mode). Default true; the kit's own mute still applies. */
  sounds?: boolean
  /** Show the cue table. Default true. */
  table?: boolean
  className?: string
}

const SOUND_FOR: Record<BeatCueKind, UiSoundName> = { hit: "land", whoosh: "whoosh-short", line: "pop", click: "tap" }

export const DEFAULT_BEAT_TIMELINE = {
  title: "Harbor & Finch launch film",
  bpm: 120,
  fps: 60,
  beatsPerBar: 4,
  bed: "music/bed.wav",
  scenes: [
    { id: "pain", label: "Pain", from: 0, to: 240 },
    { id: "answer", label: "Answer", from: 240, to: 390 },
    { id: "ask", label: "Ask", from: 390, to: 540 },
    { id: "product", label: "Product: still window, cursor, callouts", from: 540, to: 1260 },
    { id: "payoff", label: "Payoff", from: 1260, to: 1560 },
    { id: "end", label: "End card", from: 1560, to: 1800 },
  ] as BeatScene[],
  cues: [
    { frame: 0, kind: "line", label: "first line slams in", sound: "pop", volume: 0.6 },
    { frame: 30, kind: "line", label: "second line", sound: "pop", volume: 0.6 },
    { frame: 60, kind: "line", label: "third line", sound: "pop", volume: 0.6 },
    { frame: 120, kind: "hit", label: "the question lands, no music yet", sound: "land", volume: 0.8 },
    { frame: 240, kind: "hit", label: "cut to the accent field, mark pops, band enters", sound: "startup", volume: 0.85 },
    { frame: 382, kind: "whoosh", label: "whip out", sound: "whoosh-short", volume: 0.7 },
    { frame: 444, kind: "click", label: "send pressed", sound: "tap", volume: 0.75 },
    { frame: 540, kind: "hit", label: "window slams up, tour groove begins", sound: "land", volume: 0.8 },
    { frame: 600, kind: "click", label: "click the search bar", sound: "tap", volume: 0.6 },
    { frame: 690, kind: "click", label: "pick the run", sound: "tap", volume: 0.6 },
    { frame: 720, kind: "line", label: "callout lifts: every answer shows its source", sound: "rise", volume: 0.5 },
    { frame: 960, kind: "click", label: "approve the run", sound: "tap", volume: 0.6 },
    { frame: 990, kind: "line", label: "callout lifts: cost and time per run", sound: "rise", volume: 0.5 },
    { frame: 1260, kind: "hit", label: "dead stop, one held tone", sound: "stamp", volume: 0.9 },
    { frame: 1380, kind: "hit", label: "the biggest hit: the answer flips in", sound: "land", volume: 1 },
    { frame: 1560, kind: "hit", label: "final chord, end card holds still", sound: "success", volume: 0.9 },
  ] as BeatCue[],
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.btl {
  --btl-ink: #000;
  --btl-surface: #fff;
  --btl-accent: var(--pane-accent, #0060e2);
  --btl-t1: color-mix(in oklab, var(--btl-ink) 88%, transparent);
  --btl-t2: color-mix(in oklab, var(--btl-ink) 61%, transparent);
  --btl-t3: color-mix(in oklab, var(--btl-ink) 45%, transparent);
  --btl-t4: color-mix(in oklab, var(--btl-ink) 27%, transparent);
  --btl-fill: color-mix(in oklab, var(--btl-ink) 5%, transparent);
  --btl-fill2: color-mix(in oklab, var(--btl-ink) 9%, transparent);
  --btl-line: color-mix(in oklab, var(--btl-ink) 8%, transparent);
  --btl-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --btl-ease: cubic-bezier(.22, 1, .36, 1);
  --btl-radius: 16px;
  --btl-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  container-type: inline-size;
  font: 13px/20px var(--btl-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif));
  color: var(--btl-t1); -webkit-font-smoothing: antialiased; text-align: left;
  background: var(--btl-surface); border-radius: var(--btl-radius); box-shadow: var(--btl-shadow);
  min-width: 0;
}
:is(.dark, [data-theme="dark"]) .btl {
  --btl-ink: #fff; --btl-surface: #1c1c1e; --btl-accent: var(--pane-accent, #4d8dff);
  --btl-fill: color-mix(in oklab, var(--btl-ink) 7%, transparent);
  --btl-fill2: color-mix(in oklab, var(--btl-ink) 12%, transparent);
  --btl-line: color-mix(in oklab, var(--btl-ink) 10%, transparent);
  --btl-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
}
html[data-style="mono"] .btl {
  --btl-ink: #000; --btl-surface: #fff; --btl-accent: #000; --btl-radius: 6px; --btl-shadow: 0 0 0 1px rgb(0 0 0 / .14);
  --btl-line: color-mix(in oklab, var(--btl-ink) 12%, transparent); --btl-ease: cubic-bezier(.2, .9, .1, 1);
  --btl-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
}
html[data-style="mono"].dark .btl { --btl-ink: #fff; --btl-surface: #0a0a0a; --btl-accent: #fff; --btl-shadow: 0 0 0 1px rgb(255 255 255 / .16) }
html[data-style="glass"] .btl {
  --btl-ink: var(--pane-ink); --btl-surface: var(--pane-solid); --btl-accent: var(--pane-accent); --btl-ease: var(--pane-ease); --btl-font: var(--pane-font);
  --btl-t1: var(--pane-t1); --btl-t2: var(--pane-t2); --btl-t3: var(--pane-t3); --btl-t4: var(--pane-t4);
  --btl-line: color-mix(in oklab, var(--pane-ink) 12%, transparent); --btl-radius: 22px;
  background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card);
}
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .btl { -webkit-backdrop-filter: blur(22px) saturate(2); backdrop-filter: blur(22px) saturate(2) }
  html[data-style="glass"].dark .btl { -webkit-backdrop-filter: blur(22px) saturate(1.8); backdrop-filter: blur(22px) saturate(1.8) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .btl { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.btl *, .btl *::before, .btl *::after { box-sizing: border-box }
:where(.btl) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; text-align: inherit; -webkit-tap-highlight-color: transparent }
:where(.btl) table { border-collapse: collapse; border-spacing: 0 }
.btl-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }

/* Head */
.btl-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 14px 16px 10px }
.btl-title { font-size: 14px; font-weight: 500; margin: 0; flex: 1 1 auto; min-width: 0 }
.btl-sub { display: block; font-size: 12px; color: var(--btl-t3); font-weight: 400 }
.btl-actions { display: flex; align-items: center; gap: 2px }
.btl-btn { height: 28px; min-width: 28px; padding: 0 8px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  color: var(--btl-t2); font-size: 12.5px; transition: background-color .16s var(--btl-ease), color .16s var(--btl-ease) }
.btl-btn:hover { background: var(--btl-fill); color: var(--btl-t1) }
.btl-btn svg { width: 14px; height: 14px; flex: none }
.btl-btn[data-icon] { padding: 0 }
:is(.btl-btn, .btl-track, .btl-marker, .btl-row):focus-visible { outline: 2px solid var(--btl-accent); outline-offset: 2px }
.btl-read { width: 100%; display: flex; flex-wrap: wrap; gap: 4px 14px; font: 12px/16px var(--btl-mono); color: var(--btl-t3); font-variant-numeric: tabular-nums }
.btl-read b { font-weight: 500; color: var(--btl-t1) }

/* Track: scrolls inside itself on narrow screens, never the page */
.btl-scroll { overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: thin; padding: 0 16px 6px }
.btl-track { position: relative; min-width: var(--btl-min); touch-action: pan-y; cursor: ew-resize; user-select: none; border-radius: 6px; padding-top: 2px }
.btl-ruler { position: relative; height: 26px }
.btl-tick { position: absolute; bottom: 0; width: 1px; height: 5px; background: var(--btl-t4) }
.btl-tick[data-bar] { height: 11px; background: var(--btl-t3) }
.btl-bar-n { position: absolute; top: 0; transform: translateX(3px); font: 11px/14px var(--btl-mono); color: var(--btl-t3); white-space: nowrap }
.btl-grid { position: absolute; inset: 26px 0 0; pointer-events: none;
  background-image: linear-gradient(to right, var(--btl-line) 1px, transparent 1px); background-size: var(--btl-bar) 100% }
.btl-scenes { position: relative; height: 40px; margin-top: 4px }
.btl-scene { position: absolute; top: 0; bottom: 0; border-radius: 6px; background: var(--btl-fill); padding: 0 8px; display: flex; align-items: center;
  overflow: hidden; transition: background-color .2s var(--btl-ease) }
html[data-style="mono"] .btl-scene { border-radius: 2px }
.btl-scene[data-odd] { background: var(--btl-fill2) }
.btl-scene[data-on] { background: color-mix(in oklab, var(--btl-ink) 14%, transparent) }
.btl-scene span { font-size: 12px; color: var(--btl-t2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
.btl-scene[data-on] span { color: var(--btl-t1) }
.btl-cues { position: relative; height: 46px; margin-top: 6px }
.btl-marker { position: absolute; top: 0; bottom: 0; width: 14px; margin-left: -7px; display: block; border-radius: 3px; cursor: pointer }
.btl-marker i { position: absolute; display: block; pointer-events: none }
/* hit: a full-height rule with a square head */
.btl-marker[data-kind="hit"] i:first-child { left: 6px; top: 6px; bottom: 4px; width: 2px; background: var(--btl-t1); border-radius: 1px }
.btl-marker[data-kind="hit"] i:last-child { left: 3px; top: 2px; width: 8px; height: 8px; background: var(--btl-t1); border-radius: 2px }
/* whoosh: a ramp that peaks on the frame */
.btl-marker[data-kind="whoosh"] { width: var(--btl-lead); margin-left: calc(var(--btl-lead) * -1 + 7px) }
.btl-marker[data-kind="whoosh"] i:first-child { left: 0; right: 6px; bottom: 4px; height: 26px; background: var(--btl-t3);
  clip-path: polygon(0 100%, 100% 0, 100% 100%) }
.btl-marker[data-kind="whoosh"] i:last-child { right: 6px; top: 6px; bottom: 4px; width: 2px; background: var(--btl-t1) }
/* line: a hollow square, where words land */
.btl-marker[data-kind="line"] i:first-child { left: 2px; top: 22px; width: 10px; height: 10px; border: 1.5px solid var(--btl-t1); border-radius: 2px }
.btl-marker[data-kind="line"] i:last-child { left: 6px; top: 34px; bottom: 4px; width: 2px; background: var(--btl-t3) }
/* click: a small dot */
.btl-marker[data-kind="click"] i:first-child { left: 3.5px; top: 27px; width: 7px; height: 7px; background: var(--btl-t2); border-radius: 50% }
.btl-marker[data-kind="click"] i:last-child { left: 6px; top: 36px; bottom: 4px; width: 2px; background: var(--btl-t4) }
.btl-marker[data-near] i { background-color: var(--btl-accent) }
.btl-marker[data-near][data-kind="line"] i:first-child { background: none; border-color: var(--btl-accent) }
.btl-tip { position: absolute; bottom: calc(100% + 4px); left: 50%; translate: -50% 0; padding: 4px 8px; border-radius: 7px; z-index: 3;
  background: var(--btl-ink); color: var(--btl-surface); font-size: 12px; line-height: 16px; white-space: nowrap; pointer-events: none;
  opacity: 0; transform: translateY(2px); transition: opacity .14s var(--btl-ease), transform .14s var(--btl-ease) }
.btl-marker[data-kind="whoosh"] .btl-tip { left: calc(100% - 7px) }
.btl-marker:is(:hover, :focus-visible) .btl-tip { opacity: 1; transform: none }
.btl-head-line { position: absolute; top: 0; bottom: 0; width: 0; pointer-events: none; z-index: 2 }
.btl-head-line::before { content: ""; position: absolute; top: 18px; bottom: 0; left: -.75px; width: 1.5px; background: var(--btl-accent) }
.btl-head-line::after { content: ""; position: absolute; top: 8px; left: -5px; width: 10px; height: 12px; background: var(--btl-accent);
  clip-path: polygon(0 0, 100% 0, 100% 60%, 50% 100%, 0 60%); border-radius: 2px }

.btl-legend { display: flex; flex-wrap: wrap; gap: 4px 16px; padding: 4px 16px 14px; font-size: 12px; color: var(--btl-t3) }
.btl-legend span { display: inline-flex; align-items: center; gap: 6px }
.btl-key { position: relative; width: 14px; height: 14px; display: inline-block }
.btl-key i { position: absolute; display: block }
.btl-key[data-kind="hit"] i { left: 5px; top: 1px; width: 2px; height: 12px; background: var(--btl-t1) }
.btl-key[data-kind="whoosh"] i { left: 0; right: 2px; top: 2px; bottom: 1px; background: var(--btl-t3); clip-path: polygon(0 100%, 100% 0, 100% 100%) }
.btl-key[data-kind="line"] i { left: 2px; top: 2px; width: 10px; height: 10px; border: 1.5px solid var(--btl-t1); border-radius: 2px }
.btl-key[data-kind="click"] i { left: 3.5px; top: 3.5px; width: 7px; height: 7px; border-radius: 50%; background: var(--btl-t2) }

/* Cue table */
.btl-table-wrap { box-shadow: inset 0 1px 0 var(--btl-line) }
.btl-table-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 16px 4px }
.btl-table-head h4 { margin: 0; font-size: 12.5px; font-weight: 500; color: var(--btl-t2) }
.btl-table { width: 100%; font-size: 12.5px }
.btl-table th { text-align: left; font-weight: 400; color: var(--btl-t3); padding: 6px 10px; white-space: nowrap }
.btl-table td { padding: 6px 10px; color: var(--btl-t2); box-shadow: inset 0 1px 0 var(--btl-line); vertical-align: top }
.btl-table :is(th, td):first-child { padding-left: 16px }
.btl-table :is(th, td):last-child { padding-right: 16px }
.btl-table td.btl-num { font: 12px/20px var(--btl-mono); font-variant-numeric: tabular-nums; color: var(--btl-t1); white-space: nowrap }
.btl-table td.btl-cue { color: var(--btl-t1) }
.btl-row { cursor: pointer; transition: background-color .16s var(--btl-ease) }
.btl-row:hover { background: var(--btl-fill) }
.btl-row[data-now] { background: var(--btl-fill) }
.btl-row[data-now] td.btl-num:first-child { color: var(--btl-accent) }
@container (max-width: 620px) { .btl-c-bar, .btl-c-vol { display: none } }
@container (max-width: 460px) { .btl-c-time, .btl-c-sound { display: none } }
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .btl { --btl-ink: #000; --btl-surface: #fff; --btl-accent: #111; --btl-shadow: 0 0 0 1px rgb(0 0 0 / .14); --btl-ease: cubic-bezier(.2, .9, .1, 1); --btl-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .btl { --btl-ink: #fff; --btl-surface: #0a0a0a; --btl-accent: #f2f2f2; --btl-shadow: 0 0 0 1px rgb(255 255 255 / .16); --btl-ease: cubic-bezier(.2, .9, .1, 1); --btl-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .btl { --btl-ink: var(--pane-ink); --btl-surface: var(--pane-solid); --btl-accent: var(--pane-accent); --btl-shadow: var(--pane-shadow); --btl-ease: var(--pane-ease); --btl-font: var(--pane-font) }
html[data-style="glass"] .btl { --btl-t1: var(--pane-t1); --btl-t2: var(--pane-t2); --btl-t3: var(--pane-t3); --btl-t4: var(--pane-t4) }
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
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

const soundOf = (c: BeatCue) => c.sound ?? SOUND_FOR[c.kind]
const volumeOf = (c: BeatCue) => c.volume ?? 0.8

/** Markdown cue table in the film playbook's format. */
export function beatCueTable(cues: BeatCue[], scenes: BeatScene[], fps = 60) {
  const sceneAt = (f: number) => scenes.find((s) => f >= s.from && f < s.to)?.label ?? "–"
  const rows = [...cues]
    .sort((a, b) => a.frame - b.frame)
    .map((c) => `| ${c.frame} | ${(c.frame / fps).toFixed(2)} s | ${sceneAt(c.frame)} | ${soundOf(c)} | ${volumeOf(c).toFixed(2)} | ${c.label} |`)
  return ["| Frame | Time | Scene | Sound | Volume | Cue |", "|---|---|---|---|---|---|", ...rows].join("\n")
}

/** The `cues.json` a Remotion build reads: `{ bed, cues: [{ file, frame, volume }], seconds }`. */
export function beatCuesJson(cues: BeatCue[], frames: number, fps = 60, bed = "music/bed.wav") {
  const list = [...cues].sort((a, b) => a.frame - b.frame).map((c) => ({ file: `sfx/${soundOf(c)}.wav`, frame: c.frame, volume: volumeOf(c) }))
  return JSON.stringify({ bed, cues: list, seconds: frames / fps }, null, 2)
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = React.useState(false)
  React.useEffect(() => {
    if (!done) return
    const id = window.setTimeout(() => setDone(false), 1600)
    return () => window.clearTimeout(id)
  }, [done])
  return (
    <button
      type="button"
      className="btl-btn"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(
          () => setDone(true),
          () => setDone(false),
        )
      }}
    >
      {done ? <Check aria-hidden strokeWidth={1.75} /> : <Copy aria-hidden strokeWidth={1.75} />}
      <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/**
 * Beat Timeline: plan a film on its music grid (120 bpm, 60 fps by default). Scenes and cues sit on a ruler of bars and
 * beats with a draggable playhead; the cue table copies as Markdown or as `cues.json`, and cues sound through UI Sounds
 * while it plays. Leave `time` out to run live, or pass `time={frame / fps}` to draw the playhead at a frame.
 *
 * ```tsx
 * <BeatTimeline scenes={[{ id: "pain", label: "Pain", from: 0, to: 240 }]}
 *   cues={[{ frame: 120, kind: "hit", label: "the question slams in", sound: "land", volume: 0.8 }]} />
 * ```
 */
export function BeatTimeline({
  title = DEFAULT_BEAT_TIMELINE.title,
  bpm = DEFAULT_BEAT_TIMELINE.bpm,
  fps = DEFAULT_BEAT_TIMELINE.fps,
  beatsPerBar = DEFAULT_BEAT_TIMELINE.beatsPerBar,
  frames,
  scenes = DEFAULT_BEAT_TIMELINE.scenes,
  cues = DEFAULT_BEAT_TIMELINE.cues,
  bed = DEFAULT_BEAT_TIMELINE.bed,
  time,
  onSeek,
  defaultFrame = 0,
  autoPlay = false,
  sounds = true,
  table = true,
  className,
}: BeatTimelineProps) {
  const controlled = time !== undefined
  const total = frames ?? Math.max(1, ...scenes.map((s) => s.to), ...cues.map((c) => c.frame + 1))
  const fpb = (fps * 60) / bpm // frames per beat
  const beats = Math.ceil(total / fpb)
  const reduced = usePrefersReducedMotion()
  const { play, muted, setMuted } = useUiSound()

  const [own, setOwn] = React.useState(defaultFrame)
  const [playing, setPlaying] = React.useState(false)
  const frameRef = React.useRef(own)
  frameRef.current = own
  const frame = controlled ? time * fps : own

  React.useEffect(() => {
    if (!controlled && autoPlay && !reduced) setPlaying(true)
  }, [controlled, autoPlay, reduced])

  const sorted = React.useMemo(() => [...cues].sort((a, b) => a.frame - b.frame), [cues])
  // A whoosh starts early so its loudest moment lands on its frame.
  const triggers = React.useMemo(
    () => sorted.map((c) => ({ c, at: c.kind === "whoosh" ? c.frame - (uiSoundLength(soundOf(c)) / 2) * fps : c.frame })),
    [sorted, fps],
  )

  // Live clock with cue sounds.
  React.useEffect(() => {
    if (controlled || !playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!document.hidden) {
        const prev = frameRef.current
        let next = prev + dt * fps
        if (sounds) for (const tr of triggers) if (tr.at >= prev && tr.at < next) play(soundOf(tr.c), { volume: volumeOf(tr.c) })
        if (next >= total) next = 0
        frameRef.current = next
        setOwn(next)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [controlled, playing, fps, total, triggers, sounds, play])

  const seekFrame = React.useCallback(
    (f: number) => {
      const v = Math.max(0, Math.min(total - 1, f))
      if (!controlled) {
        frameRef.current = v
        setOwn(v)
      }
      onSeek?.(v / fps)
    },
    [controlled, total, fps, onSeek],
  )

  // Dragging: pointer anywhere on the track moves the playhead.
  const trackRef = React.useRef<HTMLDivElement>(null)
  const fromPointer = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect()
    return Math.round(((clientX - r.left) / r.width) * total)
  }
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest(".btl-marker")) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setPlaying(false)
    seekFrame(fromPointer(e.clientX))
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) seekFrame(fromPointer(e.clientX))
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    const f = Math.round(frame)
    const bar = fpb * beatsPerBar
    const step: Record<string, number> = {
      ArrowRight: e.shiftKey ? fpb : 1,
      ArrowLeft: e.shiftKey ? -fpb : -1,
      PageDown: bar,
      PageUp: -bar,
    }
    if (e.key in step) {
      e.preventDefault()
      setPlaying(false)
      // Shift and page keys snap to the grid.
      const d = step[e.key]
      const snapped = Math.abs(d) >= fpb ? (d > 0 ? Math.floor(f / Math.abs(d)) * Math.abs(d) + Math.abs(d) : Math.ceil(f / Math.abs(d)) * Math.abs(d) - Math.abs(d)) : f + d
      seekFrame(snapped)
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault()
      setPlaying(false)
      seekFrame(e.key === "Home" ? 0 : total - 1)
    } else if (e.key === " " && !controlled) {
      e.preventDefault()
      setPlaying((p) => !p)
    }
  }

  // Keep the playhead in view when the track scrolls inside a narrow card.
  const scrollRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const box = scrollRef.current
    const track = trackRef.current
    if (!box || !track || box.scrollWidth <= box.clientWidth + 1) return
    const x = (frame / total) * track.offsetWidth + track.offsetLeft
    if (x < box.scrollLeft + 24 || x > box.scrollLeft + box.clientWidth - 24) box.scrollLeft = Math.max(0, x - box.clientWidth * 0.3)
  }, [frame, total])

  const pct = (f: number) => `${((f / total) * 100).toFixed(4)}%`
  const whole = Math.floor(frame + 1e-6)
  const scene = scenes.find((s) => whole >= s.from && whole < s.to)
  const barN = Math.floor(whole / (fpb * beatsPerBar)) + 1
  const beatN = (Math.floor(whole / fpb) % beatsPerBar) + 1
  const nowCue = [...sorted].reverse().find((c) => c.frame <= whole)
  const readout = `Frame ${whole}, ${(whole / fps).toFixed(2)} seconds, bar ${barN} beat ${beatN}${scene ? `, ${scene.label}` : ""}`

  // Static layers: memoised so a playing clock only moves the playhead.
  const ruler = React.useMemo(
    () => (
      <div className="btl-ruler" aria-hidden>
        {Array.from({ length: beats + 1 }, (_, i) => {
          const f = i * fpb
          if (f > total) return null
          const isBar = i % beatsPerBar === 0
          return (
            <React.Fragment key={i}>
              <span className="btl-tick" data-bar={isBar ? "" : undefined} style={{ left: `${((f / total) * 100).toFixed(4)}%` }} />
              {isBar && f < total - fpb && (
                <span className="btl-bar-n" style={{ left: `${((f / total) * 100).toFixed(4)}%` }}>
                  {i / beatsPerBar + 1}
                </span>
              )}
            </React.Fragment>
          )
        })}
      </div>
    ),
    [beats, fpb, total, beatsPerBar],
  )

  const markers = React.useMemo(
    () =>
      sorted.map((c, i) => {
        const lead = c.kind === "whoosh" ? Math.max(8, (uiSoundLength(soundOf(c)) / 2) * fps) : 0
        return { c, i, lead }
      }),
    [sorted, fps],
  )

  return (
    <section className={cn("btl", className)} aria-label={title}>
      <div className="btl-head">
        <h3 className="btl-title">
          {title}
          <span className="btl-sub">
            {bpm} bpm · {fps} fps · beat {fpb} frames · {total} frames, {(total / fps).toFixed(1)} s
          </span>
        </h3>
        {!controlled && (
          <div className="btl-actions">
            <button type="button" className="btl-btn" data-icon="" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play from the playhead"}>
              {playing ? <Pause aria-hidden strokeWidth={1.75} /> : <Play aria-hidden strokeWidth={1.75} />}
            </button>
            {sounds && (
              <button type="button" className="btl-btn" data-icon="" onClick={() => setMuted(!muted)} aria-pressed={!muted} aria-label="Play cue sounds">
                {muted ? <VolumeX aria-hidden strokeWidth={1.75} /> : <Volume2 aria-hidden strokeWidth={1.75} />}
              </button>
            )}
          </div>
        )}
        <div className="btl-read" aria-hidden>
          <span>
            Frame <b>{String(whole).padStart(4, "0")}</b>
          </span>
          <span>
            <b>{(whole / fps).toFixed(2)}</b> s
          </span>
          <span>
            Bar <b>{barN}.{beatN}</b>
          </span>
          <span>{scene ? scene.label : "–"}</span>
        </div>
      </div>

      <div className="btl-scroll" ref={scrollRef}>
        <div
          ref={trackRef}
          className="btl-track"
          role="slider"
          tabIndex={0}
          aria-label="Playhead"
          aria-valuemin={0}
          aria-valuemax={total - 1}
          aria-valuenow={whole}
          aria-valuetext={readout}
          aria-keyshortcuts="ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight PageUp PageDown Home End"
          style={{ "--btl-min": `${Math.max(320, beats * 18)}px`, "--btl-bar": `calc(100% * ${(fpb * beatsPerBar) / total})` } as React.CSSProperties}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onKeyDown={onKeyDown}
        >
          {ruler}
          <div className="btl-grid" aria-hidden />
          <div className="btl-scenes" aria-hidden>
            {scenes.map((s, i) => (
              <div key={s.id} className="btl-scene" data-odd={i % 2 ? "" : undefined} data-on={scene?.id === s.id ? "" : undefined} style={{ left: `calc(${pct(s.from)} + 1px)`, width: `calc(${pct(s.to - s.from)} - 2px)` }} title={s.label}>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
          <div className="btl-cues">
            {markers.map(({ c, i, lead }) => (
              <button
                key={i}
                type="button"
                className="btl-marker"
                data-kind={c.kind}
                data-near={nowCue === c && whole - c.frame < fpb ? "" : undefined}
                style={{ left: pct(c.frame), ...(lead ? { "--btl-lead": `calc(${pct(lead)} + 7px)` } : null) } as React.CSSProperties}
                aria-label={`Frame ${c.frame}, ${c.kind}: ${c.label}`}
                onClick={() => {
                  setPlaying(false)
                  seekFrame(c.frame)
                }}
              >
                <i />
                <i />
                <span className="btl-tip">
                  {c.frame} · {c.label}
                </span>
              </button>
            ))}
          </div>
          <div className="btl-head-line" style={{ left: pct(frame) }} aria-hidden />
        </div>
      </div>

      <div className="btl-legend" aria-hidden>
        {(["hit", "whoosh", "line", "click"] as BeatCueKind[]).map((k) => (
          <span key={k}>
            <span className="btl-key" data-kind={k}>
              <i />
            </span>
            {{ hit: "Hit", whoosh: "Whoosh, peaks on its frame", line: "Line lands", click: "Cursor click" }[k]}
          </span>
        ))}
      </div>

      {table && (
        <div className="btl-table-wrap">
          <div className="btl-table-head">
            <h4>Cue table</h4>
            <div className="btl-actions">
              <CopyButton label="Copy table" text={beatCueTable(sorted, scenes, fps)} />
              <CopyButton label="Copy cues.json" text={beatCuesJson(sorted, total, fps, bed)} />
            </div>
          </div>
          <table className="btl-table">
            <thead>
              <tr>
                <th scope="col">Frame</th>
                <th scope="col" className="btl-c-time">Time</th>
                <th scope="col" className="btl-c-bar">Bar</th>
                <th scope="col">Scene</th>
                <th scope="col">Cue</th>
                <th scope="col" className="btl-c-sound">Sound</th>
                <th scope="col" className="btl-c-vol">Volume</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c, i) => (
                <tr
                  key={i}
                  className="btl-row"
                  tabIndex={0}
                  data-now={nowCue === c ? "" : undefined}
                  aria-current={nowCue === c ? "true" : undefined}
                  onClick={() => {
                    setPlaying(false)
                    seekFrame(c.frame)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setPlaying(false)
                      seekFrame(c.frame)
                    }
                  }}
                >
                  <td className="btl-num">{c.frame}</td>
                  <td className="btl-num btl-c-time">{(c.frame / fps).toFixed(2)} s</td>
                  <td className="btl-num btl-c-bar">
                    {Math.floor(c.frame / (fpb * beatsPerBar)) + 1}.{(Math.floor(c.frame / fpb) % beatsPerBar) + 1}
                  </td>
                  <td>{scenes.find((s) => c.frame >= s.from && c.frame < s.to)?.label.split(":")[0] ?? "–"}</td>
                  <td className="btl-cue">{c.label}</td>
                  <td className="btl-num btl-c-sound">{soundOf(c)}</td>
                  <td className="btl-num btl-c-vol">{volumeOf(c).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <style href="btl" precedence="default">
        {CSS}
      </style>
    </section>
  )
}

export default BeatTimeline
