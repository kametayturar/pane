"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, LayoutGrid, Maximize, Minimize, Pause, Play, RotateCcw, StickyNote } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideDeckSlide = {
  /** The slide's message; used for the counter, the overview and the screen-reader announcement. */
  title: string
  /** Speaker notes, shown in the notes panel (N). */
  notes?: string
  /** The slide itself, e.g. `<SlideCover />`. Without it the deck draws a plain text slide from the fields below. */
  content?: React.ReactNode
  /** Plain slide: small label above the title, e.g. "B Growth levers". */
  kicker?: string
  /** Plain slide: up to five short points. */
  points?: string[]
  /** Plain slide: draw it on the dark page colour (covers, dividers, closing). */
  dark?: boolean
}

export type SlideDeckProps = {
  /** The slides, in order. */
  slides?: SlideDeckSlide[]
  /** Name of the talk, for screen readers and the fullscreen frame. */
  label?: string
  /** Length of the talk in minutes; the timer shows elapsed time against it. 0 hides the target. */
  minutes?: number
  /** First slide shown (uncontrolled), from 0. */
  start?: number
  /** Controlled current slide, from 0. */
  index?: number
  onIndexChange?: (index: number) => void
  /** Open the notes panel on first render. */
  defaultNotesOpen?: boolean
  className?: string
}

