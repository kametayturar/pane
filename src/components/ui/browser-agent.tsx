"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

/** Pane's six status words (see the agent-UI guide). A paused run is still `running`. */
export type BrowserAgentStatus = "queued" | "running" | "waiting" | "done" | "failed" | "cancelled"

export type BrowserAgentStep = {
  id: string
  /** What the agent does, as a verb: "Open", "Type", "Click", "Select", "Read". */
  verb: string
  /** What it does it to, in words: "Full name", "Submit order". */
  target: string
  /** What happened, shown once the step is finished: "Order NW-20931 placed". */
  result?: string
  /** The page element the cursor goes to: the `data-bwa-target` value of an element on the page. Leave out for a step with no target (Open, Wait). */
  at?: string
  /** Text the step types into its target; the page shows it once the step is done. */
  value?: string
  /** Stop before this step and ask. The title names the action, the detail its consequence. */
  approval?: { title: string; detail?: string; approveLabel?: string; denyLabel?: string }
  /** The step fails; `result` is the error. The run stops as `failed`. */
  fails?: boolean
}

/** What a page needs to draw itself at a moment of the run. */
export type BrowserAgentPageState = {
  /** Values typed so far, keyed by the step's `at`. */
  filled: Record<string, string>
  /** Targets of finished steps (a clicked option shows as chosen). */
  done: ReadonlySet<string>
  /** The target the agent is on right now. */
  active?: string
}

export type BrowserAgentProps = {
  /** The steps the agent takes, in order. Defaults to a checkout at Northwind Supply that stops before Submit order. */
  steps?: BrowserAgentStep[]
  /** The address shown in the browser bar. */
  url?: string
  /** The page in the frame. Mark every element a step points at with `data-bwa-target="<at>"`. Defaults to the Northwind checkout. */
  page?: (state: BrowserAgentPageState) => React.ReactNode
  /** Start the run on mount. Otherwise it waits as `queued` until Start. */
  autoplay?: boolean
  /** The name on the cursor tag. */
  agentName?: string
  /** Called when the user takes the browser over (the run pauses). */
  onTakeOver?: () => void
  /** Called when the user hands control back to the agent. */
  onHandBack?: () => void
  /** Called with `true` on Pause and `false` on Resume. */
  onPause?: (paused: boolean) => void
  /** Called when the user approves the step the agent stopped before. */
  onApprove?: (step: BrowserAgentStep) => void
  /** Called when the user denies it; the run ends as `cancelled`. */
  onDeny?: (step: BrowserAgentStep) => void
  /** Called whenever the run's status word changes. */
  onStatusChange?: (status: BrowserAgentStatus) => void
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                Sample data                                 */
/* -------------------------------------------------------------------------- */

/** A checkout at Northwind Supply: six steps, then the agent stops before Submit order and asks. */
export const DEFAULT_BROWSER_AGENT: BrowserAgentStep[] = [
  { id: "open", verb: "Open", target: "northwind.example/checkout", result: "Checkout loaded, 1 item in the cart" },
  { id: "name", verb: "Type", target: "Full name", at: "name", value: "Ada Okafor", result: "Filled from the request" },
  { id: "address", verb: "Type", target: "Street address", at: "address", value: "14 Harbour Row, Leith", result: "Matches the saved address" },
  { id: "ship", verb: "Select", target: "Standard delivery", at: "ship-standard", result: "Arrives Thu 12 Dec, free" },
  { id: "promo", verb: "Apply", target: "Code WINTER10", at: "promo", value: "WINTER10", result: "−€14.80 off the lamp" },
  { id: "total", verb: "Read", target: "Order total", at: "total", result: "€133.20, under the €150 limit" },
  {
    id: "submit",
    verb: "Click",
    target: "Submit order",
    at: "submit",
    result: "Order NW-20931 placed",
    approval: { title: "Submit order", detail: "Charges €133.20 to the card ending 4417. It can't be undone from here.", approveLabel: "Submit order", denyLabel: "Stop here" },
  },
]

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.bwa {
  --bwa-ink: #000;
  --bwa-surface: #fff;
  --bwa-accent: #0060e2;
  --bwa-danger: #d92d20;
  --bwa-t1: color-mix(in oklab, var(--bwa-ink) 88%, transparent);
  --bwa-t2: color-mix(in oklab, var(--bwa-ink) 61%, transparent);
  --bwa-t3: color-mix(in oklab, var(--bwa-ink) 45%, transparent);
  --bwa-t4: color-mix(in oklab, var(--bwa-ink) 27%, transparent);
  --bwa-fill: color-mix(in oklab, var(--bwa-ink) 5%, transparent);
  --bwa-fill2: color-mix(in oklab, var(--bwa-ink) 8%, transparent);
  --bwa-line: color-mix(in oklab, var(--bwa-ink) 8%, transparent);
  --bwa-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --bwa-ease: cubic-bezier(.22, 1, .36, 1);
  position: relative; container-type: inline-size; width: 100%; max-width: 1040px;
  font-family: var(--bwa-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif));
  font-size: 13px; line-height: 20px; color: var(--bwa-t1); -webkit-font-smoothing: antialiased; text-align: left;
}
:is(.dark, [data-theme="dark"]) .bwa {
  --bwa-ink: #fff;
  --bwa-surface: #1c1c1e;
  --bwa-accent: #4d8dff;
  --bwa-danger: #ff6b60;
  --bwa-t1: color-mix(in oklab, var(--bwa-ink) 90%, transparent);
  --bwa-t2: color-mix(in oklab, var(--bwa-ink) 62%, transparent);
  --bwa-t3: color-mix(in oklab, var(--bwa-ink) 46%, transparent);
  --bwa-t4: color-mix(in oklab, var(--bwa-ink) 28%, transparent);
  --bwa-fill: color-mix(in oklab, var(--bwa-ink) 6%, transparent);
  --bwa-fill2: color-mix(in oklab, var(--bwa-ink) 10%, transparent);
  --bwa-line: color-mix(in oklab, var(--bwa-ink) 10%, transparent);
  --bwa-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
}
html[data-style="mono"] :is(.bwa-card, .bwa-window, .bwa-site, .bwa-btn, .bwa-ask) { border-radius: 4px }
html[data-style="glass"]:not(.dark) .bwa { --bwa-danger: #b42318 }

.bwa *, .bwa *::before, .bwa *::after { box-sizing: border-box }
:where(.bwa) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer }
.bwa :focus-visible { outline: 2px solid color-mix(in oklab, var(--bwa-accent) 60%, transparent); outline-offset: 1px }
.bwa-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }

/* Card: status and controls on top, the browser and the step log below */
.bwa-card { border-radius: 14px; background: var(--bwa-surface); box-shadow: var(--bwa-shadow); padding: 12px; animation: bwa-in .45s var(--bwa-ease) backwards }
.bwa-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; padding: 2px 2px 12px 4px }
.bwa-status { display: flex; align-items: center; gap: 8px; min-width: 0; font-variant-numeric: tabular-nums }
.bwa-status b { font-weight: 500; color: var(--bwa-ink) }
.bwa-status span { color: var(--bwa-t3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.bwa-status[data-status="failed"] b { color: var(--bwa-danger) }
.bwa-shape { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--bwa-t4) }
.bwa-status[data-status="running"] .bwa-shape { background: var(--bwa-accent) }
.bwa-status[data-status="running"][data-paused] .bwa-shape { background: none; box-shadow: inset 0 0 0 1.5px var(--bwa-t3) }
.bwa-status[data-status="waiting"] .bwa-shape { background: none; box-shadow: inset 0 0 0 1.5px var(--bwa-ink) }
.bwa-status[data-status="done"] .bwa-shape { background: var(--bwa-ink) }
.bwa-status[data-status="failed"] .bwa-shape { background: var(--bwa-danger) }
.bwa-controls { display: flex; gap: 6px; margin-left: auto }
.bwa-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 12px; border-radius: 8px; font-weight: 500; white-space: nowrap;
  color: var(--bwa-t1); background: var(--bwa-surface); box-shadow: var(--bwa-shadow);
  transition: background-color .16s, color .16s, opacity .16s, transform .16s var(--bwa-ease);
}
.bwa-btn svg { width: 14px; height: 14px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round }
.bwa-btn:hover:not([aria-disabled="true"]) { background: color-mix(in oklab, var(--bwa-surface), var(--bwa-ink) 4%) }
.bwa-btn:active:not([aria-disabled="true"]) { transform: scale(.97) }
.bwa-btn[aria-disabled="true"] { opacity: .45; cursor: default }
.bwa-btn[data-kind="ink"] { background: var(--bwa-ink); color: var(--bwa-surface); box-shadow: none }
.bwa-btn[data-kind="ink"]:hover { background: color-mix(in oklab, var(--bwa-ink) 84%, var(--bwa-surface)) }
.bwa-btn[data-kind="quiet"] { background: none; box-shadow: none; color: var(--bwa-t2) }
.bwa-btn[data-kind="quiet"]:hover { background: var(--bwa-fill2); color: var(--bwa-ink) }

.bwa-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px }
@container (min-width: 760px) { .bwa-body { grid-template-columns: minmax(0, 1fr) 280px } }

/* Browser window */
.bwa-window { display: flex; flex-direction: column; min-width: 0; border-radius: 10px; background: var(--bwa-fill); box-shadow: inset 0 0 0 .5px var(--bwa-line); overflow: hidden }
.bwa-chrome { display: flex; align-items: center; gap: 10px; height: 38px; padding: 0 10px }
.bwa-dots { display: flex; gap: 6px; flex: none }
.bwa-dots i { width: 9px; height: 9px; border-radius: 50%; background: var(--bwa-fill2) }
.bwa-url {
  position: relative; display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; height: 26px; padding: 0 10px; border-radius: 7px; overflow: hidden;
  background: var(--bwa-surface); box-shadow: var(--bwa-shadow); font-size: 12px; color: var(--bwa-t2);
}
.bwa-url svg { width: 12px; height: 12px; flex: none; fill: none; stroke: var(--bwa-t3); stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round }
.bwa-url span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.bwa-load { position: absolute; left: 0; bottom: 0; height: 2px; width: 100%; background: var(--bwa-accent); transform-origin: left; animation: bwa-load .9s var(--bwa-ease) backwards }
.bwa-who { flex: none; font-size: 12px; color: var(--bwa-t3); white-space: nowrap }
.bwa-who[data-user] { color: var(--bwa-ink); font-weight: 500 }

