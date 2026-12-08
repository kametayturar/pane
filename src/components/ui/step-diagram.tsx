"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, Pause, RotateCcw } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type StepNode = {
  id: string
  /** Short name of the stage: "Webhook handler". Wraps to two lines past about 23 characters. */
  label: string
  /** One mono line: a file, table, queue or model. */
  file?: string
  /** Marks a node this change added: a hairline accent outline and the word "new". */
  changed?: boolean
  /** The caption for this node's step, when `steps` is not given. One or two sentences. */
  caption?: string
}

export type StepEdge = {
  from: string
  to: string
  /** A short label on the arrow, about 12 characters: "POST event", "same tx". */
  label?: string
}

export type DiagramStep = {
  /** The node this step highlights. */
  node: string
  /** One or two sentences under the drawing. */
  caption: string
}

export type StepDiagramProps = {
  nodes?: StepNode[]
  edges?: StepEdge[]
  /** The order to step through. Defaults to every node that has a `caption`, in order. */
  steps?: DiagramStep[]
  /** Default "row". A row or grid that does not fit wraps; a phone gets a column. */
  layout?: "row" | "column" | "grid"
  /** Columns for `layout="grid"`. Default 3. */
  columns?: number
  /** When a row wraps, run every second row right to left so a sequence turns down instead of jumping back. Default true. */
  snake?: boolean
  /** A heading above the drawing. */
  title?: string
  /** Names the drawing for screen readers. Defaults to the title. */
  label?: string
  /** Controlled step index. */
  step?: number
  /** Uncontrolled starting step. Default 0. */
  defaultStep?: number
  onStepChange?: (step: number) => void
  /** Show the Replay button. Default true. */
  replay?: boolean
  /** Milliseconds per step during a replay. Default 1800. */
  interval?: number
  /** The word on changed nodes. Default "new". */
  changedLabel?: string
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                Default data                                */
/* -------------------------------------------------------------------------- */

export const DEFAULT_STEP_DIAGRAM: { title: string; nodes: StepNode[]; edges: StepEdge[]; layout: "grid"; columns: number } = {
  title: "How a payment webhook is handled now",
  layout: "grid",
  columns: 3,
  nodes: [
    { id: "provider", label: "Payment provider", file: "sends at least once", caption: "The payment provider posts payment.succeeded. If it gets no answer within 10 s it sends the same event again." },
    {
      id: "handler",
      label: "Webhook handler",
      file: "api/webhooks/payments.ts",
      caption: "The handler checks the signature, then opens one database transaction for everything that follows.",
    },
    {
      id: "seen",
      label: "Processed events",
      file: "processed_events",
      changed: true,
      caption: "It inserts the event id. A resend hits the unique key here, gets a 200 marked duplicate, and stops: this is what made the double charge impossible.",
    },
    { id: "payments", label: "Payments", file: "payments", caption: "The payment row is written in the same transaction, so the id and the payment are saved together or not at all." },
    {
      id: "queue",
      label: "Receipt queue",
      file: "jobs: send-receipt",
      changed: true,
      caption: "The receipt is put on a queue instead of being rendered in the request, so the handler answers in about 180 ms.",
    },
    { id: "email", label: "Email worker", file: "workers/send-receipt.ts", caption: "A worker renders the receipt and emails it. A failure retries there, without touching the payment." },
  ],
  edges: [
    { from: "provider", to: "handler", label: "POST event" },
    { from: "handler", to: "seen", label: "insert id" },
    { from: "seen", to: "payments", label: "same tx" },
    { from: "payments", to: "queue", label: "enqueue" },
    { from: "queue", to: "email", label: "drain" },
  ],
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.sdg {
  --sdg-ink: #000; --sdg-surface: #fff; --sdg-accent: #0060e2;
  --sdg-t1: color-mix(in oklab, var(--sdg-ink) 88%, transparent);
  --sdg-t2: color-mix(in oklab, var(--sdg-ink) 61%, transparent);
  --sdg-t3: color-mix(in oklab, var(--sdg-ink) 45%, transparent);
  --sdg-t4: color-mix(in oklab, var(--sdg-ink) 27%, transparent);
  --sdg-fill: color-mix(in oklab, var(--sdg-ink) 4%, transparent);
  --sdg-line: color-mix(in oklab, var(--sdg-ink) 9%, transparent);
  --sdg-on: color-mix(in oklab, var(--sdg-accent) 8%, var(--sdg-surface));
  --sdg-shadow: 0 0 0 .5px rgb(0 0 0 / .07), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --sdg-ease: cubic-bezier(.22, 1, .36, 1);
  --sdg-radius: 16px; --sdg-node-r: 10px; --sdg-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  font: 13px/20px var(--sdg-font, var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif));
  color: var(--sdg-t1); -webkit-font-smoothing: antialiased; text-align: left; margin: 0;
}
:is(.dark, [data-theme="dark"]) .sdg {
  --sdg-ink: #fff; --sdg-surface: #1c1c1e; --sdg-accent: #4d8dff;
  --sdg-t1: color-mix(in oklab, var(--sdg-ink) 90%, transparent);
  --sdg-t2: color-mix(in oklab, var(--sdg-ink) 62%, transparent);
  --sdg-t3: color-mix(in oklab, var(--sdg-ink) 46%, transparent);
  --sdg-t4: color-mix(in oklab, var(--sdg-ink) 28%, transparent);
  --sdg-fill: color-mix(in oklab, var(--sdg-ink) 5%, transparent);
  --sdg-line: color-mix(in oklab, var(--sdg-ink) 12%, transparent);
  --sdg-on: color-mix(in oklab, var(--sdg-accent) 16%, var(--sdg-surface));
  --sdg-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
}
html[data-style="mono"] .sdg {
  --sdg-accent: #111; --sdg-shadow: 0 0 0 1px rgb(0 0 0 / .14);
  --sdg-line: color-mix(in oklab, var(--sdg-ink) 16%, transparent); --sdg-on: color-mix(in oklab, var(--sdg-ink) 6%, var(--sdg-surface));
  --sdg-ease: cubic-bezier(.2, .9, .1, 1); --sdg-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  --sdg-radius: 6px; --sdg-node-r: 3px;
}
html[data-style="mono"].dark .sdg { --sdg-surface: #0a0a0a; --sdg-accent: #f2f2f2; --sdg-shadow: 0 0 0 1px rgb(255 255 255 / .16) }
html[data-style="glass"] .sdg {
  --sdg-ink: var(--pane-ink); --sdg-surface: var(--pane-solid); --sdg-accent: var(--pane-accent);
  --sdg-ease: var(--pane-ease); --sdg-font: var(--pane-font);
  --sdg-t1: var(--pane-t1); --sdg-t2: var(--pane-t2); --sdg-t3: var(--pane-t3); --sdg-t4: var(--pane-t4);
  --sdg-line: color-mix(in oklab, var(--pane-ink) 14%, transparent); --sdg-fill: color-mix(in oklab, var(--pane-ink) 4%, transparent);
  --sdg-on: color-mix(in oklab, var(--pane-accent) 12%, transparent);
  --sdg-radius: 24px; --sdg-node-r: 12px;
}
html[data-style="glass"] .sdg-root { background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .sdg-root { -webkit-backdrop-filter: blur(22px) saturate(2); backdrop-filter: blur(22px) saturate(2) }
  html[data-style="glass"].dark .sdg-root { -webkit-backdrop-filter: blur(22px) saturate(1.8); backdrop-filter: blur(22px) saturate(1.8) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .sdg-root { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.sdg *, .sdg *::before, .sdg *::after { box-sizing: border-box }
:where(.sdg) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; -webkit-tap-highlight-color: transparent }
:where(.sdg) :is(p, h3, figure, figcaption) { margin: 0; padding: 0 }

.sdg-root { container-type: inline-size; display: flex; flex-direction: column; gap: 16px; width: 100%; min-width: 0;
  padding: 20px 22px 18px; border-radius: var(--sdg-radius); background: var(--sdg-surface); box-shadow: var(--sdg-shadow) }
.sdg-title { font-size: 15px; line-height: 22px; font-weight: 500; color: var(--sdg-t1); text-wrap: balance }

.sdg-canvas { width: 100%; min-width: 0 }
.sdg-canvas svg { display: block; width: 100%; height: auto; margin: 0 auto; overflow: visible }

/* Nodes */
.sdg-node { transition: opacity .38s var(--sdg-ease); cursor: pointer; animation: sdg-in .5s var(--sdg-ease) backwards; animation-delay: calc(var(--i) * 50ms) }
.sdg-node rect { fill: var(--sdg-fill); stroke: var(--sdg-line); stroke-width: 1; transition: fill .3s var(--sdg-ease), stroke .3s var(--sdg-ease) }
.sdg-node[data-new] rect { stroke: color-mix(in oklab, var(--sdg-accent) 70%, transparent) }
.sdg-node[data-on] rect { fill: var(--sdg-on); stroke: var(--sdg-accent); stroke-width: 1.5 }
.sdg-node text { fill: var(--sdg-t1); font: 500 13px var(--sdg-font, var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif)) }
.sdg-node .sdg-file { fill: var(--sdg-t3); font: 400 11.5px var(--sdg-mono) }
.sdg-node .sdg-new { fill: var(--sdg-accent); font: 500 11px var(--sdg-font, var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif)) }
.sdg-node[data-dim] { opacity: .5 }
.sdg-node[data-past] { opacity: .72 }

/* Edges */
.sdg-edge { transition: opacity .38s var(--sdg-ease) }
.sdg-edge path { fill: none; stroke: var(--sdg-t3); stroke-width: 1.25; transition: stroke .3s var(--sdg-ease) }
.sdg-edge[data-on] path { stroke: var(--sdg-accent); stroke-width: 1.5 }
.sdg-edge[data-dim] { opacity: .45 }
.sdg-edge[data-past] { opacity: .72 }
.sdg-edge text { fill: var(--sdg-t2); font: 400 11px var(--sdg-mono); paint-order: stroke; stroke: var(--sdg-surface); stroke-width: 5px; stroke-linejoin: round }
html[data-style="glass"] .sdg-edge text { stroke: color-mix(in oklab, var(--pane-solid) 80%, transparent) }
.sdg-edge[data-on] text { fill: var(--sdg-accent) }
.sdg-head { fill: var(--sdg-t3) }
.sdg-head-on { fill: var(--sdg-accent) }

/* Caption */
.sdg-capwrap { display: flex; flex-direction: column; gap: 3px; min-height: 66px }
.sdg-kicker { font-size: 12px; line-height: 16px; color: var(--sdg-t3); font-variant-numeric: tabular-nums }
.sdg-kicker b { font-weight: 500; color: var(--sdg-t2) }
.sdg-cap { max-width: 72ch; font-size: 14px; line-height: 21px; color: var(--sdg-t1); text-wrap: pretty; animation: sdg-swap .36s var(--sdg-ease) backwards }

/* Controls */
.sdg-ctl { display: flex; align-items: center; gap: 8px; padding-top: 12px; border-top: 1px solid var(--sdg-line) }
.sdg-btn { display: inline-flex; align-items: center; gap: 4px; height: 30px; padding: 0 10px; border-radius: 8px; color: var(--sdg-t2);
  font-size: 13px; line-height: 1; white-space: nowrap; transition: background-color .16s var(--sdg-ease), color .16s var(--sdg-ease), transform .12s var(--sdg-ease) }
.sdg-btn svg { width: 15px; height: 15px; flex: none }
.sdg-btn[data-icon] { padding: 0 7px }
@media (hover: hover) { .sdg-btn:not(:disabled):hover { background: var(--sdg-fill); color: var(--sdg-t1) } }
.sdg-btn:active:not(:disabled) { transform: scale(.96) }
.sdg-btn:disabled { color: var(--sdg-t4); cursor: default }
.sdg-btn:focus { outline: none }
.sdg-btn:focus-visible { outline: 2px solid var(--sdg-accent); outline-offset: 1px }
.sdg-next { color: var(--sdg-t1); background: var(--sdg-fill) }
.sdg-count { min-width: 44px; text-align: right; font-size: 12.5px; color: var(--sdg-t3); font-variant-numeric: tabular-nums }

/* Scrubber: a native range, drawn as a hairline with the passed part in ink */
.sdg-range { flex: 1; min-width: 60px; height: 30px; margin: 0 6px; background: transparent; -webkit-appearance: none; appearance: none; cursor: pointer }
.sdg-range:focus { outline: none }
.sdg-range::-webkit-slider-runnable-track { height: 2px; border-radius: 2px;
  background: linear-gradient(90deg, var(--sdg-t2) var(--p), var(--sdg-line) var(--p)) }
.sdg-range::-moz-range-track { height: 2px; border-radius: 2px; background: var(--sdg-line) }
.sdg-range::-moz-range-progress { height: 2px; border-radius: 2px; background: var(--sdg-t2) }
.sdg-range::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; margin-top: -6px; border-radius: 50%; border: 0;
  background: var(--sdg-surface); box-shadow: 0 0 0 1.5px var(--sdg-t1), 0 1px 3px rgb(0 0 0 / .15); transition: transform .16s var(--sdg-ease) }
.sdg-range::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; border: 0; background: var(--sdg-surface); box-shadow: 0 0 0 1.5px var(--sdg-t1) }
.sdg-range:active::-webkit-slider-thumb { transform: scale(1.15) }
.sdg-range:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 1.5px var(--sdg-t1), 0 0 0 4px var(--sdg-surface), 0 0 0 6px var(--sdg-accent) }
.sdg-range:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 1.5px var(--sdg-t1), 0 0 0 4px var(--sdg-surface), 0 0 0 6px var(--sdg-accent) }