export const DEFAULT_SLIDE_DECK = {
  label: "Northwind Home five-year plan",
  minutes: 15,
  slides: [
    {
      title: "Northwind Home: from $1.2B to $2B, store by store",
      kicker: "Five-year plan FY27–FY31",
      dark: true,
      notes: "Thirty seconds. Say who we are and the two things we will ask for at the end: fund a 90-day pilot and approve the guardrails.",
    },
    {
      title: "Agenda",
      points: ["A  Starting point", "B  Growth levers", "C  Channels and guardrails", "D  Plan and decisions", "Q&A"],
      notes: "Twenty seconds. Four parts, then questions. Tell the room the decisions come last, so they listen for them.",
    },
    {
      title: "Four questions decide whether Northwind reaches $2.0B, and compact-store payback is the one to test",
      kicker: "The question",
      points: ["Can the big-box stores grow again? Yes, with refits", "Where to open next? Six metros; payback still open", "How to keep customers? Through the app", "Who else could buy? Hotels and offices, through a trade desk"],
      notes: "Forty-five seconds. Read the key question on the left, then run down the four branches. Stop on the highlighted one: payback is the open question, and the pilot exists to answer it.",
    },
    {
      title: "Northwind can reach $2.0B by FY31, about 11% a year, by refitting its stores and adding a compact format.",
      kicker: "Executive summary",
      points: ["$1.2B today, $2.0B target, about 11% a year (assumptions)", "Growth has halved in four years", "Six metros fit a compact store", "A 90-day pilot of two compact stores comes first"],
      notes: "Two minutes. This page is the whole talk. Read the banner, then the three numbers, then stop. If the board remembers one page, it should be this one.",
    },
    {
      title: "Northwind's growth has halved in four years because 140 ageing big-box stores still carry four fifths of sales.",
      kicker: "A  Starting point",
      points: ["Growth fell from 13% in FY22 to 6% in FY26", "81% of sales go through the big boxes", "One in three online orders arrives through marketplaces"],
      notes: "One and a half minutes. Point at the last bar. The stores still make money; the problem is that they can no longer carry the growth alone.",
    },
    {
      title: "Growth levers",
      kicker: "Section B",
      dark: true,
      notes: "Ten seconds. Divider: the agenda again with B lit. Say \"so where does the $0.8B come from\" and move on.",
    },
    {
      title: "Refitting the existing stores is the largest of four levers that add $0.8B and take Northwind to $2.0B by FY31.",
      kicker: "B  Growth levers",
      points: ["Refit existing stores +$0.28B", "Compact stores in new metros +$0.24B", "Online and the app +$0.18B", "Trade sales to hotels and offices +$0.10B"],
      notes: "Two minutes. Walk the bridge left to right and stop on the refit bar. Then the small chart: today's path reaches $1.7B, the plan $2.0B. Every number is an assumption; say so once.",
    },
    {
      title: "Six metros have both the online demand and the floor space for a compact Northwind store; the rest are served from hubs.",
      kicker: "B  Growth levers",
      points: ["Demand: online orders per household", "Supply: mid-size retail space", "Open compact stores where both are high"],
      notes: "One and a half minutes. Only the top-right quadrant matters. Name Boise and Richmond, the two pilot metros.",
    },
    {
      title: "Each channel gets one job, and new spend goes to the app, where Northwind keeps the customer relationship.",
      kicker: "C  Channels and guardrails",
      points: ["Big boxes: whole rooms", "Compact stores: new metros", "App: repeat buying", "Marketplaces: first-time buyers only"],
      notes: "Two minutes. Read the highlighted row, then the guardrail strip: these five limits are what the board is asked to approve.",
    },
    {
      title: "Of three ways to grow, only refitting and expanding reaches $2.0B by FY31 while holding margin",
      kicker: "D  Plan and decisions",
      points: ["Defend the core: $0.10B in, $1.7B in FY31 (assumptions)", "Refit and expand: $0.24B in, $2.0B in FY31 (assumptions)", "Go online-first: $0.09B in, $1.8B in FY31, margin falls (assumptions)"],
      notes: "One minute. Show that we looked at the alternatives. Point at the ringed card, then read the banner: only B reaches the target at today's margin, and the pilot caps the downside.",
    },
    {
      title: "A 90-day pilot of two compact stores comes before the roll-out, and the board decides two things today.",
      kicker: "D  Plan and decisions",
      points: ["Pilot: Boise and Richmond, 90 days", "Refit, expand, scale: FY27–FY31", "$0.24B over five years (assumption)", "Decide now: the pilot and the guardrails"],
      notes: "One and a half minutes. End on the two decisions. Say them, then stop and let the room answer.",
    },
    {
      title: "The first year runs in six workstreams, and the pilot readout in month 3 gates the first refit wave",
      kicker: "D  Plan and decisions",
      points: ["Pilot in months 1–3, readout at the end of month 3", "Refit wave 1: 20 stores, months 4–10", "App, trade desk and data platform run alongside"],
      notes: "Forty-five seconds. Follow the blue line: pilot, readout, refits. If the pilot slips, everything on that line slips, which is why it gets the first hires.",
    },
    {
      title: "Thank you",
      kicker: "Questions",
      dark: true,
      notes: "Take questions. The executive summary is slide 4 (Home, then Right three times) for the first one.",
    },
    {
      title: "Appendix",
      kicker: "Backup pages",
      dark: true,
      notes: "Not presented. Backup for questions on how the pilot will be tracked.",
    },
    {
      title: "Every two weeks the steering committee sees five pilot numbers against target, and each miss comes with a response",
      kicker: "Appendix",
      points: ["Sales per sq ft: at risk", "App repeat rate: on track", "Sales made at a discount: off track", "Gross margin: on track", "Trade desk pipeline: at risk"],
      notes: "Only if asked how the pilot will be governed. The values are illustrative; the point is the rhythm: every two weeks, and anything off track twice goes to the board.",
    },
  ],
} satisfies SlideDeckProps

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.sldk {
  --sldk-ink: #000; --sldk-surface: #fff; --sldk-accent: var(--pane-accent, #0060e2);
  --sldk-t1: color-mix(in oklab, var(--sldk-ink) 88%, transparent);
  --sldk-t2: color-mix(in oklab, var(--sldk-ink) 61%, transparent);
  --sldk-t3: color-mix(in oklab, var(--sldk-ink) 45%, transparent);
  --sldk-t4: color-mix(in oklab, var(--sldk-ink) 27%, transparent);
  --sldk-fill: color-mix(in oklab, var(--sldk-ink) 6%, transparent);
  --sldk-line: color-mix(in oklab, var(--sldk-ink) 8%, transparent);
  --sldk-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --sldk-ease: cubic-bezier(.22, 1, .36, 1);
  --sldk-radius: 16px;
  --sldk-num: var(--sldk-font, var(--pane-font, Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif));
  position: relative; container: sldk / inline-size; width: 100%; min-width: 0; outline: none;
  font: 13px/20px var(--sldk-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif));
  color: var(--sldk-t1); -webkit-font-smoothing: antialiased; text-align: left;
}
:is(.dark, [data-theme="dark"]) .sldk {
  --sldk-ink: #fff; --sldk-surface: #1c1c1e; --sldk-accent: var(--pane-accent, #4d8dff);
  --sldk-t1: color-mix(in oklab, var(--sldk-ink) 90%, transparent);
  --sldk-t2: color-mix(in oklab, var(--sldk-ink) 62%, transparent);
  --sldk-t3: color-mix(in oklab, var(--sldk-ink) 46%, transparent);
  --sldk-t4: color-mix(in oklab, var(--sldk-ink) 28%, transparent);
  --sldk-fill: color-mix(in oklab, var(--sldk-ink) 8%, transparent);
  --sldk-line: color-mix(in oklab, var(--sldk-ink) 11%, transparent);
  --sldk-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
}
html[data-style="mono"] .sldk {
  --sldk-accent: var(--sldk-ink); --sldk-radius: 6px; --sldk-shadow: 0 0 0 1px rgb(0 0 0 / .14);
  --sldk-num: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
}
html[data-style="mono"].dark .sldk { --sldk-shadow: 0 0 0 1px rgb(255 255 255 / .16) }
html[data-style="glass"] .sldk {
  --sldk-ink: var(--pane-ink); --sldk-surface: var(--pane-solid); --sldk-accent: var(--pane-accent);
  --sldk-t1: var(--pane-t1); --sldk-t2: var(--pane-t2); --sldk-t3: var(--pane-t3); --sldk-t4: var(--pane-t4);
  --sldk-shadow: var(--pane-shadow); --sldk-ease: var(--pane-ease); --sldk-font: var(--pane-font); --sldk-radius: 24px;
  --sldk-line: color-mix(in oklab, var(--pane-ink) 12%, transparent);
}