.bwa-view { position: relative; aspect-ratio: 640 / 400; overflow: hidden; background: var(--bwa-surface); box-shadow: 0 -.5px 0 var(--bwa-line) }
.bwa-stage { position: absolute; left: 0; top: 0; width: 640px; height: 400px; transform-origin: 0 0; transform: scale(var(--bwa-scale, 1)) }
.bwa-view[data-user]::after { content: ""; position: absolute; inset: 0; box-shadow: inset 0 0 0 2px var(--bwa-ink); pointer-events: none }

/* Highlight, cursor and click ripple, in page coordinates */
.bwa-hl {
  position: absolute; left: 0; top: 0; border-radius: 8px; pointer-events: none; opacity: 0;
  box-shadow: 0 0 0 2px var(--bwa-accent), 0 0 0 6px color-mix(in oklab, var(--bwa-accent) 14%, transparent);
  transition: transform .6s var(--bwa-ease), width .6s var(--bwa-ease), height .6s var(--bwa-ease), opacity .3s var(--bwa-ease);
}
.bwa-hl[data-on] { opacity: 1 }
.bwa-cursor { position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none; transition: transform .62s var(--bwa-ease), opacity .3s }
.bwa-cursor svg { display: block; width: 20px; height: 20px; filter: drop-shadow(0 1px 1.5px rgb(0 0 0 / .25)) }
.bwa-cursor path { fill: var(--bwa-ink); stroke: var(--bwa-surface); stroke-width: 1.4; stroke-linejoin: round }
.bwa-tag {
  position: absolute; left: 16px; top: 18px; padding: 1px 7px; border-radius: 6px; font-size: 12px; line-height: 18px; font-weight: 500; white-space: nowrap;
  background: var(--bwa-ink); color: var(--bwa-surface);
}
.bwa-cursor[data-idle] { opacity: .4 }
.bwa-ripple { position: absolute; left: -14px; top: -14px; width: 28px; height: 28px; border-radius: 50%; background: color-mix(in oklab, var(--bwa-accent) 30%, transparent); opacity: 0; animation: bwa-ripple .5s var(--bwa-ease) }

/* Approval: slides open under the page, so it never covers the target */
.bwa-askwrap { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .42s var(--bwa-ease) }
.bwa-askwrap[data-open] { grid-template-rows: 1fr }
.bwa-askwrap > div { overflow: hidden; min-height: 0 }
.bwa-askwrap:not([data-open]) > div { visibility: hidden }
.bwa-ask { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin: 8px; padding: 12px 12px 12px 14px; border-radius: 10px; background: var(--bwa-surface); box-shadow: var(--bwa-shadow) }
.bwa-ask-text { flex: 1 1 240px; min-width: 0 }
.bwa-ask-title { margin: 0; font-weight: 500; color: var(--bwa-ink) }
.bwa-ask-detail { margin: 0; font-size: 12px; line-height: 16px; color: var(--bwa-t3) }
.bwa-ask-buttons { display: flex; gap: 6px; margin-left: auto }

/* Step log */
.bwa-log { position: relative; margin: 0; padding: 2px 0; list-style: none; min-width: 0; overflow: auto; overscroll-behavior: contain }
@container (min-width: 760px) { .bwa-log { max-height: var(--bwa-log-h, 420px) } }
.bwa-step { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 8px; padding: 7px 6px; border-radius: 8px; transition: background-color .2s }
.bwa-step[data-state="active"], .bwa-step[data-state="waiting"] { background: var(--bwa-fill) }
.bwa-glyph { display: grid; place-items: center; width: 20px; height: 20px }
.bwa-glyph svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round }
.bwa-glyph i { width: 6px; height: 6px; border-radius: 50%; box-shadow: inset 0 0 0 1.25px var(--bwa-t4) }
.bwa-step[data-state="active"] .bwa-glyph i { background: var(--bwa-accent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--bwa-accent) 18%, transparent) }
.bwa-step[data-state="waiting"] .bwa-glyph i { width: 8px; height: 8px; box-shadow: inset 0 0 0 1.5px var(--bwa-ink) }
.bwa-step[data-state="done"] .bwa-glyph { color: var(--bwa-t3) }
.bwa-step[data-state="failed"] .bwa-glyph { color: var(--bwa-danger) }
.bwa-line { display: flex; gap: 6px; min-width: 0; line-height: 20px }
.bwa-verb { flex: none; font-weight: 500; color: var(--bwa-t1) }
.bwa-target { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--bwa-t2) }
.bwa-step[data-state="pending"] :is(.bwa-verb, .bwa-target) { color: var(--bwa-t3) }
.bwa-result { display: block; font-size: 12px; line-height: 16px; color: var(--bwa-t3); animation: bwa-in .36s var(--bwa-ease) backwards }
.bwa-step[data-state="failed"] .bwa-result { color: var(--bwa-danger) }
.bwa-step[data-state="waiting"] .bwa-result { color: var(--bwa-ink) }