@container (max-width: 380px) {
  .sdg-ctl { flex-wrap: wrap; row-gap: 4px }
  .sdg-range { order: -1; flex-basis: 100%; margin: 0 }
  .sdg-count { margin-left: auto }
  .sdg-btn-word { display: none }
  .sdg-btn { padding: 0 8px }
}
@media (max-width: 420px) { .sdg-root { padding: 16px 14px 14px } }

@keyframes sdg-in { from { opacity: 0; filter: blur(3px) } }
@keyframes sdg-swap { from { opacity: 0; filter: blur(4px); transform: translateY(2px) } }
@media (prefers-reduced-motion: reduce) {
  .sdg *, .sdg *::before, .sdg *::after { animation: none !important; transition: none !important }
}
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .sdg { --sdg-ink: #000; --sdg-surface: #fff; --sdg-accent: #111; --sdg-shadow: 0 0 0 1px rgb(0 0 0 / .14); --sdg-ease: cubic-bezier(.2, .9, .1, 1); --sdg-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .sdg { --sdg-ink: #fff; --sdg-surface: #0a0a0a; --sdg-accent: #f2f2f2; --sdg-shadow: 0 0 0 1px rgb(255 255 255 / .16); --sdg-ease: cubic-bezier(.2, .9, .1, 1); --sdg-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .sdg { --sdg-ink: var(--pane-ink); --sdg-surface: var(--pane-solid); --sdg-accent: var(--pane-accent); --sdg-shadow: var(--pane-shadow); --sdg-ease: var(--pane-ease); --sdg-font: var(--pane-font) }
html[data-style="glass"] .sdg { --sdg-t1: var(--pane-t1); --sdg-t2: var(--pane-t2); --sdg-t3: var(--pane-t3); --sdg-t4: var(--pane-t4) }
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                   Layout                                   */
/* -------------------------------------------------------------------------- */

const W = 200
const PAD = 8
const LABEL_CHARS = 23
const FILE_CHARS = 25
/** A changed node keeps room for the word "new" beside its label. */
const NEW_CHARS = 19

/** Split a label into at most two lines of about LABEL_CHARS characters. */
function wrap(label: string, max = LABEL_CHARS): string[] {
  const LABEL_CHARS = max
  if (label.length <= LABEL_CHARS) return [label]
  const words = label.split(" ")
  let a = ""
  let i = 0
  while (i < words.length && (a + " " + words[i]).trim().length <= LABEL_CHARS) a = (a + " " + words[i++]).trim()
  if (!a) return [label.slice(0, LABEL_CHARS - 1) + "…"]
  const rest = words.slice(i).join(" ")
  return [a, rest.length > LABEL_CHARS ? rest.slice(0, LABEL_CHARS - 1) + "…" : rest]
}

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s)

