"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type CheckpointFile = { path: string; added: number; removed: number }

export type Checkpoint = {
  id: string
  /** When the checkpoint was taken, as shown: "09:14". */
  time: string
  /** What the agent had just done: "Added the CSV writer". */
  summary: string
  /** Files the step changed, with line counts. */
  files: CheckpointFile[]
}

export type CheckpointRailProps = {
  /** Checkpoints, oldest first. Defaults to a coding agent's "Invoice export" run at Northwind. */
  checkpoints?: Checkpoint[]
  /** The id of the checkpoint the run is at now. Defaults to the last one. */
  current?: string
  /** The run's name in the header. */
  title?: string
  /** Called after the user confirms "Restore here", with the later checkpoints that restoring throws away. When uncontrolled the rail drops them itself. */
  onRestore?: (checkpoint: Checkpoint, discarded: Checkpoint[]) => void
  /** Called on "Fork from here": start a new run from this checkpoint and leave this one as it is. */
  onFork?: (checkpoint: Checkpoint) => void
  /** Called when the selection moves. */
  onSelect?: (checkpoint: Checkpoint) => void
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                Sample data                                 */
/* -------------------------------------------------------------------------- */

/** A coding agent adding a CSV export to Northwind's invoices: six checkpoints, the last one is now. */
export const DEFAULT_CHECKPOINT_RAIL: Checkpoint[] = [
  { id: "c1", time: "09:12", summary: "Read the export spec and the invoice model", files: [] },
  {
    id: "c2",
    time: "09:14",
    summary: "Added a CSV writer for invoices",
    files: [
      { path: "src/export/csv.ts", added: 64, removed: 0 },
      { path: "src/export/index.ts", added: 3, removed: 1 },
    ],
  },
  {
    id: "c3",
    time: "09:17",
    summary: "Wired an Export button into the invoice list",
    files: [
      { path: "src/ui/InvoiceList.tsx", added: 22, removed: 4 },
      { path: "src/ui/ExportButton.tsx", added: 41, removed: 0 },
    ],
  },
  {
    id: "c4",
    time: "09:21",
    summary: "Switched dates to ISO 8601 after a failing test",
    files: [
      { path: "src/export/csv.ts", added: 6, removed: 5 },
      { path: "test/export.test.ts", added: 18, removed: 2 },
    ],
  },
  {
    id: "c5",
    time: "09:26",
    summary: "Added a currency column with rounding",
    files: [
      { path: "src/export/csv.ts", added: 12, removed: 3 },
      { path: "src/lib/money.ts", added: 9, removed: 1 },
    ],
  },
  {
    id: "c6",
    time: "09:31",
    summary: "Renamed Export to Download across the UI",
    files: [
      { path: "src/ui/InvoiceList.tsx", added: 3, removed: 3 },
      { path: "src/ui/DownloadButton.tsx", added: 2, removed: 2 },
      { path: "src/i18n/en.json", added: 4, removed: 4 },
    ],
  },
]

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.ckr {
  --ckr-ink: #000;
  --ckr-surface: #fff;
  --ckr-accent: #0060e2;
  --ckr-t1: color-mix(in oklab, var(--ckr-ink) 88%, transparent);
  --ckr-t2: color-mix(in oklab, var(--ckr-ink) 61%, transparent);
  --ckr-t3: color-mix(in oklab, var(--ckr-ink) 45%, transparent);
  --ckr-t4: color-mix(in oklab, var(--ckr-ink) 27%, transparent);
  --ckr-fill: color-mix(in oklab, var(--ckr-ink) 4.5%, transparent);
  --ckr-fill2: color-mix(in oklab, var(--ckr-ink) 8%, transparent);
  --ckr-line: color-mix(in oklab, var(--ckr-ink) 9%, transparent);
  --ckr-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --ckr-ease: cubic-bezier(.22, 1, .36, 1);
  --ckr-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  position: relative; container-type: inline-size; width: 100%; max-width: 520px;
  font-family: var(--ckr-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif));
  font-size: 13px; line-height: 20px; color: var(--ckr-t1); -webkit-font-smoothing: antialiased; text-align: left;
}
:is(.dark, [data-theme="dark"]) .ckr {
  --ckr-ink: #fff;
  --ckr-surface: #1c1c1e;
  --ckr-accent: #4d8dff;
  --ckr-t1: color-mix(in oklab, var(--ckr-ink) 90%, transparent);
  --ckr-t2: color-mix(in oklab, var(--ckr-ink) 62%, transparent);
  --ckr-t3: color-mix(in oklab, var(--ckr-ink) 46%, transparent);
  --ckr-t4: color-mix(in oklab, var(--ckr-ink) 28%, transparent);
  --ckr-fill: color-mix(in oklab, var(--ckr-ink) 6%, transparent);
  --ckr-fill2: color-mix(in oklab, var(--ckr-ink) 10%, transparent);
  --ckr-line: color-mix(in oklab, var(--ckr-ink) 11%, transparent);
  --ckr-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
}
html[data-style="mono"] :is(.ckr-card, .ckr-row, .ckr-btn, .ckr-detail) { border-radius: 4px }

