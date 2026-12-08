"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { ChevronRight, X } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type GlossaryImage = {
  /** Image URL (a screenshot or a small diagram). */
  src: string
  alt: string
  caption?: string
}

export type GlossaryEntry = {
  /** The term as it should be listed: "Idempotency key". */
  term: string
  /** What it means, in plain words, one to three sentences. */
  definition: string
  /** Where it shows up in this change: files, tables, the bug it explains. */
  here?: string
  /** Why it matters in general, beyond this codebase. */
  why?: string
  /** Other names people use: "idempotent", "dedupe key". */
  aka?: string[]
  /** An optional small diagram or screenshot. */
  images?: GlossaryImage[]
}

/** Every term of a page, keyed by id. Define it once per page. */
export type GlossaryTerms = Record<string, GlossaryEntry>

export type GlossaryTermProps = {
  /** The key of the term in `terms`. */
  id: string
  /** The terms object. Defaults to the nearest `GlossaryProvider`, then to the built-in example. */
  terms?: GlossaryTerms
  /** The words shown in the sentence. Defaults to the term itself. */
  children?: React.ReactNode
  className?: string
}

export type GlossaryProps = {
  terms?: GlossaryTerms
  /** A heading above the list. */
  title?: string
  /** One line under the heading. */
  description?: string
  /** Show where it appears and why it matters in the list itself, not only in the dialog. Default false. */
  expanded?: boolean
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                Default data                                */
/* -------------------------------------------------------------------------- */

export const DEFAULT_GLOSSARY: GlossaryTerms = {
  webhook: {
    term: "Webhook",
    definition: "An HTTP request another service sends to your server when something happens on its side, such as a payment succeeding.",
    here: "The payment provider posts payment.succeeded to api/webhooks/payments.ts.",
    why: "Webhooks are how services tell each other about events without polling; most payment, email and Git platforms use them.",
  },
  "at-least-once": {
    term: "At-least-once delivery",
    definition: "A promise that a message will arrive, possibly more than once. If the sender is not sure it arrived, it sends it again.",
    here: "The provider resent the event after its 10 s timeout, which caused the double charge.",
    why: "Exactly-once delivery is practically impossible over a network, so almost every queue and webhook system picks at-least-once and leaves duplicates to the receiver.",
  },
  idempotency: {
    term: "Idempotency",
    aka: ["idempotent"],
    definition: "An operation is idempotent when doing it twice has the same effect as doing it once.",
    here: "The webhook handler is now idempotent: a resent event is recognised and skipped.",
    why: "Retries are everywhere (networks, queues, people clicking twice). Idempotent handlers make retries safe instead of dangerous.",
  },
  "idempotency-key": {
    term: "Idempotency key",
    definition: "A unique id attached to a request so the receiver can tell a retry from a new request.",
    here: "The provider's event id (evt_7Q2) is stored in processed_events with a unique constraint.",
    why: "Payment APIs ask clients to send one with every charge; it is the standard tool for safe retries.",
  },
  transaction: {
    term: "Transaction",
    definition: "A group of database writes that either all happen or none happen.",
    here: "Recording the event id and writing the payment share one transaction.",
    why: "Without it, a crash between two writes leaves data half-updated: an id recorded with no payment, or the reverse.",
  },
  queue: {
    term: "Queue",
    definition: "A list of jobs that a worker takes from one at a time, so slow work happens outside the request a person is waiting on.",
    here: "Receipts and long PDFs now go on a queue drained by workers/render-pdf.ts.",
    why: "Queues keep requests fast and absorb bursts; the cost is that the result arrives later, so the interface must say where.",
  },
  cache: {
    term: "Cache",
    definition: "A saved copy of a result, kept so the next request can skip the slow work of producing it again.",
    here: "Exchange rates are kept for ten minutes in src/lib/rates.ts.",
    why: "Caching trades freshness for speed. Decide how stale is acceptable before choosing how long to keep a copy.",
  },
  "round-trip": {
    term: "Round trip",
    definition: "One request sent over the network and its answer coming back. Each one costs time, often tens to hundreds of milliseconds.",
    here: "Each invoice page made one round trip to the rates service, about 380 ms of its 420 ms.",
    why: "Counting round trips is often the fastest way to find why a page is slow.",
  },
  migration: {
    term: "Migration",
    definition: "A versioned script that changes the database's structure, such as adding a column, applied in order on every environment.",
    here: "0042_due_at.sql adds and fills due_at on invoices.",
    why: "Migrations make schema changes repeatable and reviewable; run them on a copy of production first.",
  },
  backfill: {
    term: "Backfill",
    definition: "Filling a new column or table with values for the rows that already existed before it.",
    here: "18,204 existing invoices got a due_at computed from issued_at and their payment terms.",
    why: "A new column starts empty; until the backfill runs, every reader must cope with missing values.",
  },
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.gls {
  --gls-ink: #000; --gls-surface: #fff; --gls-accent: #0060e2;
  --gls-t1: color-mix(in oklab, var(--gls-ink) 88%, transparent);
  --gls-t2: color-mix(in oklab, var(--gls-ink) 61%, transparent);
  --gls-t3: color-mix(in oklab, var(--gls-ink) 45%, transparent);
  --gls-t4: color-mix(in oklab, var(--gls-ink) 27%, transparent);
  --gls-fill: color-mix(in oklab, var(--gls-ink) 4.5%, transparent);
  --gls-line: color-mix(in oklab, var(--gls-ink) 8%, transparent);
  --gls-shadow: 0 0 0 .5px rgb(0 0 0 / .07), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --gls-pop: 0 0 0 .5px rgb(0 0 0 / .08), 0 28px 70px -24px rgb(0 0 0 / .4);
  --gls-scrim: rgb(0 0 0 / .26);
  --gls-ease: cubic-bezier(.22, 1, .36, 1);
  --gls-radius: 14px; --gls-inner: 8px; --gls-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  font: 13px/20px var(--gls-font, var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif));
  color: var(--gls-t1); -webkit-font-smoothing: antialiased; text-align: left;
}
:is(.dark, [data-theme="dark"]) .gls {
  --gls-ink: #fff; --gls-surface: #1c1c1e; --gls-accent: #4d8dff;
  --gls-t1: color-mix(in oklab, var(--gls-ink) 90%, transparent);
  --gls-t2: color-mix(in oklab, var(--gls-ink) 62%, transparent);
  --gls-t3: color-mix(in oklab, var(--gls-ink) 46%, transparent);
  --gls-fill: color-mix(in oklab, var(--gls-ink) 6%, transparent);
  --gls-line: color-mix(in oklab, var(--gls-ink) 10%, transparent);
  --gls-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
  --gls-pop: 0 0 0 .5px rgb(255 255 255 / .12), 0 28px 70px -20px rgb(0 0 0 / .8);
  --gls-scrim: rgb(0 0 0 / .55);
}
html[data-style="mono"] .gls {
  --gls-accent: #111; --gls-shadow: 0 0 0 1px rgb(0 0 0 / .14);
  --gls-pop: 0 0 0 1px rgb(0 0 0 / .2), 0 24px 60px -30px rgb(0 0 0 / .4);
  --gls-line: color-mix(in oklab, var(--gls-ink) 12%, transparent);
  --gls-ease: cubic-bezier(.2, .9, .1, 1); --gls-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  --gls-radius: 6px; --gls-inner: 4px;
}
html[data-style="mono"].dark .gls { --gls-surface: #0a0a0a; --gls-accent: #f2f2f2; --gls-shadow: 0 0 0 1px rgb(255 255 255 / .16); --gls-pop: 0 0 0 1px rgb(255 255 255 / .2) }
html[data-style="glass"] .gls {
  --gls-ink: var(--pane-ink); --gls-surface: var(--pane-solid); --gls-accent: var(--pane-accent);
  --gls-ease: var(--pane-ease); --gls-font: var(--pane-font);
  --gls-t1: var(--pane-t1); --gls-t2: var(--pane-t2); --gls-t3: var(--pane-t3); --gls-t4: var(--pane-t4);
  --gls-line: color-mix(in oklab, var(--pane-ink) 12%, transparent); --gls-fill: color-mix(in oklab, var(--pane-ink) 6%, transparent);
  --gls-radius: 22px; --gls-inner: 12px;
}

.gls *, .gls *::before, .gls *::after { box-sizing: border-box }
:where(.gls) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; text-align: inherit; -webkit-tap-highlight-color: transparent }
:where(.gls) :is(p, h3, dl, dd, ul, li, pre, figure) { margin: 0; padding: 0 }
.gls-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }


/* The term: inherits the sentence's type, marked by a dotted underline only */
.gls-t { --gls-accent: #0060e2; display: inline; font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: help;
  text-decoration: underline dotted; text-decoration-thickness: 1.5px; text-underline-offset: .22em;
  text-decoration-color: color-mix(in oklab, currentColor 42%, transparent); border-radius: 3px; -webkit-tap-highlight-color: transparent;
  -webkit-box-decoration-break: clone; box-decoration-break: clone; transition: text-decoration-color .16s cubic-bezier(.22, 1, .36, 1), background-color .16s cubic-bezier(.22, 1, .36, 1) }
:is(.dark, [data-theme="dark"]) .gls-t { --gls-accent: #4d8dff }
html[data-style="mono"] .gls-t { --gls-accent: currentColor }
html[data-style="glass"] .gls-t { --gls-accent: var(--pane-accent) }
@media (hover: hover) { .gls-t:hover { text-decoration-color: currentColor } }
.gls-t[aria-expanded="true"] { text-decoration-color: currentColor }
.gls-t:focus { outline: none }
.gls-t:focus-visible { outline: 2px solid var(--gls-accent); outline-offset: 2px }
.gls-t[data-missing] { cursor: text; text-decoration: none }

/* The list */
.gls-root { container-type: inline-size; display: flex; flex-direction: column; gap: 14px; width: 100%; min-width: 0 }
html[data-style="glass"] .gls-root { padding: 22px 24px; border-radius: var(--gls-radius); background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .gls-root { -webkit-backdrop-filter: blur(22px) saturate(2); backdrop-filter: blur(22px) saturate(2) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .gls-root { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}
.gls-head { display: flex; flex-direction: column; gap: 2px }
.gls-title { font-size: 15px; line-height: 22px; font-weight: 500; color: var(--gls-t1) }
.gls-desc { font-size: 13px; line-height: 19px; color: var(--gls-t2) }
.gls-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--gls-line) }
.gls-list > li { border-bottom: 1px solid var(--gls-line); animation: gls-in .45s var(--gls-ease) backwards; animation-delay: calc(var(--i) * 30ms) }
.gls-row { display: grid; grid-template-columns: minmax(0, 200px) minmax(0, 1fr) 16px; gap: 6px 20px; align-items: baseline;
  padding: 12px 6px; margin: 0 -6px; width: calc(100% + 12px); border-radius: 8px; transition: background-color .16s var(--gls-ease) }
@media (hover: hover) { .gls-row:hover { background: var(--gls-fill) } }
.gls-row:active { background: var(--gls-fill) }
.gls-row:focus { outline: none }
.gls-row:focus-visible { outline: 2px solid var(--gls-accent); outline-offset: -2px }
.gls-term { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--gls-t1) }
.gls-term small { display: block; font-size: 12px; line-height: 16px; font-weight: 400; color: var(--gls-t3) }
.gls-def { font-size: 13.5px; line-height: 20px; color: var(--gls-t2); text-wrap: pretty }
.gls-more { display: grid; gap: 6px; margin-top: 8px }
.gls-more span { display: block; font-size: 13px; line-height: 19px; color: var(--gls-t2) }
.gls-more b { display: block; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--gls-t3) }
.gls-chev { align-self: center; width: 14px; height: 14px; color: var(--gls-t4); transition: transform .16s var(--gls-ease), color .16s var(--gls-ease) }
@media (hover: hover) { .gls-row:hover .gls-chev { color: var(--gls-t2); transform: translateX(2px) } }