/* The default page: a checkout drawn in markup, at 640 x 400 */
.bwa-site { position: absolute; inset: 0; display: flex; flex-direction: column; background: var(--bwa-surface); font-size: 12px; line-height: 16px; color: var(--bwa-t1) }
.bwa-site-nav { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 22px; box-shadow: 0 .5px 0 var(--bwa-line) }
.bwa-site-mark { width: 16px; height: 16px; border-radius: 4px; background: var(--bwa-ink) }
.bwa-site-brand { font-weight: 600; font-size: 13px; color: var(--bwa-ink) }
.bwa-site-crumbs { margin-left: auto; color: var(--bwa-t3) }
.bwa-site-crumbs b { font-weight: 500; color: var(--bwa-t1) }
.bwa-site-cols { display: grid; grid-template-columns: 1fr 228px; gap: 22px; flex: 1; padding: 18px 22px }
.bwa-site h4 { margin: 0 0 10px; font-size: 14px; line-height: 18px; font-weight: 500; color: var(--bwa-ink) }
.bwa-field { display: block; margin-bottom: 10px; border-radius: 7px }
.bwa-field > span:first-child { display: block; margin-bottom: 4px; color: var(--bwa-t3) }
.bwa-input { display: flex; align-items: center; height: 30px; padding: 0 10px; border-radius: 7px; background: var(--bwa-surface); box-shadow: inset 0 0 0 1px var(--bwa-line); color: var(--bwa-t1) }
.bwa-input:empty::before { content: attr(data-ph); color: var(--bwa-t4) }
.bwa-input[data-new] { animation: bwa-type .5s steps(8) backwards }
.bwa-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px }
.bwa-opt { display: flex; flex-direction: column; gap: 1px; padding: 8px 10px; border-radius: 7px; box-shadow: inset 0 0 0 1px var(--bwa-line); color: var(--bwa-t2) }
.bwa-opt b { font-weight: 500; color: var(--bwa-t1) }
.bwa-opt[data-on] { box-shadow: inset 0 0 0 1.5px var(--bwa-ink) }
.bwa-promo { display: flex; gap: 8px; align-items: flex-end }
.bwa-promo .bwa-field { flex: 1; margin: 0 }
.bwa-site-btn { display: inline-flex; align-items: center; justify-content: center; height: 30px; padding: 0 14px; border-radius: 7px; font-weight: 500; background: var(--bwa-fill2); color: var(--bwa-t1) }
.bwa-sum { display: flex; flex-direction: column; padding: 14px; border-radius: 10px; background: var(--bwa-fill) }
.bwa-item { display: flex; align-items: center; gap: 10px; padding-bottom: 12px; margin-bottom: 10px; box-shadow: 0 .5px 0 var(--bwa-line) }
.bwa-item-art { position: relative; flex: none; width: 40px; height: 40px; border-radius: 8px; background: var(--bwa-surface); box-shadow: inset 0 0 0 .5px var(--bwa-line) }
.bwa-item-art::before { content: ""; position: absolute; left: 12px; top: 10px; width: 16px; height: 9px; border-radius: 8px 8px 2px 2px; background: var(--bwa-t3) }
.bwa-item-art::after { content: ""; position: absolute; left: 19px; top: 18px; width: 2px; height: 14px; background: var(--bwa-t4); box-shadow: -5px 13px 0 0 var(--bwa-t4), 5px 13px 0 0 var(--bwa-t4) }
.bwa-item div { flex: 1; min-width: 0 }
.bwa-item small { display: block; color: var(--bwa-t3); font-size: 12px }
.bwa-row { display: flex; justify-content: space-between; padding: 3px 0; color: var(--bwa-t2); font-variant-numeric: tabular-nums }
.bwa-row[data-new] { animation: bwa-in .4s var(--bwa-ease) backwards }
.bwa-total { margin-top: 6px; padding: 8px 0 0; box-shadow: 0 -.5px 0 var(--bwa-line); font-size: 13px; font-weight: 500; color: var(--bwa-ink); border-radius: 4px }
.bwa-submit { margin-top: auto; height: 34px; width: 100%; border-radius: 8px; background: var(--bwa-ink); color: var(--bwa-surface); font-size: 13px }
.bwa-submit[data-placed] { background: var(--bwa-fill2); color: var(--bwa-t1) }
.bwa-fine { margin-top: 8px; color: var(--bwa-t3); text-align: center }