.ckr *, .ckr *::before, .ckr *::after { box-sizing: border-box }
:where(.ckr) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer }
.ckr :focus-visible { outline: 2px solid color-mix(in oklab, var(--ckr-accent) 60%, transparent); outline-offset: 1px }
.ckr-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }

.ckr-card { border-radius: 14px; background: var(--ckr-surface); box-shadow: var(--ckr-shadow); padding: 14px 10px 10px; animation: ckr-in .45s var(--ckr-ease) backwards }
.ckr-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 0 6px 10px }
.ckr-title { margin: 0; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--ckr-ink) }
.ckr-sub { display: block; font-size: 12px; line-height: 16px; color: var(--ckr-t3); font-weight: 400 }
.ckr-keys { flex: none; font-size: 12px; line-height: 16px; color: var(--ckr-t3); white-space: nowrap }
.ckr-keys kbd { display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; margin: 0 1px; border-radius: 4px; font: 500 11px/1 var(--ckr-mono); background: var(--ckr-fill2); color: var(--ckr-t2) }

/* The rail */
.ckr-list { position: relative; margin: 0; padding: 0; list-style: none; outline: none; border-radius: 10px }
.ckr .ckr-list:focus-visible { outline: none }
.ckr-row {
  position: relative; display: grid; grid-template-columns: 18px 44px minmax(0, 1fr) auto; align-items: start; column-gap: 8px;
  padding: 8px 8px 8px 6px; border-radius: 9px; cursor: pointer; transition: background-color .16s, opacity .3s var(--ckr-ease);
}
.ckr-row:hover { background: var(--ckr-fill) }
.ckr-row[aria-selected="true"] { background: var(--ckr-fill2) }
.ckr-list:focus-visible .ckr-row[aria-selected="true"] { box-shadow: 0 0 0 2px color-mix(in oklab, var(--ckr-accent) 60%, transparent) }
.ckr-row::before { content: ""; position: absolute; left: 14.5px; top: 0; bottom: 0; width: 1px; background: var(--ckr-line) }
.ckr-row:first-child::before { top: 15px }
.ckr-row:last-child::before { bottom: calc(100% - 15px) }
.ckr-row[data-discard]::before { background: none; border-left: 1px dashed var(--ckr-t4) }
.ckr-node { position: relative; z-index: 1; width: 9px; height: 9px; margin: 6px 0 0 4px; border-radius: 50%; background: var(--ckr-surface); box-shadow: inset 0 0 0 1.5px var(--ckr-t4); transition: box-shadow .2s, background-color .2s }
.ckr-row[data-current] .ckr-node { background: var(--ckr-ink); box-shadow: none }
.ckr-row[aria-selected="true"] .ckr-node { box-shadow: inset 0 0 0 2px var(--ckr-accent), 0 0 0 3px color-mix(in oklab, var(--ckr-accent) 18%, transparent) }
.ckr-row[aria-selected="true"][data-current] .ckr-node { background: var(--ckr-accent) }
.ckr-time { font-size: 12px; line-height: 20px; color: var(--ckr-t3); font-variant-numeric: tabular-nums }
.ckr-body { min-width: 0 }
.ckr-sum { display: block; color: var(--ckr-t1); text-wrap: pretty }
.ckr-meta { display: block; font-size: 12px; line-height: 16px; color: var(--ckr-t3); font-variant-numeric: tabular-nums }
.ckr-now { font-size: 12px; line-height: 20px; color: var(--ckr-t2); font-weight: 500 }
.ckr-row[data-discard] { opacity: .5 }
.ckr-row[data-discard] .ckr-sum { text-decoration: line-through; text-decoration-color: var(--ckr-t3); text-decoration-thickness: 1px }
.ckr-row[data-leaving] { opacity: 0; filter: blur(3px); transform: translateY(-4px); transition: opacity .3s var(--ckr-ease), filter .3s var(--ckr-ease), transform .3s var(--ckr-ease) }