@container (max-width: 520px) {
  .gls-row { grid-template-columns: minmax(0, 1fr) 16px; gap: 2px 12px }
  .gls-def { grid-column: 1 }
  .gls-chev { grid-row: 1 / span 2; grid-column: 2 }
}

/* ---- Detail dialog: centred, ~480px, scrolls inside, one soft shadow ---- */
.gls-layer { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 16px; background: var(--gls-scrim);
  animation: gls-fade .22s var(--gls-ease) backwards }
.gls-card { position: relative; width: min(480px, 100%); max-height: min(82vh, 760px); overflow: auto; overscroll-behavior: contain;
  border-radius: calc(var(--gls-radius) + 2px); background: var(--gls-surface); box-shadow: var(--gls-pop); padding: 20px 22px 22px; outline: none;
  animation: gls-pop .34s var(--gls-ease) backwards }
.gls-card[inert] { visibility: hidden }
html[data-style="glass"] .gls-card { background-color: var(--pane-tint-float); background-image: var(--pane-sheen); box-shadow: var(--pane-pop) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .gls-card { -webkit-backdrop-filter: blur(20px) saturate(1.7); backdrop-filter: blur(20px) saturate(1.7) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .gls-card { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.gls-dhead { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: start; margin-bottom: 14px }
.gls-dmeta { display: block; font: 400 12px/16px var(--gls-mono); color: var(--gls-t3); overflow-wrap: anywhere; margin-bottom: 4px }
.gls-dtitle { font-size: 17px; line-height: 24px; font-weight: 500; color: var(--gls-t1); text-wrap: balance }
.gls-x { display: grid; place-items: center; width: 28px; height: 28px; margin: -2px -6px 0 0; border-radius: 8px; color: var(--gls-t3);
  transition: background-color .16s var(--gls-ease), color .16s var(--gls-ease) }
.gls-x svg { width: 16px; height: 16px }
@media (hover: hover) { .gls-x:hover { background: var(--gls-fill); color: var(--gls-t1) } }
.gls-x:focus { outline: none }
.gls-x:focus-visible { outline: 2px solid var(--gls-accent); outline-offset: 1px }
.gls-dl { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px }
.gls-dl > div { min-width: 0 }
.gls-dl dt { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--gls-t3) }
.gls-dl dd { margin: 3px 0 0; font-size: 13.5px; line-height: 21px; color: var(--gls-t1); overflow-wrap: anywhere; text-wrap: pretty }
.gls-code { margin-top: 5px !important; padding: 10px 12px !important; border-radius: var(--gls-inner); background: var(--gls-fill);
  font: 12px/18px var(--gls-mono); color: var(--gls-t1); white-space: pre; overflow-x: auto }
.gls-files { list-style: none; display: grid; gap: 2px; margin-top: 3px !important; font: 12.5px/18px var(--gls-mono); color: var(--gls-t2) }
.gls-files li { overflow-wrap: anywhere }
.gls-shots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 6px !important }
.gls-shot { display: flex; flex-direction: column; gap: 5px; min-width: 0; cursor: zoom-in !important }
.gls-shot img { display: block; width: 100%; height: auto; border-radius: var(--gls-inner); box-shadow: 0 0 0 .5px var(--gls-line), 0 1px 2px rgb(0 0 0 / .06); background: var(--gls-fill) }
.gls-shot span { font-size: 12px; line-height: 16px; color: var(--gls-t3) }
.gls-shot:focus { outline: none }
.gls-shot:focus-visible img { outline: 2px solid var(--gls-accent); outline-offset: 2px }
.gls-learn { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--gls-line) }
.gls-learn > p { margin-bottom: 10px; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--gls-t2) }