@keyframes bwa-in { from { opacity: 0; filter: blur(3px); transform: translateY(4px) } }
@keyframes bwa-ripple { from { opacity: 1; transform: scale(.2) } to { opacity: 0; transform: scale(1.6) } }
@keyframes bwa-load { from { transform: scaleX(0) } 70% { opacity: 1 } to { transform: scaleX(1); opacity: 0 } }
@keyframes bwa-type { from { clip-path: inset(0 100% 0 0) } }

@container (max-width: 520px) {
  .bwa-card { padding: 10px }
  .bwa-controls { width: 100%; margin-left: 0 }
  .bwa-controls .bwa-btn { flex: 1 }
  .bwa-dots { display: none }
}
@media (pointer: coarse) { .bwa-btn { height: 40px } }
/* Reduced motion: the cursor jumps between targets, no ripple, no glide; every state lands at once */
@media (prefers-reduced-motion: reduce) {
  .bwa *, .bwa *::before, .bwa *::after { animation: none !important; transition: none !important }
  .bwa .bwa-ripple { display: none }
}
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .bwa { --bwa-ink: #000; --bwa-surface: #fff; --bwa-accent: #111; --bwa-shadow: 0 0 0 1px rgb(0 0 0 / .14); --bwa-ease: cubic-bezier(.2, .9, .1, 1); --bwa-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .bwa { --bwa-ink: #fff; --bwa-surface: #0a0a0a; --bwa-accent: #f2f2f2; --bwa-shadow: 0 0 0 1px rgb(255 255 255 / .16); --bwa-ease: cubic-bezier(.2, .9, .1, 1); --bwa-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .bwa { --bwa-ink: var(--pane-ink); --bwa-surface: var(--pane-solid); --bwa-accent: var(--pane-accent); --bwa-shadow: var(--pane-shadow); --bwa-ease: var(--pane-ease); --bwa-font: var(--pane-font) }
html[data-style="glass"] .bwa { --bwa-t1: var(--pane-t1); --bwa-t2: var(--pane-t2); --bwa-t3: var(--pane-t3); --bwa-t4: var(--pane-t4) }
html[data-style="glass"] .bwa-card { background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .bwa-card { -webkit-backdrop-filter: blur(16px) saturate(1.8); backdrop-filter: blur(16px) saturate(1.8) }
  html[data-style="glass"].dark .bwa-card { -webkit-backdrop-filter: blur(16px) saturate(1.7); backdrop-filter: blur(16px) saturate(1.7) }
}
html[data-style="glass"][data-refract] .bwa-card { -webkit-backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06); backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06) }
html[data-style="glass"].dark[data-refract] .bwa-card { -webkit-backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8); backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8) }
html[data-style="glass"] .bwa-card .bwa-card { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-color: var(--pane-tint-nested) }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  html[data-style="glass"] .bwa-card { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-image: none !important }
}
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const STAGE_W = 640
const STAGE_H = 400
const START = { x: 250, y: 368 }

type Rect = { x: number; y: number; w: number; h: number }

/** An element's box in stage pixels: offsets are layout values, so the stage's scale transform doesn't affect them. */
function rectIn(el: HTMLElement, root: HTMLElement): Rect {
  let x = 0
  let y = 0
  let n: HTMLElement | null = el
  while (n && n !== root) {
    x += n.offsetLeft
    y += n.offsetTop
    n = n.offsetParent as HTMLElement | null
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

const Check = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
)
const Cross = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="m4.5 4.5 7 7m0-7-7 7" />
  </svg>
)
const Lock = () => (
  <svg viewBox="0 0 12 12" aria-hidden>
    <rect x="2.5" y="5.5" width="7" height="5" rx="1.2" />
    <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" />
  </svg>
)
const PauseIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="M6 4v8M10 4v8" />
  </svg>
)
const PlayIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="M5.5 3.8v8.4L12 8 5.5 3.8Z" />
  </svg>
)
const HandIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="M5.5 8V3.6a1 1 0 0 1 2 0V7.5m0-.5V2.8a1 1 0 0 1 2 0V7.5m0-.5V3.8a1 1 0 0 1 2 0v5.4c0 2.6-1.7 4.3-4 4.3-1.6 0-2.6-.7-3.4-2L2.6 8.6a1 1 0 0 1 1.6-1.2L5.5 9" />
  </svg>
)