/* What restoring would discard */
.ckr-grow { transition: height .42s var(--ckr-ease) }
.ckr-detail { margin-top: 8px; padding: 12px; border-radius: 10px; background: var(--ckr-fill) }
.ckr-detail-lead { margin: 0; color: var(--ckr-t1) }
.ckr-detail-lead b { font-weight: 500; color: var(--ckr-ink) }
.ckr-detail-note { margin: 2px 0 0; font-size: 12px; line-height: 16px; color: var(--ckr-t3) }
.ckr-files { margin: 10px 0 0; padding: 0; list-style: none; display: grid; gap: 2px }
.ckr-file { display: flex; justify-content: space-between; gap: 12px; font: 12px/18px var(--ckr-mono); color: var(--ckr-t2) }
.ckr-file span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: rtl; text-align: left }
.ckr-file span:last-child { flex: none; color: var(--ckr-t3); font-variant-numeric: tabular-nums }
.ckr-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 6px; margin-top: 12px }
.ckr-confirm { flex: 1 1 100%; margin: 0 0 2px; font-size: 12px; line-height: 16px; color: var(--ckr-t2) }
.ckr-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 12px; border-radius: 8px; font-weight: 500; white-space: nowrap;
  color: var(--ckr-t1); background: var(--ckr-surface); box-shadow: var(--ckr-shadow); transition: background-color .16s, color .16s, transform .16s var(--ckr-ease), opacity .16s;
}
.ckr-btn svg { width: 14px; height: 14px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round }
.ckr-btn:hover:not([aria-disabled="true"]) { background: color-mix(in oklab, var(--ckr-surface), var(--ckr-ink) 4%) }
.ckr-btn:active:not([aria-disabled="true"]) { transform: scale(.97) }
.ckr-btn[aria-disabled="true"] { opacity: .45; cursor: default }
.ckr-btn[data-kind="ink"] { background: var(--ckr-ink); color: var(--ckr-surface); box-shadow: none }
.ckr-btn[data-kind="ink"]:hover { background: color-mix(in oklab, var(--ckr-ink) 84%, var(--ckr-surface)) }
.ckr-btn[data-kind="quiet"] { background: none; box-shadow: none; color: var(--ckr-t2) }
.ckr-btn[data-kind="quiet"]:hover { background: var(--ckr-fill2); color: var(--ckr-ink) }
.ckr-swap { animation: ckr-in .3s var(--ckr-ease) backwards }
.ckr-receipt { margin: 8px 6px 0; min-height: 16px; font-size: 12px; line-height: 16px; color: var(--ckr-t3) }
.ckr-receipt:empty { display: none }

@keyframes ckr-in { from { opacity: 0; filter: blur(3px); transform: translateY(4px) } }