type Box = { x: number; y: number; r: number; c: number }

function geometry(nodes: StepNode[], cols: number, hasLabels: boolean, twoLine: boolean, snake: boolean) {
  const H = twoLine ? 80 : 64
  const gx = hasLabels ? 84 : 56
  const gy = hasLabels && cols === 1 ? 56 : 52
  const boxes = new Map<string, Box>()
  nodes.forEach((n, i) => {
    const r = Math.floor(i / cols)
    // snake: every second row runs right to left, so a wrapped sequence turns down instead of jumping back
    const c = snake && r % 2 === 1 ? cols - 1 - (i % cols) : i % cols
    boxes.set(n.id, { x: PAD + c * (W + gx), y: PAD + 14 + r * (H + gy), r, c })
  })
  const usedCols = Math.min(cols, nodes.length)
  const rows = Math.ceil(nodes.length / cols)
  const width = PAD * 2 + usedCols * W + (usedCols - 1) * gx
  const height = PAD * 2 + 14 + rows * H + (rows - 1) * gy + 10
  return { boxes, width, height, H, gx, gy }
}

/** The path for one edge, and where its label goes. */
function route(a: Box, b: Box, H: number, cols: number) {
  const ay = a.y + H / 2
  const by = b.y + H / 2
  if (a.r === b.r) {
    const fwd = b.c > a.c
    if (Math.abs(b.c - a.c) === 1) {
      const x1 = fwd ? a.x + W : a.x
      const x2 = fwd ? b.x - 3 : b.x + W + 3
      return { d: `M${x1} ${ay}H${x2}`, lx: (x1 + x2) / 2, ly: ay - 8, anchor: "middle" as const }
    }
    // skips over a node: arch above the row
    const x1 = a.x + W / 2
    const x2 = b.x + W / 2
    const top = a.y - 28
    return { d: `M${x1} ${a.y}C${x1} ${top} ${x2} ${top} ${x2} ${a.y - 3}`, lx: (x1 + x2) / 2, ly: top + 3, anchor: "middle" as const }
  }
  if (a.c === b.c && Math.abs(b.r - a.r) === 1) {
    const down = b.r > a.r
    const x = a.x + W / 2
    const y1 = down ? a.y + H : a.y
    const y2 = down ? b.y - 3 : b.y + H + 3
    return { d: `M${x} ${y1}V${y2}`, lx: x + 10, ly: (y1 + y2) / 2 + 4, anchor: "start" as const }
  }
  if (cols === 1 || a.c === b.c) {
    // same column, not adjacent: bow out to the right
    const x = a.x + W
    const bow = x + 36
    return { d: `M${x} ${ay}C${bow} ${ay} ${bow} ${by} ${b.x + W + 3} ${by}`, lx: bow + 4, ly: (ay + by) / 2 + 4, anchor: "start" as const }
  }
  // next row: leave from the bottom, arrive at the top, crossing in the gap between rows
  const x1 = a.x + W / 2
  const y1 = a.y + H
  const x2 = b.x + W / 2
  const y2 = b.y - 3
  const mid = (y1 + y2) / 2
  return { d: `M${x1} ${y1}C${x1} ${mid + 6} ${x2} ${mid - 6} ${x2} ${y2}`, lx: (x1 + x2) / 2, ly: mid - 6, anchor: "middle" as const }
}

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/**
 * Step Diagram – an architecture or process explainer that steps through one stage at a time.
 *
 * Boxes and arrows are drawn in SVG from data: nodes with a label and an optional mono file name, edges with an
 * optional label, laid out in a row, a column or a simple grid. Next / Back and a scrubber move through the
 * steps: the active node and the edge coming into it take the accent, earlier stages stay half visible and later
 * ones are dimmed, and the caption for that step sits under the drawing. Replay plays the steps once. Nodes a
 * change added carry a hairline accent outline and the word "new".
 *
 * ```tsx
 * <StepDiagram layout="row"
 *   nodes={[
 *     { id: "provider", label: "Payment provider", caption: "The provider posts an event." },
 *     { id: "handler", label: "Webhook handler", file: "api/webhooks/payments.ts", caption: "…" },
 *     { id: "seen", label: "Processed events", file: "processed_events", changed: true, caption: "…" },
 *   ]}
 *   edges={[{ from: "provider", to: "handler", label: "POST event" }, { from: "handler", to: "seen" }]} />
 * ```
 *
 * Heading: draws a heading only when `title` is passed (the no-props example passes one); `label` names the
 * drawing for screen readers and defaults to the title.
 *
 * `<StepDiagram />` with no props shows a filled-in example. When a row does not fit the container it wraps into
 * a grid, and into a column on a phone, so the text never shrinks below a readable size.
 */