/* Full-screen image viewer */
.gls-lb { position: fixed; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  padding: 24px 16px; background: rgb(10 10 12 / .93); cursor: zoom-out; outline: none; animation: gls-fade .2s var(--gls-ease) backwards }
.gls-lb img { max-width: min(1500px, 100%); max-height: 82vh; object-fit: contain; border-radius: 10px; animation: gls-pop .3s var(--gls-ease) backwards }
.gls-lb p { max-width: 70ch; margin: 0; color: rgb(255 255 255 / .86); font-size: 13.5px; line-height: 20px; text-align: center }

@keyframes gls-in { from { opacity: 0; filter: blur(3px); transform: translateY(4px) } }
@keyframes gls-fade { from { opacity: 0 } }
@keyframes gls-pop { from { opacity: 0; transform: translateY(6px) scale(.98) } }
.gls-aka { display: block; margin-top: 2px; font-size: 12.5px; line-height: 18px; color: var(--gls-t3) }
/* Reduced motion: no entrances, pops or slides; every state change (open, close, hover, selection) lands at once */
@media (prefers-reduced-motion: reduce) {
  .gls, .gls *, .gls *::before, .gls *::after, .gls-t { animation: none !important; transition: none !important }
}
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .gls { --gls-ink: #000; --gls-surface: #fff; --gls-accent: #111; --gls-shadow: 0 0 0 1px rgb(0 0 0 / .14); --gls-ease: cubic-bezier(.2, .9, .1, 1); --gls-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .gls { --gls-ink: #fff; --gls-surface: #0a0a0a; --gls-accent: #f2f2f2; --gls-shadow: 0 0 0 1px rgb(255 255 255 / .16); --gls-ease: cubic-bezier(.2, .9, .1, 1); --gls-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .gls { --gls-ink: var(--pane-ink); --gls-surface: var(--pane-solid); --gls-accent: var(--pane-accent); --gls-shadow: var(--pane-shadow); --gls-ease: var(--pane-ease); --gls-font: var(--pane-font) }
html[data-style="glass"] .gls { --gls-t1: var(--pane-t1); --gls-t2: var(--pane-t2); --gls-t3: var(--pane-t3); --gls-t4: var(--pane-t4) }
/* /pane:looks */
`


/* -------------------------------------------------------------------------- */
/*                     Detail dialog (each piece's own copy)                  */
/* -------------------------------------------------------------------------- */

type DetailRow = { label: string; text?: string; code?: string; list?: string[] }
type Detail = { meta?: string; title: string; rows: DetailRow[]; images?: GlossaryImage[]; learn?: DetailRow[]; learnLabel?: string }

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * A real modal dialog: portalled to <body>, the rest of the page inert, scroll locked, focus moved in and given
 * back on close, Tab kept inside, Escape and a press outside close it. Screenshots open a full-screen viewer that
 * takes Escape first.
 */
function DetailDialog({ detail, onClose }: { detail: Detail | null; onClose: () => void }) {
  const layerRef = React.useRef<HTMLDivElement>(null)
  const cardRef = React.useRef<HTMLDivElement>(null)
  const lbRef = React.useRef<HTMLDivElement>(null)
  const returnTo = React.useRef<HTMLElement | null>(null)
  const shotFrom = React.useRef<HTMLElement | null>(null)
  const [shot, setShot] = React.useState<GlossaryImage | null>(null)
  const titleId = React.useId()
  const open = !!detail

  React.useLayoutEffect(() => {
    if (!open) return
    const layer = layerRef.current
    returnTo.current = document.activeElement as HTMLElement | null
    const undo: (() => void)[] = []
    for (const sib of Array.from(document.body.children)) {
      if (sib === layer || !(sib instanceof HTMLElement) || sib.hasAttribute("inert") || sib.contains(layer)) continue
      if (/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(sib.tagName) || sib.hasAttribute("aria-live")) continue
      sib.setAttribute("inert", "")
      undo.push(() => sib.removeAttribute("inert"))
    }
    const html = document.documentElement
    const prev = { overflow: html.style.overflow, pad: html.style.paddingRight }
    const bar = window.innerWidth - html.clientWidth
    if (bar > 0) html.style.paddingRight = `${bar}px`
    html.style.overflow = "hidden"
    cardRef.current?.focus({ preventScroll: true })
    return () => {
      for (const f of undo) f()
      html.style.overflow = prev.overflow
      html.style.paddingRight = prev.pad
      const back = returnTo.current
      if (back?.isConnected) back.focus({ preventScroll: true })
    }
  }, [open])

  // A different detail while open starts at the top, with no image open
  const detailKey = detail ? `${detail.meta ?? ""}|${detail.title}` : ""
  const [seenKey, setSeenKey] = React.useState(detailKey)
  if (seenKey !== detailKey) {
    setSeenKey(detailKey)
    setShot(null)
  }
  React.useLayoutEffect(() => {
    if (cardRef.current) cardRef.current.scrollTop = 0
  }, [detailKey])

  React.useLayoutEffect(() => {
    if (shot) lbRef.current?.focus({ preventScroll: true })
  }, [shot])

  const closeShot = () => {
    setShot(null)
    const from = shotFrom.current
    window.requestAnimationFrame(() => from?.focus({ preventScroll: true }))
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault()
      e.stopPropagation()
      if (shot) closeShot()
      else onClose()
      return
    }
    if (e.key !== "Tab") return
    if (shot) {
      e.preventDefault()
      return
    }
    const list = Array.from(cardRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
    if (!list.length) {
      e.preventDefault()
      return
    }
    const first = list[0]
    const last = list[list.length - 1]
    const a = document.activeElement
    if (e.shiftKey && (a === first || a === cardRef.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && a === last) {
      e.preventDefault()
      first.focus()
    }
  }

  if (!detail || typeof document === "undefined") return null

  const rows = (list: DetailRow[]) => (
    <dl className="gls-dl">
      {list.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          {r.text && <dd>{r.text}</dd>}
          {r.list && (
            <dd>
              <ul className="gls-files">
                {r.list.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </dd>
          )}
          {r.code && (
            <dd>
              <pre className="gls-code" tabIndex={0} aria-label={`${r.label}, code`}>
                {r.code}
              </pre>
            </dd>
          )}
        </div>
      ))}
    </dl>
  )

  return createPortal(
    <div
      ref={layerRef}
      className="gls gls-layer"
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div ref={cardRef} className="gls-card" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} inert={!!shot || undefined}>
        <div className="gls-dhead">
          <div>
            {detail.meta && <span className="gls-dmeta">{detail.meta}</span>}
            <h3 className="gls-dtitle" id={titleId}>
              {detail.title}
            </h3>
          </div>
          <button type="button" className="gls-x" aria-label="Close" onClick={onClose}>
            <X aria-hidden strokeWidth={1.75} />
          </button>
        </div>
        {rows(detail.rows)}
        {!!detail.images?.length && (
          <div className="gls-shots">
            {detail.images.map((img) => (
              <button
                key={img.src + img.alt}
                type="button"
                className="gls-shot"
                aria-label={`Open full screen: ${img.caption ?? img.alt}`}
                onClick={(e) => {
                  shotFrom.current = e.currentTarget
                  setShot(img)
                }}
              >
                <img src={img.src} alt={img.alt} loading="lazy" />
                <span>{img.caption ?? img.alt}</span>
              </button>
            ))}
          </div>
        )}
        {!!detail.learn?.length && (
          <div className="gls-learn">
            <p>{detail.learnLabel ?? "Learn"}</p>
            {rows(detail.learn)}
          </div>
        )}
      </div>
      {shot && (
        <div ref={lbRef} className="gls-lb" role="dialog" aria-modal="true" aria-label={shot.caption ?? shot.alt} tabIndex={-1} onClick={closeShot}>
          <img src={shot.src} alt={shot.alt} />
          <p>{shot.caption ?? shot.alt}</p>
        </div>
      )}
    </div>,
    document.body,
  )
}



/* -------------------------------------------------------------------------- */
/*                                 Components                                 */
/* -------------------------------------------------------------------------- */

const GlossaryContext = React.createContext<GlossaryTerms | null>(null)

/** Gives every `GlossaryTerm` and `Glossary` inside it the page's one terms object. */
export function GlossaryProvider({ terms, children }: { terms: GlossaryTerms; children: React.ReactNode }) {
  return <GlossaryContext.Provider value={terms}>{children}</GlossaryContext.Provider>
}

function useTerms(own?: GlossaryTerms) {
  const ctx = React.useContext(GlossaryContext)
  return own ?? ctx ?? DEFAULT_GLOSSARY
}

function toDetail(e: GlossaryEntry): Detail {
  return {
    meta: e.aka?.length ? `Also: ${e.aka.join(", ")}` : "Term",
    title: e.term,
    rows: [
      { label: "In plain words", text: e.definition },
      ...(e.here ? [{ label: "Where it appears here", text: e.here }] : []),
    ],
    images: e.images,
    learn: e.why ? [{ label: "Why it matters in general", text: e.why }] : undefined,
  }
}

/**
 * Glossary Term – the Learn layer of a report: terms in running text that open their plain definition.
 *
 * `GlossaryTerm` marks a word in a sentence with a dotted underline. Clicking it (or Enter / Space) opens a small
 * centred dialog: what the term means in plain words, where it appears in this change, and why it matters in
 * general. `Glossary` renders every term of the page as one alphabetical list, each row opening the same dialog.
 * Terms come from one data object, so a page defines them once: pass it to `GlossaryProvider` around the page, or
 * as `terms` to each piece.
 *
 * ```tsx
 * const TERMS = { idempotency: { term: "Idempotency", definition: "…", here: "…", why: "…" } }
 *
 * <GlossaryProvider terms={TERMS}>
 *   <p>The handler is now <GlossaryTerm id="idempotency">idempotent</GlossaryTerm>.</p>
 *   <Glossary title="Learn the terms" />
 * </GlossaryProvider>
 * ```
 *
 * Heading: `Glossary` draws a heading only when `title` is passed (with an optional `description` line under it);
 * `GlossaryTerm` sits inline in a sentence and draws none. `<Glossary />` and `<GlossaryTerm id="webhook" />`
 * with no other props use a filled-in example.
 *
 * A term inside running text. Inherits the sentence's type; a dotted underline marks it.
 */
export function GlossaryTerm({ id, terms, children, className }: GlossaryTermProps) {
  const all = useTerms(terms)
  const entry = all[id]
  const [open, setOpen] = React.useState(false)
  if (!entry) {
    return (
      <span className={cn("gls-t", className)} data-missing>
        {children ?? id}
      </span>
    )
  }
  return (
    <>
      <style href="glossary-term" precedence="default">
        {CSS}
      </style>
      <button
        type="button"
        className={cn("gls-t", className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${typeof children === "string" ? children : entry.term}: definition`}
        onClick={() => setOpen(true)}
      >
        {children ?? entry.term}
      </button>
      <DetailDialog detail={open ? toDetail(entry) : null} onClose={() => setOpen(false)} />
    </>
  )
}