.sldk *, .sldk *::before, .sldk *::after { box-sizing: border-box }
:where(.sldk) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; -webkit-tap-highlight-color: transparent }
:where(.sldk) p, :where(.sldk) ol, :where(.sldk) ul, :where(.sldk) li, :where(.sldk) h2 { margin: 0; padding: 0; list-style: none }
.sldk-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }

/* The presenter: a raised surface holding the stage, the progress line and the controls */
.sldk-wrap { display: flex; flex-direction: column; gap: 10px; padding: 10px; border-radius: var(--sldk-radius); background: var(--sldk-surface); box-shadow: var(--sldk-shadow) }
html[data-style="glass"] .sldk-wrap { background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .sldk-wrap { -webkit-backdrop-filter: blur(16px) saturate(1.8); backdrop-filter: blur(16px) saturate(1.8) }
  html[data-style="glass"].dark .sldk-wrap { -webkit-backdrop-filter: blur(16px) saturate(1.7); backdrop-filter: blur(16px) saturate(1.7) }
  html[data-style="glass"][data-refract] .sldk-wrap { -webkit-backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06); backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06) }
  html[data-style="glass"].dark[data-refract] .sldk-wrap { -webkit-backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8); backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .sldk-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.sldk-main { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px }
.sldk-stage { position: relative; min-width: 0 }
.sldk-frame {
  position: relative; width: 100%; aspect-ratio: 16 / 9; margin: 0 auto; overflow: hidden;
  border-radius: calc(var(--sldk-radius) - 8px); background: var(--sldk-paper, #fff); box-shadow: 0 0 0 1px var(--sldk-line);
}
html[data-style="mono"] .sldk-frame { border-radius: 2px }
.sldk-layer { position: absolute; inset: 0; background: var(--sldk-paper, #fff) }
.sldk-layer > *, .sldk-thumb-frame > * { border-radius: 0 !important; box-shadow: none !important }
:is(.dark, [data-theme="dark"]) .sldk { --sldk-paper: #15181d }
.sldk-layer[data-cur] { z-index: 1; animation: sldk-cut .2s var(--sldk-ease) backwards }
@keyframes sldk-cut { from { opacity: 0 } }

/* Speaker notes: under the stage, or beside it when the deck is wide */
.sldk-notes { display: flex; flex-direction: column; gap: 10px; min-width: 0; padding: 14px 16px 16px; border-radius: calc(var(--sldk-radius) - 6px); background: var(--sldk-fill) }
.sldk-notes-h { display: flex; justify-content: space-between; gap: 12px; font-size: 12.5px; font-weight: 500; color: var(--sldk-t3) }
.sldk-notes-body { font-size: 15px; line-height: 23px; color: var(--sldk-t1); text-wrap: pretty; overflow-wrap: anywhere }
.sldk-notes-body[data-empty] { color: var(--sldk-t3) }
.sldk-next { margin-top: auto; padding-top: 10px; border-top: 1px solid var(--sldk-line); font-size: 12.5px; line-height: 18px; color: var(--sldk-t3) }
.sldk-next b { display: block; font-weight: 500; color: var(--sldk-t2) }
@container sldk (min-width: 900px) {
  .sldk[data-notes] .sldk-main { grid-template-columns: minmax(0, 1fr) clamp(240px, 26cqi, 320px) }
}

/* Progress */
.sldk-progress { position: relative; height: 2px; margin: 0 2px; border-radius: 2px; background: var(--sldk-fill); overflow: hidden }
.sldk-progress i { position: absolute; inset: 0; background: var(--sldk-accent); transform-origin: 0 50%; transform: scaleX(var(--p, 0)); transition: transform .32s var(--sldk-ease) }

/* Controls */
.sldk-bar { display: flex; align-items: center; gap: 4px; min-height: 36px; padding: 0 2px }
.sldk-btn {
  display: inline-grid; place-items: center; width: 34px; height: 34px; border-radius: 9px; color: var(--sldk-t2);
  transition: background-color .16s var(--sldk-ease), color .16s var(--sldk-ease), transform .16s var(--sldk-ease);
}
.sldk-btn svg { width: 17px; height: 17px; stroke-width: 1.75 }
@media (hover: hover) { .sldk-btn:hover:not(:disabled) { background: var(--sldk-fill); color: var(--sldk-t1) } }
.sldk-btn:active:not(:disabled) { transform: scale(.94) }
.sldk-btn:disabled { color: var(--sldk-t4); cursor: default }
.sldk-btn[aria-pressed="true"] { background: var(--sldk-fill); color: var(--sldk-t1) }
.sldk :focus-visible { outline: 2px solid var(--sldk-accent); outline-offset: 2px }
.sldk:focus-visible { outline: 2px solid var(--sldk-accent); outline-offset: 3px; border-radius: var(--sldk-radius) }
.sldk-count { margin: 0 8px 0 4px; font: 500 13px/20px var(--sldk-num); color: var(--sldk-t1); font-variant-numeric: tabular-nums; white-space: nowrap }
.sldk-count span { color: var(--sldk-t3) }
.sldk-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--sldk-t2) }
.sldk-sep { width: 1px; height: 18px; margin: 0 4px; background: var(--sldk-line) }
.sldk-timer { display: inline-flex; align-items: center; gap: 2px }
.sldk-clock { padding: 0 6px 0 2px; font: 500 13px/20px var(--sldk-num); color: var(--sldk-t1); font-variant-numeric: tabular-nums; white-space: nowrap }
.sldk-clock span { color: var(--sldk-t3) }
.sldk-clock[data-idle] { color: var(--sldk-t3) }
@container sldk (max-width: 560px) {
  .sldk-title, .sldk-sep { display: none }
  .sldk-bar { justify-content: space-between; gap: 0 }
  .sldk-clock span { display: none }
}
@container sldk (max-width: 400px) { .sldk-reset { display: none } .sldk-count { margin: 0 2px } .sldk-btn { width: 30px } }

/* Overview */
.sldk-over {
  position: absolute; inset: 0; z-index: 5; overflow: auto; overscroll-behavior: contain; padding: 14px;
  border-radius: calc(var(--sldk-radius) - 8px); background: var(--sldk-surface);
  animation: sldk-cut .2s var(--sldk-ease) backwards;
}
html[data-style="glass"] .sldk-over { background: var(--pane-solid) }
.sldk-over-h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 0 2px 12px; font-size: 13px; font-weight: 500; color: var(--sldk-t1) }
.sldk-over-h span { font-weight: 400; font-size: 12.5px; color: var(--sldk-t3) }
.sldk-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px }
@container sldk (min-width: 620px) { .sldk-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) } }
@container sldk (min-width: 980px) { .sldk-grid { grid-template-columns: repeat(4, minmax(0, 1fr)) } }
.sldk-thumb { display: flex; flex-direction: column; gap: 6px; width: 100%; min-width: 0; border-radius: 8px; text-align: left }
.sldk-thumb-frame { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 6px; background: var(--sldk-paper, #fff); box-shadow: 0 0 0 1px var(--sldk-line); pointer-events: none; transition: box-shadow .16s var(--sldk-ease) }
html[data-style="mono"] .sldk-thumb-frame { border-radius: 2px }
.sldk-thumb[aria-current] .sldk-thumb-frame { box-shadow: 0 0 0 2px var(--sldk-accent) }
@media (hover: hover) { .sldk-thumb:hover .sldk-thumb-frame { box-shadow: 0 0 0 1px var(--sldk-t4) } .sldk-thumb[aria-current]:hover .sldk-thumb-frame { box-shadow: 0 0 0 2px var(--sldk-accent) } }
.sldk-thumb-cap { display: flex; gap: 8px; min-width: 0; font-size: 12.5px; line-height: 17px; color: var(--sldk-t2) }
.sldk-thumb-cap b { font: 500 12.5px/17px var(--sldk-num); color: var(--sldk-t1); font-variant-numeric: tabular-nums }
.sldk-thumb-cap span { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical }

/* Fullscreen: the stage fills the screen and the slide fits both ways */
.sldk:fullscreen { background: #0b0d10; display: flex; flex-direction: column; justify-content: center; padding: 16px; color-scheme: dark }
.sldk:fullscreen .sldk-wrap { flex: 1; min-height: 0; background: transparent; box-shadow: none; padding: 0; --sldk-ink: #fff; --sldk-t1: rgb(255 255 255 / .9); --sldk-t2: rgb(255 255 255 / .62); --sldk-t3: rgb(255 255 255 / .46); --sldk-t4: rgb(255 255 255 / .28); --sldk-fill: rgb(255 255 255 / .08); --sldk-line: rgb(255 255 255 / .12); -webkit-backdrop-filter: none; backdrop-filter: none }
.sldk:fullscreen .sldk-main { flex: 1; min-height: 0 }
.sldk:fullscreen .sldk-stage { container-type: size; display: grid; place-items: center }
.sldk:fullscreen .sldk-frame { width: min(100cqw, calc(100cqh * 16 / 9)); border-radius: 0; box-shadow: none }

@media (prefers-reduced-motion: reduce) {
  .sldk-layer[data-cur], .sldk-over { animation: none }
  .sldk-progress i { transition: none }
}

/* The plain text slide, on the shared 1920×1080 system */
.sldk-ps {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-warm: #a8742c;
  --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb;
  --sl-warm-on-ink: color-mix(in oklab, var(--sl-warm) 82%, #fff);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  --sl-banner: #0f1419; --sl-on-banner: #fff;
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: var(--sl-paper); color: var(--sl-ink);
}
:is(.dark, [data-theme="dark"]) .sldk-ps { --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37 }
html[data-style="mono"] .sldk-ps { --sl-accent: var(--sl-ink); --sl-warm: var(--sl-ink); --sl-warm-on-ink: rgb(255 255 255 / .72) }
.sldk-ps[data-dark] { background: var(--sl-banner); color: var(--sl-on-banner) }
.sldk-ps-c {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0; transform: scale(var(--sldk-s, .25));
  padding: 80px 96px; font: 400 28px/1.4 var(--sl-font); letter-spacing: -.005em; -webkit-font-smoothing: antialiased;
}
.sldk-ps-k { font-size: 24px; font-weight: 600; color: var(--sl-warm) }
.sldk-ps[data-dark] .sldk-ps-k { color: var(--sl-warm-on-ink) }
.sldk-ps-t { margin-top: 24px; max-width: 1640px; font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; text-wrap: balance }
.sldk-ps[data-dark] .sldk-ps-c { display: flex; flex-direction: column; justify-content: center }
.sldk-ps[data-dark] .sldk-ps-t { font-size: 120px; line-height: 1.02; letter-spacing: -.035em; order: 1 }
.sldk-ps[data-dark] .sldk-ps-k { order: 2; margin-top: 28px; font-size: 40px; font-weight: 600 }
.sldk-ps-l { margin-top: 64px; display: grid; gap: 22px; max-width: 1280px }
.sldk-ps-l li { position: relative; padding: 0 0 22px 40px; border-bottom: 1.5px solid var(--sl-g3); font-size: 34px; line-height: 1.3; color: var(--sl-g1) }
.sldk-ps-l li:last-child { border-bottom: 0 }
.sldk-ps-l li::before { content: ""; position: absolute; left: 4px; top: .5em; width: 12px; height: 12px; border-radius: 50%; background: var(--sl-warm) }
.sldk-ps-n { position: absolute; right: 96px; bottom: 44px; font-size: 20px; color: var(--sl-g2); font-variant-numeric: tabular-nums }
.sldk-ps[data-dark] .sldk-ps-n { color: rgb(255 255 255 / .4) }
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .sldk { --sldk-ink: #000; --sldk-surface: #fff; --sldk-accent: #111; --sldk-shadow: 0 0 0 1px rgb(0 0 0 / .14); --sldk-ease: cubic-bezier(.2, .9, .1, 1); --sldk-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"] .sldk { --sldk-paper: #fff; --sldk-sheet: #fff; --sldk-signal: #111 }
html[data-style="mono"].dark .sldk { --sldk-ink: #fff; --sldk-surface: #0a0a0a; --sldk-accent: #f2f2f2; --sldk-shadow: 0 0 0 1px rgb(255 255 255 / .16); --sldk-ease: cubic-bezier(.2, .9, .1, 1); --sldk-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .sldk { --sldk-paper: #000; --sldk-sheet: #0a0a0a; --sldk-signal: #f2f2f2 }
html[data-style="glass"] .sldk { --sldk-ink: var(--pane-ink); --sldk-surface: var(--pane-solid); --sldk-accent: var(--pane-accent); --sldk-shadow: var(--pane-shadow); --sldk-ease: var(--pane-ease); --sldk-font: var(--pane-font) }
html[data-style="glass"] .sldk { --sldk-t1: var(--pane-t1); --sldk-t2: var(--pane-t2); --sldk-t3: var(--pane-t3); --sldk-t4: var(--pane-t4) }
html[data-style="glass"] .sldk { --sldk-paper: transparent; --sldk-sheet: var(--pane-solid); --sldk-signal: var(--pane-accent) }
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const REDUCED = "(prefers-reduced-motion: reduce)"

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(REDUCED)
      mq.addEventListener("change", cb)
      return () => mq.removeEventListener("change", cb)
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  )
}

/** Writes the canvas scale (container width / 1920) to a CSS variable; no React re-render. */
function useFit(ref: React.RefObject<HTMLElement | null>, name: string) {
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const set = () => el.style.setProperty(name, String(el.clientWidth / 1920))
    set()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, name])
}

function clock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

/** A text slide on the shared 1920×1080 system, used when a slide has no `content`. */
function PlainSlide({ slide, number }: { slide: SlideDeckSlide; number: number }) {
  const ref = React.useRef<HTMLElement>(null)
  useFit(ref, "--sldk-s")
  return (
    <section ref={ref} className="sldk-ps" data-dark={slide.dark ? "" : undefined} aria-roledescription="slide" aria-label={slide.title}>
      <div className="sldk-ps-c">
        {slide.kicker ? <p className="sldk-ps-k">{slide.kicker}</p> : null}
        <h2 className="sldk-ps-t">{slide.title}</h2>
        {slide.points?.length ? (
          <ul className="sldk-ps-l">
            {slide.points.slice(0, 5).map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        ) : null}
        {!slide.dark ? <p className="sldk-ps-n">{number}</p> : null}
      </div>
    </section>
  )
}

/** Elapsed time against the talk's length; re-renders itself once a second only while running. */
function TimerClock({ base, since, minutes }: { base: number; since: number | null; minutes: number }) {
  const [, tick] = React.useReducer((n: number) => n + 1, 0)
  React.useEffect(() => {
    if (since == null) return
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [since])
  const elapsed = base + (since == null ? 0 : Date.now() - since)
  const idle = since == null && base === 0
  return (
    <span className="sldk-clock" data-idle={idle ? "" : undefined} role="timer" aria-label={`Elapsed ${clock(elapsed)}${minutes ? ` of ${minutes} minutes` : ""}`}>
      {clock(elapsed)}
      {minutes ? <span> / {clock(minutes * 60000)}</span> : null}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

/**
 * Slide Deck – the presenter that turns Pane slides into a talk.
 *
 * A stage shows the current slide scaled to fit, with a thin progress line, a slide counter, a presenter timer
 * against the talk's length, speaker notes per slide (N), an overview grid of thumbnails (G) with arrow-key
 * navigation, and fullscreen (F). Left/Right, Space, PageUp/PageDown, Home and End move through the talk; each move
 * is a fast cross-cut (an instant cut with reduced motion) and is announced as "Slide 3 of 10: <title>".
 *
 * ```tsx
 * <SlideDeck
 *   label="Northwind five-year plan"
 *   minutes={15}
 *   slides={[
 *     { title: "Northwind Home: from $1.2B to $2B", content: <SlideCover />, notes: "Open with the ask." },
 *     { title: "Agenda", content: <SlideAgenda /> },
 *     { title: "Four levers add $0.8B", kicker: "B Growth levers", points: ["Refit existing stores +$0.28B"] },
 *   ]}
 * />
 * ```
 *
 * A slide is `{ title, notes, content }`, where `content` is any slide element (a Pane slide scales itself to the
 * stage). Without `content` the deck draws a plain text slide from `kicker`, `title` and `points` on the same
 * 1920×1080 system, so `DEFAULT_SLIDE_DECK` (plain data) is a complete outline of a 15-minute Northwind talk.
 * Thumbnails render inside `[data-slide-still]`, which tells Pane slides to skip their entrance build.
 */
export function SlideDeck({
  slides = DEFAULT_SLIDE_DECK.slides,
  label = DEFAULT_SLIDE_DECK.label,
  minutes = DEFAULT_SLIDE_DECK.minutes,
  start = 0,
  index: indexProp,
  onIndexChange,
  defaultNotesOpen = false,
  className,
}: SlideDeckProps) {
  const id = React.useId()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const gridRef = React.useRef<HTMLOListElement>(null)
  const reduce = usePrefersReducedMotion()
  const n = slides.length

  const [inner, setInner] = React.useState(() => Math.min(Math.max(0, start), Math.max(0, n - 1)))
  const cur = Math.min(Math.max(0, indexProp ?? inner), Math.max(0, n - 1))
  const [prev, setPrev] = React.useState<number | null>(null)
  const [notes, setNotes] = React.useState(defaultNotesOpen)
  const [over, setOver] = React.useState(false)
  const [fs, setFs] = React.useState(false)
  const [say, setSay] = React.useState("")
  const [timer, setTimer] = React.useState<{ base: number; since: number | null }>({ base: 0, since: null })

  const startTimer = React.useCallback(() => setTimer((t) => (t.since == null ? { base: t.base, since: Date.now() } : t)), [])
  const toggleTimer = () =>
    setTimer((t) => (t.since == null ? { base: t.base, since: Date.now() } : { base: t.base + Date.now() - t.since, since: null }))
  const resetTimer = () => setTimer({ base: 0, since: null })

  const go = React.useCallback(
    (to: number) => {
      const next = Math.min(Math.max(0, to), n - 1)
      if (next === cur || n === 0) return
      setPrev(reduce ? null : cur)
      if (indexProp == null) setInner(next)
      onIndexChange?.(next)
      setSay(`Slide ${next + 1} of ${n}: ${slides[next].title}`)
      if (timer.since == null && timer.base === 0) startTimer()
    },
    [cur, n, reduce, indexProp, onIndexChange, slides, timer, startTimer],
  )

  // The previous slide stays under the new one only for the length of the cut.
  React.useEffect(() => {
    if (prev == null) return
    const t = window.setTimeout(() => setPrev(null), 320)
    return () => window.clearTimeout(t)
  }, [prev, cur])

  // Fullscreen state follows the browser (Esc leaves fullscreen without our help).
  React.useEffect(() => {
    const on = () => setFs(document.fullscreenElement === rootRef.current)
    document.addEventListener("fullscreenchange", on)
    return () => document.removeEventListener("fullscreenchange", on)
  }, [])

  const toggleFullscreen = () => {
    const el = rootRef.current
    if (!el) return
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {})
      return
    }
    if (!el.requestFullscreen || document.fullscreenEnabled === false) {
      setSay("Fullscreen is not available here")
      return
    }
    el.requestFullscreen()
      .then(() => el.focus({ preventScroll: true }))
      .catch(() => setSay("Fullscreen is not available here"))
  }

  const openOverview = () => setOver(true)
  const closeOverview = (focusRoot = true) => {
    setOver(false)
    if (focusRoot) requestAnimationFrame(() => rootRef.current?.focus({ preventScroll: true }))
  }

  // Opening the overview moves focus to the current thumbnail.
  React.useEffect(() => {
    if (!over) return
    const btn = gridRef.current?.querySelector<HTMLButtonElement>(`[data-i="${cur}"]`)
    btn?.focus({ preventScroll: true })
    btn?.scrollIntoView({ block: "nearest" })
  }, [over, cur])

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
    const tag = (e.target as HTMLElement).tagName
    if ((e.key === " " || e.key === "Enter") && (tag === "BUTTON" || tag === "INPUT" || tag === "TEXTAREA")) return
    if (over) return
    const k = e.key
    let handled = true
    if (k === "ArrowRight" || k === "PageDown" || (k === " " && !e.shiftKey)) go(cur + 1)
    else if (k === "ArrowLeft" || k === "PageUp" || (k === " " && e.shiftKey)) go(cur - 1)
    else if (k === "Home") go(0)
    else if (k === "End") go(n - 1)
    else if (k === "n" || k === "N") setNotes((v) => !v)
    else if (k === "g" || k === "G") openOverview()
    else if (k === "f" || k === "F") toggleFullscreen()
    else handled = false
    if (handled) e.preventDefault()
  }

  const onGridKeyDown = (e: React.KeyboardEvent<HTMLOListElement>) => {
    const items = Array.from(gridRef.current?.querySelectorAll<HTMLButtonElement>(".sldk-thumb") ?? [])
    const at = items.indexOf(document.activeElement as HTMLButtonElement)
    const top = items[0]?.offsetTop ?? 0
    const cols = Math.max(1, items.filter((b) => b.offsetTop === top).length)
    let to = -1
    if (e.key === "ArrowRight") to = at + 1
    else if (e.key === "ArrowLeft") to = at - 1
    else if (e.key === "ArrowDown") to = at + cols
    else if (e.key === "ArrowUp") to = at - cols
    else if (e.key === "Home") to = 0
    else if (e.key === "End") to = items.length - 1
    else if (e.key === "Escape" || e.key === "g" || e.key === "G") {
      e.preventDefault()
      e.stopPropagation()
      closeOverview()
      return
    }
    if (to === -1) return
    e.preventDefault()
    e.stopPropagation()
    const target = items[Math.min(Math.max(0, to), items.length - 1)]
    target?.focus()
    target?.scrollIntoView({ block: "nearest" })
  }

  const pick = (i: number) => {
    go(i)
    closeOverview()
  }

  if (!n) return null
  const render = (i: number) => slides[i].content ?? <PlainSlide slide={slides[i]} number={i + 1} />
  const slide = slides[cur]
  const nextSlide = slides[cur + 1]
  const layers = prev != null && prev !== cur && prev < n ? [prev, cur] : [cur]

  return (
    <div
      ref={rootRef}
      className={cn("sldk", className)}
      role="region"
      aria-roledescription="slide deck"
      aria-label={label}
      aria-keyshortcuts="ArrowLeft ArrowRight Space PageUp PageDown Home End G N F"
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-notes={notes ? "" : undefined}
      data-fullscreen={fs ? "" : undefined}
    >
      <style href="slide-deck" precedence="default">{CSS}</style>
      <div className="sldk-wrap">
        <div className="sldk-main">
          <div className="sldk-stage">
            <div className="sldk-frame">
              {layers.map((i) => (
                <div
                  key={i}
                  className="sldk-layer"
                  data-cur={i === cur ? "" : undefined}
                  aria-hidden={i === cur ? undefined : true}
                  inert={i === cur ? undefined : true}
                >
                  {render(i)}
                </div>
              ))}
            </div>
          </div>

          {notes ? (
            <aside className="sldk-notes" aria-labelledby={`${id}-nh`}>
              <p className="sldk-notes-h" id={`${id}-nh`}>
                Speaker notes
                <span>Slide {cur + 1}</span>
              </p>
              <p className="sldk-notes-body" data-empty={slide.notes ? undefined : ""}>
                {slide.notes || "No notes for this slide."}
              </p>
              <p className="sldk-next">
                {nextSlide ? (
                  <>
                    Next
                    <b>{nextSlide.title}</b>
                  </>
                ) : (
                  "Last slide"
                )}
              </p>
            </aside>
          ) : null}

          {over ? (
            <div className="sldk-over" role="dialog" aria-label="All slides">
              <p className="sldk-over-h">
                All slides
                <span>Arrows to move, Enter to open, Esc to close</span>
              </p>
              <ol ref={gridRef} className="sldk-grid" onKeyDown={onGridKeyDown}>
                {slides.map((s, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      className="sldk-thumb"
                      data-i={i}
                      aria-current={i === cur ? "true" : undefined}
                      aria-label={`Slide ${i + 1}: ${s.title}`}
                      onClick={() => pick(i)}
                    >
                      <span className="sldk-thumb-frame" data-slide-still="" aria-hidden="true" inert>
                        {render(i)}
                      </span>
                      <span className="sldk-thumb-cap" aria-hidden="true">
                        <b>{i + 1}</b>
                        <span>{s.title}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>

        <div className="sldk-progress" aria-hidden="true">
          <i style={{ ["--p" as string]: (cur + 1) / n }} />
        </div>

        <div className="sldk-bar" role="toolbar" aria-label="Deck controls">
          <button type="button" className="sldk-btn" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label="Previous slide" aria-keyshortcuts="ArrowLeft" title="Previous (←)">
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className="sldk-btn" onClick={() => go(cur + 1)} disabled={cur === n - 1} aria-label="Next slide" aria-keyshortcuts="ArrowRight" title="Next (→)">
            <ChevronRight aria-hidden="true" />
          </button>
          <p className="sldk-count" aria-label={`Slide ${cur + 1} of ${n}`}>
            {cur + 1}
            <span> / {n}</span>
          </p>
          <p className="sldk-title" aria-hidden="true">{slide.title}</p>
          <span className="sldk-sep" aria-hidden="true" />
          <span className="sldk-timer">
            <TimerClock base={timer.base} since={timer.since} minutes={minutes} />
            <button type="button" className="sldk-btn" onClick={toggleTimer} aria-label={timer.since == null ? "Start timer" : "Pause timer"} title={timer.since == null ? "Start timer" : "Pause timer"}>
              {timer.since == null ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </button>
            <button type="button" className="sldk-btn sldk-reset" onClick={resetTimer} disabled={timer.base === 0 && timer.since == null} aria-label="Reset timer" title="Reset timer">
              <RotateCcw aria-hidden="true" />
            </button>
          </span>
          <span className="sldk-sep" aria-hidden="true" />
          <button type="button" className="sldk-btn" onClick={() => setNotes((v) => !v)} aria-pressed={notes} aria-label="Speaker notes" aria-keyshortcuts="N" title="Speaker notes (N)">
            <StickyNote aria-hidden="true" />
          </button>
          <button type="button" className="sldk-btn" onClick={() => (over ? closeOverview() : openOverview())} aria-pressed={over} aria-label="All slides" aria-keyshortcuts="G" title="All slides (G)">
            <LayoutGrid aria-hidden="true" />
          </button>
          <button type="button" className="sldk-btn" onClick={toggleFullscreen} aria-pressed={fs} aria-label={fs ? "Leave fullscreen" : "Fullscreen"} aria-keyshortcuts="F" title={fs ? "Leave fullscreen (F)" : "Fullscreen (F)"}>
            {fs ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
          </button>
        </div>
      </div>
      <p className="sldk-sr" aria-live="polite" aria-atomic="true">
        {say}
      </p>
    </div>
  )
}

export default SlideDeck