export function StepDiagram({
  nodes = DEFAULT_STEP_DIAGRAM.nodes,
  edges = nodes === DEFAULT_STEP_DIAGRAM.nodes ? DEFAULT_STEP_DIAGRAM.edges : [],
  steps: stepsProp,
  layout = nodes === DEFAULT_STEP_DIAGRAM.nodes ? DEFAULT_STEP_DIAGRAM.layout : "row",
  columns = 3,
  snake = true,
  title = nodes === DEFAULT_STEP_DIAGRAM.nodes ? DEFAULT_STEP_DIAGRAM.title : undefined,
  label,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  replay = true,
  interval = 1800,
  changedLabel = "new",
  className,
}: StepDiagramProps) {
  const uid = React.useId().replace(/:/g, "")
  const steps = React.useMemo(
    () => stepsProp ?? nodes.filter((n) => n.caption).map((n) => ({ node: n.id, caption: n.caption! })),
    [stepsProp, nodes],
  )
  const last = Math.max(0, steps.length - 1)
  const [own, setOwn] = React.useState(Math.min(defaultStep, last))
  const cur = Math.min(stepProp ?? own, last)
  const setStep = React.useCallback(
    (n: number) => {
      const v = Math.max(0, Math.min(last, n))
      if (stepProp === undefined) setOwn(v)
      onStepChange?.(v)
    },
    [last, stepProp, onStepChange],
  )

  /* ---- fit: a row or grid that would shrink text below ~85% wraps to fewer columns ---- */
  const canvasRef = React.useRef<HTMLDivElement>(null)
  const [avail, setAvail] = React.useState<number | null>(null)
  React.useLayoutEffect(() => {
    const el = canvasRef.current
    if (!el) return
    const read = () => setAvail(el.clientWidth)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const hasLabels = edges.some((e) => e.label)
  const twoLine = nodes.some((n) => wrap(n.label, n.changed ? NEW_CHARS : LABEL_CHARS).length > 1)
  const want = layout === "column" ? 1 : layout === "grid" ? Math.max(1, columns) : nodes.length
  let cols = want
  if (avail) {
    const gx = hasLabels ? 84 : 56
    const fit = Math.max(1, Math.floor((avail / 0.85 - PAD * 2 + gx) / (W + gx)))
    cols = Math.min(want, fit)
  }
  const g = geometry(nodes, cols, hasLabels, twoLine, snake)

  /* ---- replay: plays the steps once from the first ---- */
  const [replaying, setPlaying] = React.useState(false)
  // a replay ends by itself on the last step
  const playing = replaying && cur < last
  React.useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setStep(cur + 1), interval)
    return () => window.clearTimeout(t)
  }, [playing, cur, interval, setStep])

  const active = steps[cur]?.node
  const order = new Map<string, number>()
  steps.forEach((s, i) => {
    if (!order.has(s.node)) order.set(s.node, i)
  })
  const stateOf = (id: string) => {
    if (id === active) return "on"
    const i = order.get(id)
    return i !== undefined && i < cur ? "past" : "dim"
  }
  const prevNode = cur > 0 ? steps[cur - 1].node : undefined

  const nodeLabel = (id: string) => nodes.find((n) => n.id === id)?.label ?? id
  const name = label ?? title ?? "Diagram"

  return (
    <figure className={cn("sdg sdg-root", className)}>
      <style href="step-diagram" precedence="default">
        {CSS}
      </style>
      {title && <h3 className="sdg-title">{title}</h3>}
      <div className="sdg-canvas" ref={canvasRef}>
        <svg
          viewBox={`0 0 ${g.width} ${g.height}`}
          style={{ maxWidth: g.width }}
          role="img"
          aria-label={`${name}: ${nodes.map((n) => n.label + (n.changed ? ` (${changedLabel})` : "")).join(", then ")}`}
        >
          <defs>
            <marker id={`${uid}-h`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 .5 7.5 4 0 7.5z" className="sdg-head" />
            </marker>
            <marker id={`${uid}-ho`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 .5 7.5 4 0 7.5z" className="sdg-head-on" />
            </marker>
          </defs>
          {edges.map((e) => {
            const a = g.boxes.get(e.from)
            const b = g.boxes.get(e.to)
            if (!a || !b) return null
            const r = route(a, b, g.H, cols)
            // the edge into the active node from the previous step (or any edge into it on the first step) is lit
            const on = e.to === active && (prevNode === undefined || e.from === prevNode || !steps.some((s) => s.node === e.from))
            const st = on ? "on" : stateOf(e.to) === "dim" ? "dim" : "past"
            return (
              <g key={`${e.from}-${e.to}`} className="sdg-edge" data-on={on || undefined} data-dim={st === "dim" || undefined} data-past={st === "past" || undefined}>
                <path d={r.d} markerEnd={`url(#${uid}-${on ? "ho" : "h"})`} />
                {e.label && (
                  <text x={r.lx} y={r.ly} textAnchor={r.anchor}>
                    {e.label}
                  </text>
                )}
              </g>
            )
          })}
          {nodes.map((n, i) => {
            const b = g.boxes.get(n.id)!
            const lines = wrap(n.label, n.changed ? NEW_CHARS : LABEL_CHARS)
            const st = stateOf(n.id)
            const idx = steps.findIndex((s) => s.node === n.id)
            // a one-line node in a diagram of two-line nodes centres its text
            const dy = (g.H - (lines.length > 1 ? 80 : 64)) / 2
            return (
              <g
                key={n.id}
                className="sdg-node"
                style={{ "--i": i } as React.CSSProperties}
                data-on={st === "on" || undefined}
                data-dim={st === "dim" || undefined}
                data-past={st === "past" || undefined}
                data-new={n.changed || undefined}
                onClick={() => {
                  if (idx < 0) return
                  setPlaying(false)
                  setStep(idx)
                }}
              >
                <rect x={b.x} y={b.y} width={W} height={g.H} rx={10} style={{ rx: "var(--sdg-node-r)" } as React.CSSProperties} />
                {lines.map((l, j) => (
                  <text key={j} x={b.x + 14} y={b.y + dy + 26 + j * 17}>
                    {l}
                  </text>
                ))}
                {n.file && (
                  <text className="sdg-file" x={b.x + 14} y={b.y + g.H - dy - 16}>
                    {clip(n.file, FILE_CHARS)}
                  </text>
                )}
                {n.changed && (
                  <text className="sdg-new" x={b.x + W - 12} y={b.y + dy + 26} textAnchor="end">
                    {changedLabel}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      <div className="sdg-capwrap" aria-live="polite">
        <p className="sdg-kicker">
          Step {cur + 1} of {steps.length} · <b>{active ? nodeLabel(active) : ""}</b>
        </p>
        <p className="sdg-cap" key={cur}>
          {steps[cur]?.caption}
        </p>
      </div>
      <div className="sdg-ctl">
        <button
          type="button"
          className="sdg-btn"
          data-icon
          onClick={() => {
            setPlaying(false)
            setStep(cur - 1)
          }}
          disabled={cur === 0}
          aria-label="Previous step"
        >
          <ChevronLeft aria-hidden strokeWidth={1.75} />
          <span className="sdg-btn-word">Back</span>
        </button>
        <button
          type="button"
          className="sdg-btn sdg-next"
          onClick={() => {
            setPlaying(false)
            setStep(cur + 1)
          }}
          disabled={cur === last}
          aria-label="Next step"
        >
          <span className="sdg-btn-word">Next</span>
          <ChevronRight aria-hidden strokeWidth={1.75} />
        </button>
        <input
          className="sdg-range"
          type="range"
          min={0}
          max={last}
          step={1}
          value={cur}
          aria-label="Step"
          aria-valuetext={`Step ${cur + 1} of ${steps.length}: ${active ? nodeLabel(active) : ""}`}
          style={{ "--p": `${last ? (cur / last) * 100 : 100}%` } as React.CSSProperties}
          onChange={(e) => {
            setPlaying(false)
            setStep(Number(e.target.value))
          }}
        />
        <span className="sdg-count" aria-hidden>
          {cur + 1} / {steps.length}
        </span>
        {replay && (
          <button
            type="button"
            className="sdg-btn"
            data-icon
            aria-label={playing ? "Stop replay" : "Replay all steps"}
            onClick={() => {
              if (playing) {
                setPlaying(false)
                return
              }
              setStep(0)
              setPlaying(true)
            }}
          >
            {playing ? <Pause aria-hidden strokeWidth={1.75} /> : <RotateCcw aria-hidden strokeWidth={1.75} />}
            <span className="sdg-btn-word">{playing ? "Stop" : "Replay"}</span>
          </button>
        )}
      </div>
    </figure>
  )
}

export default StepDiagram