/** Every term of the page as one alphabetical list; each row opens the term's dialog. */
export function Glossary({ terms, title, description, expanded = false, className }: GlossaryProps) {
  const all = useTerms(terms)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const list = Object.entries(all).sort(([, a], [, b]) => a.term.localeCompare(b.term, undefined, { sensitivity: "base" }))
  const entry = openId ? all[openId] : undefined
  const headId = React.useId()

  return (
    <section className={cn("gls gls-root", className)} aria-label={title ? undefined : "Glossary"} aria-labelledby={title ? headId : undefined}>
      <style href="glossary-term" precedence="default">
        {CSS}
      </style>
      {(title || description) && (
        <div className="gls-head">
          {title && (
            <h3 className="gls-title" id={headId}>
              {title}
            </h3>
          )}
          {description && <p className="gls-desc">{description}</p>}
        </div>
      )}
      <ul className="gls-list">
        {list.map(([id, e], i) => (
          <li key={id} style={{ "--i": i } as React.CSSProperties}>
            <button type="button" className="gls-row" aria-haspopup="dialog" aria-expanded={openId === id} onClick={() => setOpenId(id)}>
              <span className="gls-term">
                {e.term}
                {!!e.aka?.length && <small>also {e.aka.join(", ")}</small>}
              </span>
              <span className="gls-def">
                {e.definition}
                {expanded && (e.here || e.why) && (
                  <span className="gls-more">
                    {e.here && (
                      <span>
                        <b>Where it appears here</b>
                        {e.here}
                      </span>
                    )}
                    {e.why && (
                      <span>
                        <b>Why it matters in general</b>
                        {e.why}
                      </span>
                    )}
                  </span>
                )}
              </span>
              <ChevronRight className="gls-chev" aria-hidden strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ul>
      <DetailDialog detail={entry ? toDetail(entry) : null} onClose={() => setOpenId(null)} />
    </section>
  )
}

export default GlossaryTerm