/** The built-in page: a Northwind Supply checkout, drawn in markup. */
function NorthwindCheckout({ filled, done }: BrowserAgentPageState) {
  const promo = done.has("promo")
  const placed = done.has("submit")
  return (
    <div className="bwa-site">
      <div className="bwa-site-nav">
        <span className="bwa-site-mark" />
        <span className="bwa-site-brand">Northwind Supply</span>
        <span className="bwa-site-crumbs">
          Cart · <b>Details</b> · Pay
        </span>
      </div>
      <div className="bwa-site-cols">
        <div>
          <h4>Delivery details</h4>
          <div className="bwa-field" data-bwa-target="name">
            <span>Full name</span>
            <span className="bwa-input" data-ph="First and last name" data-new={filled.name ? "" : undefined}>
              {filled.name}
            </span>
          </div>
          <div className="bwa-field" data-bwa-target="address">
            <span>Street address</span>
            <span className="bwa-input" data-ph="Street and number" data-new={filled.address ? "" : undefined}>
              {filled.address}
            </span>
          </div>
          <div className="bwa-opts">
            <div className="bwa-opt" data-bwa-target="ship-standard" data-on={done.has("ship-standard") ? "" : undefined}>
              <b>Standard</b>
              Thu 12 Dec · Free
            </div>
            <div className="bwa-opt">
              <b>Express</b>
              Tomorrow · €9.00
            </div>
          </div>
          <div className="bwa-promo">
            <div className="bwa-field">
              <span>Promo code</span>
              <span className="bwa-input" data-ph="Code" data-new={filled.promo ? "" : undefined}>
                {filled.promo}
              </span>
            </div>
            <span className="bwa-site-btn" data-bwa-target="promo">
              Apply
            </span>
          </div>
        </div>
        <div className="bwa-sum">
          <div className="bwa-item">
            <span className="bwa-item-art" />
            <div>
              Arc desk lamp
              <small>Oat · 1 ×</small>
            </div>
            <span>€148.00</span>
          </div>
          <div className="bwa-row">
            <span>Subtotal</span>
            <span>€148.00</span>
          </div>
          {promo && (
            <div className="bwa-row" data-new="">
              <span>WINTER10</span>
              <span>−€14.80</span>
            </div>
          )}
          <div className="bwa-row">
            <span>Delivery</span>
            <span>{done.has("ship-standard") ? "Free" : "–"}</span>
          </div>
          <div className="bwa-row bwa-total" data-bwa-target="total">
            <span>Total</span>
            <span>{promo ? "€133.20" : "€148.00"}</span>
          </div>
          <span className="bwa-site-btn bwa-submit" data-bwa-target="submit" data-placed={placed ? "" : undefined}>
            {placed ? "Order placed · NW-20931" : "Submit order"}
          </span>
          <span className="bwa-fine">Card ending 4417</span>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                BrowserAgent                                */
/* -------------------------------------------------------------------------- */

type Phase = "move" | "act" | "wait"
type StepState = "pending" | "active" | "waiting" | "done" | "failed"

/**
 * A computer-use live view: a browser frame shows the page an agent is operating, with its cursor gliding to each target,
 * a highlight on the element and a ripple where it clicks. A step log beside the frame (under it when narrow) says each
 * step as a verb, a target and a result. The run uses Pane's six status words; Pause and Take over stay in reach the whole
 * time, and a step with `approval` stops the run as `waiting` until the user approves or denies it.
 *
 * The page is markup, not an image: pass `page` to draw your own and mark each target with `data-bwa-target`.
 * Reduced motion: the cursor jumps between targets and nothing ripples.
 */
export function BrowserAgent({
  steps = DEFAULT_BROWSER_AGENT,
  url = "northwind.example/checkout",
  page = NorthwindCheckout,
  autoplay = true,
  agentName = "Agent",
  onTakeOver,
  onHandBack,
  onPause,
  onApprove,
  onDeny,
  onStatusChange,
  className,
}: BrowserAgentProps) {
  const id = React.useId()
  const [status, setStatusRaw] = React.useState<BrowserAgentStatus>(autoplay ? "running" : "queued")
  const [index, setIndex] = React.useState(0)
  const [phase, setPhase] = React.useState<Phase>("move")
  const [paused, setPaused] = React.useState(false)
  const [userHasControl, setUserHasControl] = React.useState(false)
  const [results, setResults] = React.useState<Record<number, "done" | "failed">>({})
  const [cursor, setCursor] = React.useState(START)
  const [box, setBox] = React.useState<Rect | null>(null)
  const [ripple, setRipple] = React.useState(0)
  const [loading, setLoading] = React.useState(0)
  const [seconds, setSeconds] = React.useState(0)
  const [visible, setVisible] = React.useState(true)
  const approved = React.useRef(new Set<number>())

  const setStatus = setStatusRaw
  const statusCb = React.useRef(onStatusChange)
  const firstStatus = React.useRef(true)
  React.useEffect(() => {
    statusCb.current = onStatusChange
  })
  React.useEffect(() => {
    if (firstStatus.current) {
      firstStatus.current = false
      return
    }
    statusCb.current?.(status)
  }, [status])

  const rootRef = React.useRef<HTMLDivElement>(null)
  const viewRef = React.useRef<HTMLDivElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const windowRef = React.useRef<HTMLDivElement>(null)
  const logRef = React.useRef<HTMLOListElement>(null)

  // Scale the fixed 640 x 400 page to the frame, and size the log to the window's height on wide layouts.
  React.useLayoutEffect(() => {
    const view = viewRef.current
    const win = windowRef.current
    if (!view || !win || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => {
      view.style.setProperty("--bwa-scale", String(view.clientWidth / STAGE_W))
      rootRef.current?.style.setProperty("--bwa-log-h", `${win.offsetHeight}px`)
    })
    ro.observe(view)
    ro.observe(win)
    return () => ro.disconnect()
  }, [])

  // Pause off screen.
  React.useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const live = status === "running" && !paused && !userHasControl && visible

  // The run: move to the target, stop if the step needs approval, act, record the result, go on.
  React.useEffect(() => {
    if (!live) return
    const step = steps[index]
    const timers: number[] = []
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    if (!step) {
      later(0, () => setStatus("done"))
      return () => timers.forEach(clearTimeout)
    }
    if (phase === "move") {
      const el = step.at ? Array.from(stageRef.current?.querySelectorAll<HTMLElement>("[data-bwa-target]") ?? []).find((n) => n.dataset.bwaTarget === step.at) : undefined
      if (el && stageRef.current) {
        const r = rectIn(el, stageRef.current)
        later(0, () => {
          setBox({ x: r.x - 3, y: r.y - 3, w: r.w + 6, h: r.h + 6 })
          setCursor({ x: Math.round(r.x + Math.min(r.w * 0.55, r.w - 12)), y: Math.round(r.y + r.h * 0.6) })
        })
      } else {
        later(0, () => {
          setBox(null)
          if (!step.at) setLoading((n) => n + 1)
        })
      }
      later(el ? 720 : 900, () => {
        if (step.approval && !approved.current.has(index)) {
          setPhase("wait")
          setStatus("waiting")
        } else setPhase("act")
      })
    } else if (phase === "act") {
      if (step.at) later(0, () => setRipple((n) => n + 1))
      later(420, () => setResults((r) => ({ ...r, [index]: step.fails ? "failed" : "done" })))
      later(step.fails ? 420 : 900, () => {
        if (step.fails) {
          setBox(null)
          setStatus("failed")
          return
        }
        setIndex((i) => i + 1)
        setPhase("move")
      })
    }
    return () => timers.forEach(clearTimeout)
  }, [live, index, phase, steps, setStatus])

  // One live clock while the agent is working.
  React.useEffect(() => {
    if (!live) return
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(t)
  }, [live])

  // Keep the current step in view inside the log (without scrolling the page).
  React.useEffect(() => {
    const log = logRef.current
    const row = log?.querySelector<HTMLElement>(`[data-index="${index}"]`)
    if (!log || !row) return
    const top = row.offsetTop - log.clientHeight / 2 + row.offsetHeight / 2
    log.scrollTo({ top: Math.max(0, top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  }, [index])

  const finished = status === "done" || status === "failed" || status === "cancelled"
  const step = steps[index]

  const restart = () => {
    approved.current = new Set()
    setResults({})
    setIndex(0)
    setPhase("move")
    setPaused(false)
    setUserHasControl(false)
    setBox(null)
    setCursor(START)
    setSeconds(0)
    setStatus("running")
  }
  const togglePause = () => {
    if (status === "queued" || finished) return restart()
    if (status !== "running") return
    const next = !paused
    setPaused(next)
    onPause?.(next)
  }
  const toggleControl = () => {
    if (finished || status === "queued") return
    if (userHasControl) {
      setUserHasControl(false)
      onHandBack?.()
    } else {
      setUserHasControl(true)
      onTakeOver?.()
    }
  }
  const approve = () => {
    if (status !== "waiting" || !step) return
    approved.current.add(index)
    onApprove?.(step)
    setStatus("running")
    setPhase("act")
  }
  const deny = () => {
    if (status !== "waiting" || !step) return
    onDeny?.(step)
    setBox(null)
    setStatus("cancelled")
  }

  // Page state: what was typed and clicked so far.
  const pageState = React.useMemo<BrowserAgentPageState>(() => {
    const filled: Record<string, string> = {}
    const done = new Set<string>()
    steps.forEach((s, i) => {
      if (results[i] !== "done" || !s.at) return
      done.add(s.at)
      if (s.value !== undefined) filled[s.at] = s.value
    })
    return { filled, done, active: status === "running" || status === "waiting" ? step?.at : undefined }
  }, [steps, results, status, step])

  const stepState = (i: number): StepState => {
    if (results[i]) return results[i]
    if (i !== index || finished || status === "queued") return "pending"
    return status === "waiting" ? "waiting" : "active"
  }

  const total = steps.length
  const doneCount = Object.values(results).filter((r) => r === "done").length
  const at = Math.min(index + 1, total)
  let word = "Queued"
  let line = `${total} steps · ${url}`
  if (status === "running") {
    word = "Running"
    line = userHasControl
      ? `paused while you have control · step ${at} of ${total}`
      : paused
        ? `paused at step ${at} of ${total} · ${clock(seconds)}`
        : `step ${at} of ${total} · ${clock(seconds)}`
  } else if (status === "waiting") {
    word = "Waiting for you"
    line = `approve ${step?.approval?.title ?? step?.target ?? "the next step"}`
  } else if (status === "done") {
    word = "Done"
    line = `${doneCount} steps in ${clock(seconds)}`
  } else if (status === "failed") {
    word = "Failed"
    line = `at step ${at} · ${step?.result ?? "error"}`
  } else if (status === "cancelled") {
    word = "Cancelled"
    line = `stopped before ${step?.approval?.title ?? step?.target ?? "the next step"}`
  }

  const primaryLabel = status === "queued" ? "Start" : finished ? "Run again" : paused ? "Resume" : "Pause"
  const primaryOff = status === "waiting" || (userHasControl && !finished)
  const ask = status === "waiting" ? step?.approval : undefined
  const Page = page

  return (
    <div ref={rootRef} className={cn("bwa", className)} role="group" aria-label={`Browser agent on ${url}`}>
      <style href="browser-agent" precedence="default">
        {CSS}
      </style>
      <div className="bwa-card">
        <div className="bwa-head">
          <p className="bwa-status" data-status={status} data-paused={paused || userHasControl ? "" : undefined} aria-live="polite" style={{ margin: 0 }}>
            <span className="bwa-shape" aria-hidden />
            <b>{word}</b>
            <span>{line}</span>
          </p>
          <div className="bwa-controls">
            <button type="button" className="bwa-btn" onClick={primaryOff ? undefined : togglePause} aria-disabled={primaryOff || undefined}>
              {primaryLabel === "Pause" ? <PauseIcon /> : <PlayIcon />}
              {primaryLabel}
            </button>
            <button
              type="button"
              className="bwa-btn"
              data-kind={userHasControl ? "ink" : undefined}
              onClick={toggleControl}
              aria-pressed={userHasControl}
              aria-disabled={finished || status === "queued" || undefined}
            >
              <HandIcon />
              {userHasControl ? "Hand back" : "Take over"}
            </button>
          </div>
        </div>

        <div className="bwa-body">
          <div ref={windowRef} className="bwa-window">
            <div className="bwa-chrome">
              <span className="bwa-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              <span className="bwa-url">
                <Lock />
                <span>{url}</span>
                {loading > 0 && live && !step?.at && <i key={loading} className="bwa-load" aria-hidden />}
              </span>
              <span className="bwa-who" data-user={userHasControl ? "" : undefined}>
                {userHasControl ? "You have control" : `${agentName} is driving`}
              </span>
            </div>
            <div ref={viewRef} className="bwa-view" data-user={userHasControl ? "" : undefined} role="img" aria-label={`The page at ${url}`}>
              <div ref={stageRef} className="bwa-stage" style={{ width: STAGE_W, height: STAGE_H }}>
                <Page {...pageState} />
                <span
                  className="bwa-hl"
                  data-on={box && !finished ? "" : undefined}
                  style={box ? { transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h } : undefined}
                />
                <span className="bwa-cursor" data-idle={userHasControl || finished ? "" : undefined} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}>
                  {ripple > 0 && <i key={ripple} className="bwa-ripple" />}
                  <svg viewBox="0 0 20 20" aria-hidden>
                    <path d="M3 2.5v13.2l3.6-3.4 2.3 5.2 2.4-1-2.3-5.1h5L3 2.5Z" />
                  </svg>
                  <span className="bwa-tag">{agentName}</span>
                </span>
              </div>
            </div>
            <div className="bwa-askwrap" data-open={ask ? "" : undefined}>
              <div>
                <div className="bwa-ask" role="group" aria-labelledby={`${id}-ask`}>
                  <div className="bwa-ask-text">
                    <p className="bwa-ask-title" id={`${id}-ask`}>
                      {ask ? `${ask.title}?` : " "}
                    </p>
                    {ask?.detail && <p className="bwa-ask-detail">{ask.detail}</p>}
                  </div>
                  <div className="bwa-ask-buttons">
                    <button type="button" className="bwa-btn" data-kind="quiet" onClick={deny} tabIndex={ask ? 0 : -1}>
                      {ask?.denyLabel ?? "Deny"}
                    </button>
                    <button type="button" className="bwa-btn" data-kind="ink" onClick={approve} tabIndex={ask ? 0 : -1}>
                      {ask?.approveLabel ?? "Approve"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <ol ref={logRef} className="bwa-log" aria-label="Steps">
            {steps.map((s, i) => {
              const st = stepState(i)
              return (
                <li key={s.id} className="bwa-step" data-index={i} data-state={st} aria-current={st === "active" || st === "waiting" ? "step" : undefined}>
                  <span className="bwa-glyph" aria-hidden>
                    {st === "done" ? <Check /> : st === "failed" ? <Cross /> : <i />}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span className="bwa-line">
                      <span className="bwa-verb">{s.verb}</span>
                      <span className="bwa-target">{s.target}</span>
                    </span>
                    {(st === "done" || st === "failed") && s.result && <span className="bwa-result">{s.result}</span>}
                    {st === "waiting" && <span className="bwa-result">Waiting for you</span>}
                    {st === "pending" && i === index && status === "cancelled" && <span className="bwa-result">Not run</span>}
                    <span className="bwa-sr">{st === "active" ? ", running" : st === "pending" ? ", queued" : st === "waiting" ? "" : `, ${st}`}</span>
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </div>
  )
}