@container (max-width: 400px) {
  .ckr-keys { display: none }
  .ckr-row { grid-template-columns: 18px 40px minmax(0, 1fr) }
  .ckr-now { grid-column: 3; line-height: 16px }
  .ckr-actions .ckr-btn { flex: 1 }
}
@media (hover: none) { .ckr-keys { display: none } }
@media (pointer: coarse) { .ckr-btn { height: 40px } }
@media (prefers-reduced-motion: reduce) {
  .ckr *, .ckr *::before, .ckr *::after { animation: none !important; transition: none !important }
}
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .ckr { --ckr-ink: #000; --ckr-surface: #fff; --ckr-accent: #111; --ckr-shadow: 0 0 0 1px rgb(0 0 0 / .14); --ckr-ease: cubic-bezier(.2, .9, .1, 1); --ckr-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .ckr { --ckr-ink: #fff; --ckr-surface: #0a0a0a; --ckr-accent: #f2f2f2; --ckr-shadow: 0 0 0 1px rgb(255 255 255 / .16); --ckr-ease: cubic-bezier(.2, .9, .1, 1); --ckr-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .ckr { --ckr-ink: var(--pane-ink); --ckr-surface: var(--pane-solid); --ckr-accent: var(--pane-accent); --ckr-shadow: var(--pane-shadow); --ckr-ease: var(--pane-ease); --ckr-font: var(--pane-font) }
html[data-style="glass"] .ckr { --ckr-t1: var(--pane-t1); --ckr-t2: var(--pane-t2); --ckr-t3: var(--pane-t3); --ckr-t4: var(--pane-t4) }
html[data-style="glass"] .ckr-card { background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .ckr-card { -webkit-backdrop-filter: blur(16px) saturate(1.8); backdrop-filter: blur(16px) saturate(1.8) }
  html[data-style="glass"].dark .ckr-card { -webkit-backdrop-filter: blur(16px) saturate(1.7); backdrop-filter: blur(16px) saturate(1.7) }
}
html[data-style="glass"][data-refract] .ckr-card { -webkit-backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06); backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06) }
html[data-style="glass"].dark[data-refract] .ckr-card { -webkit-backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8); backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8) }
html[data-style="glass"] .ckr-card .ckr-card { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-color: var(--pane-tint-nested) }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  html[data-style="glass"] .ckr-card { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-image: none !important }
}
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const MINUS = "−"
const counts = (a: number, r: number) => `+${a} ${MINUS}${r}`
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Sums line counts per path across several checkpoints, in first-seen order. */
function mergeFiles(cps: Checkpoint[]): CheckpointFile[] {
  const by = new Map<string, CheckpointFile>()
  for (const cp of cps)
    for (const f of cp.files) {
      const had = by.get(f.path)
      by.set(f.path, had ? { ...had, added: had.added + f.added, removed: had.removed + f.removed } : { ...f })
    }
  return [...by.values()]
}

function fileMeta(files: CheckpointFile[]) {
  if (!files.length) return "No file changes"
  const a = files.reduce((s, f) => s + f.added, 0)
  const r = files.reduce((s, f) => s + f.removed, 0)
  return `${plural(files.length, "file")} · ${counts(a, r)}`
}

/** Animates the height of whatever it wraps (height: auto can't be transitioned). */
function AutoHeight({ children }: { children: React.ReactNode }) {
  const inner = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number | null>(null)
  React.useLayoutEffect(() => {
    const el = inner.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="ckr-grow" style={height !== null ? { height, overflow: "hidden" } : undefined}>
      <div ref={inner} style={{ display: "flow-root" }}>
        {children}
      </div>
    </div>
  )
}

const RestoreIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="M3 3.5v3h3" />
    <path d="M3.4 6.4A5 5 0 1 1 3 9" />
  </svg>
)
const ForkIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <circle cx="4.5" cy="3.5" r="1.5" />
    <circle cx="11.5" cy="3.5" r="1.5" />
    <circle cx="4.5" cy="12.5" r="1.5" />
    <path d="M4.5 5v6M11.5 5c0 3-7 2.5-7 6" />
  </svg>
)

/* -------------------------------------------------------------------------- */
/*                               CheckpointRail                               */
/* -------------------------------------------------------------------------- */

/**
 * Rewind or fork an agent run. A vertical rail of checkpoints, each with its time, a one-line summary and the files it
 * changed (+/− lines). Selecting an earlier checkpoint previews what restoring it would discard: the later steps fade and
 * strike through, and a panel totals their file changes. "Restore here" asks first and names how many later steps are lost;
 * "Fork from here" starts a new run from that point and leaves this one as it is.
 *
 * Keyboard (on the list): Up/Down move the selection, Home/End jump, Enter asks to restore; Escape cancels the question.
 */
export function CheckpointRail({ checkpoints = DEFAULT_CHECKPOINT_RAIL, current, title = "Invoice export", onRestore, onFork, onSelect, className }: CheckpointRailProps) {
  const id = React.useId()

  // The list and the head follow the props, and change by themselves on Restore when the props don't.
  const [list, setList] = React.useState(checkpoints)
  const [prevProps, setPrevProps] = React.useState({ checkpoints, current })
  const [head, setHead] = React.useState(current ?? checkpoints.at(-1)?.id)
  const [selected, setSelected] = React.useState(current ?? checkpoints.at(-1)?.id)
  const [confirming, setConfirming] = React.useState(false)
  const [leaving, setLeaving] = React.useState<Set<string>>(() => new Set())
  const [receipt, setReceipt] = React.useState("")
  if (prevProps.checkpoints !== checkpoints || prevProps.current !== current) {
    setPrevProps({ checkpoints, current })
    setList(checkpoints)
    const h = current ?? checkpoints.at(-1)?.id
    setHead(h)
    setSelected(h)
    setConfirming(false)
  }

  const listRef = React.useRef<HTMLOListElement>(null)
  const confirmRef = React.useRef<HTMLButtonElement>(null)
  const restoreRef = React.useRef<HTMLButtonElement>(null)

  const headIdx = Math.max(0, list.findIndex((c) => c.id === head))
  const selIdx = Math.max(0, list.findIndex((c) => c.id === selected))
  const sel = list[selIdx]
  const discarded = selIdx < headIdx ? list.slice(selIdx + 1, headIdx + 1) : []
  const lost = mergeFiles(discarded)

  React.useEffect(() => {
    if (confirming) confirmRef.current?.focus()
  }, [confirming])

  // the latest selection, so several quick key presses each move one row
  const selRef = React.useRef(selIdx)
  React.useLayoutEffect(() => {
    selRef.current = selIdx
  })
  const select = (i: number) => {
    const cp = list[Math.min(list.length - 1, Math.max(0, i))]
    if (!cp || cp.id === list[selRef.current]?.id) return
    selRef.current = list.indexOf(cp)
    setSelected(cp.id)
    setConfirming(false)
    onSelect?.(cp)
    // keep the row in view inside a scrolling parent, without jumping the page
    listRef.current?.querySelector<HTMLElement>(`[data-id="${cp.id}"]`)?.scrollIntoView({ block: "nearest" })
  }

  const askRestore = () => {
    if (discarded.length) setConfirming(true)
  }
  const cancel = (refocus: "list" | "restore") => {
    setConfirming(false)
    window.requestAnimationFrame(() => (refocus === "list" ? listRef.current : restoreRef.current)?.focus())
  }
  const restore = () => {
    if (!sel || !discarded.length) return
    const gone = discarded
    onRestore?.(sel, gone)
    setConfirming(false)
    setReceipt(`Restored to ${sel.time}. ${plural(gone.length, "later step")} discarded.`)
    setLeaving(new Set(gone.map((c) => c.id)))
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    window.setTimeout(
      () => {
        setList((l) => l.filter((c) => !gone.some((g) => g.id === c.id)))
        setHead(sel.id)
        setLeaving(new Set())
        listRef.current?.focus()
      },
      reduce ? 0 : 320,
    )
  }
  const fork = () => {
    if (!sel) return
    onFork?.(sel)
    setConfirming(false)
    setReceipt(`Forked a new run from ${sel.time}. This run is unchanged.`)
  }

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key
    if (k === "ArrowDown") select(selRef.current + 1)
    else if (k === "ArrowUp") select(selRef.current - 1)
    else if (k === "Home") select(0)
    else if (k === "End") select(list.length - 1)
    else if (k === "Enter" || k === " ") askRestore()
    else if (k === "Escape" && confirming) cancel("list")
    else return
    e.preventDefault()
  }

  const isHead = sel?.id === head

  return (
    <div className={cn("ckr", className)} role="group" aria-labelledby={`${id}-title`}>
      <style href="checkpoint-rail" precedence="default">
        {CSS}
      </style>
      <div className="ckr-card">
        <div className="ckr-head">
          <h3 className="ckr-title" id={`${id}-title`}>
            Checkpoints
            <span className="ckr-sub">
              {title} · {plural(list.length, "checkpoint")}
            </span>
          </h3>
          <span className="ckr-keys" aria-hidden>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move · <kbd>↵</kbd> restore
          </span>
        </div>

        <ol
          ref={listRef}
          className="ckr-list"
          role="listbox"
          tabIndex={0}
          aria-labelledby={`${id}-title`}
          aria-activedescendant={sel ? `${id}-${sel.id}` : undefined}
          aria-describedby={`${id}-lead`}
          onKeyDown={onKey}
        >
          {list.map((cp, i) => {
            const cur = cp.id === head
            const willGo = i > selIdx && i <= headIdx
            return (
              <li
                key={cp.id}
                id={`${id}-${cp.id}`}
                data-id={cp.id}
                className="ckr-row"
                role="option"
                aria-selected={cp.id === selected}
                data-current={cur ? "" : undefined}
                data-discard={willGo ? "" : undefined}
                data-leaving={leaving.has(cp.id) ? "" : undefined}
                onClick={() => {
                  select(i)
                  listRef.current?.focus()
                }}
              >
                <span className="ckr-node" aria-hidden />
                <span className="ckr-time">{cp.time}</span>
                <span className="ckr-body">
                  <span className="ckr-sum">{cp.summary}</span>
                  <span className="ckr-meta">{fileMeta(cp.files)}</span>
                  {willGo && <span className="ckr-sr">, would be discarded</span>}
                </span>
                {cur && <span className="ckr-now">Now</span>}
              </li>
            )
          })}
        </ol>

        {sel && (
          <AutoHeight>
            <div className="ckr-detail">
              <div key={`${sel.id}-${isHead}`} className="ckr-swap" id={`${id}-lead`}>
                {isHead ? (
                  <>
                    <p className="ckr-detail-lead">
                      <b>{sel.time}</b> is where the run is now
                    </p>
                    <p className="ckr-detail-note">Pick an earlier checkpoint to see what restoring it would discard.</p>
                    {sel.files.length > 0 && <Files files={sel.files} />}
                  </>
                ) : (
                  <>
                    <p className="ckr-detail-lead">
                      Restoring to <b>{sel.time}</b> discards {plural(discarded.length, "later step")}
                    </p>
                    <p className="ckr-detail-note">{lost.length ? `Their changes to ${fileMeta(lost)}:` : "They changed no files."}</p>
                    {lost.length > 0 && <Files files={lost} />}
                  </>
                )}
              </div>
              <div className="ckr-actions">
                {confirming ? (
                  <>
                    <p className="ckr-confirm" id={`${id}-confirm`}>
                      Discard {plural(discarded.length, "later step")} and go back to {sel.time}? This can’t be undone; fork instead to keep them.
                    </p>
                    <button type="button" className="ckr-btn" data-kind="quiet" onClick={() => cancel("restore")} onKeyDown={(e) => e.key === "Escape" && cancel("restore")}>
                      Keep them
                    </button>
                    <button
                      ref={confirmRef}
                      type="button"
                      className="ckr-btn"
                      data-kind="ink"
                      aria-describedby={`${id}-confirm`}
                      onClick={restore}
                      onKeyDown={(e) => e.key === "Escape" && cancel("restore")}
                    >
                      Discard {discarded.length} and restore
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="ckr-btn" onClick={fork}>
                      <ForkIcon />
                      Fork from here
                    </button>
                    <button
                      ref={restoreRef}
                      type="button"
                      className="ckr-btn"
                      data-kind={isHead ? undefined : "ink"}
                      aria-disabled={isHead || undefined}
                      onClick={isHead ? undefined : askRestore}
                    >
                      <RestoreIcon />
                      Restore here
                    </button>
                  </>
                )}
              </div>
            </div>
          </AutoHeight>
        )}
        <p className="ckr-receipt" role="status">
          {receipt}
        </p>
      </div>
    </div>
  )
}

function Files({ files }: { files: CheckpointFile[] }) {
  return (
    <ul className="ckr-files">
      {files.map((f) => (
        <li key={f.path} className="ckr-file">
          <span>
            <bdi>{f.path}</bdi>
          </span>
          <span>{counts(f.added, f.removed)}</span>
        </li>
      ))}
    </ul>
  )
}
