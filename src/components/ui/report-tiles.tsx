"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { ArrowRight, X } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type TileImage = {
  /** Image URL (a screenshot file, or a data URI). */
  src: string
  /** What the image shows, for screen readers. */
  alt: string
  /** Shown under the image in the full-screen viewer. Defaults to `alt`. */
  caption?: string
}

export type TileSide = {
  /** A short value or phrase in large type: "2 charges", "420 ms", "Timeout". */
  value?: string
  /** One short line under it: "when the provider retried". */
  note?: string
  /** A tiny thumbnail instead of words. */
  image?: string
  /** Alt text for `image`. */
  alt?: string
}

export type TileDetail = {
  /** What the user hit before: the trigger and a concrete example. */
  problem: string
  /** The verified cause, with file references. */
  cause: string
  /** What changed and why (key files, the tradeoff). */
  change: string
  /** How it was checked, with observed values. */
  checked: string
  /** Request / response or command output, shown as code. */
  evidence?: string
  /** Screenshots: normal-size thumbnails that open full screen. */
  images?: TileImage[]
  /** Why this kind of bug happens in general. */
  why?: string
  /** The lesson beyond this codebase. */
  lesson?: string
  /** Files touched, listed in mono. */
  files?: string[]
}

export type ReportTile = {
  id: string
  /** Area name: "Webhook retries". */
  title: string
  /** One mono line: files or the part of the system. */
  path?: string
  /** One or two sentences. */
  summary: string
  before: TileSide
  after: TileSide
  detail: TileDetail
}

export type ReportTilesProps = {
  tiles?: ReportTile[]
  /** The section heading above the tiles; it also names the list for screen readers. Default "What changed". */
  label?: string
  /** Keep `label` for screen readers only, when the page already has its own heading. */
  hideLabel?: boolean
  /** Narrowest a tile may get before the grid drops a column (px). Default 280: three tiles fill a 1080px row. */
  minTileWidth?: number
  /** Labels for the dialog's parts, if your page uses other words. */
  labels?: Partial<Record<"problem" | "cause" | "change" | "checked" | "evidence" | "files" | "learn" | "why" | "lesson", string>>
  /** Called when a tile's dialog opens. */
  onOpen?: (id: string) => void
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                Default data                                */
/* -------------------------------------------------------------------------- */

/** A tiny invented invoice list, drawn as SVG, for the default thumbnails. */
function thumb(after: boolean) {
  const rows = [0, 1, 2, 3, 4]
    .map((i) => {
      const y = 30 + i * 13
      const status = after
        ? `<rect x="104" y="${y - 3.5}" width="${[34, 26, 38, 22, 30][i]}" height="4" rx="2" fill="#11111366"/>`
        : `<rect x="112" y="${y - 4}" width="16" height="6" rx="3" fill="${["#d0d5dd", "#f4b740", "#d0d5dd", "#ef4444", "#22c55e"][i]}"/>`
      return `<rect x="14" y="${y - 3.5}" width="${[52, 44, 60, 40, 48][i]}" height="4" rx="2" fill="#1111132e"/>${status}<rect x="14" y="${y + 5.5}" width="132" height=".6" fill="#11111312"/>`
    })
    .join("")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#fbfbfa"/><rect x="14" y="12" width="${after ? 70 : 46}" height="6" rx="3" fill="#11111399"/>${rows}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const THUMB_BEFORE = thumb(false)
const THUMB_AFTER = thumb(true)

export const DEFAULT_REPORT_TILES: ReportTile[] = [
  {
    id: "retries",
    title: "Webhook retries",
    path: "api/webhooks/payments.ts · src/lib/idempotency.ts",
    summary: "A payment webhook the provider sends twice now books one charge, not two.",
    before: { value: "2 charges", note: "when a slow webhook was resent" },
    after: { value: "1 charge", note: "the resend is recognised" },
    detail: {
      problem:
        "Harbor & Finch charged one customer twice for invoice INV-2041. The payment provider resent a webhook after the first delivery took 11 s to answer.",
      cause:
        "api/webhooks/payments.ts wrote the payment before it answered and kept no record of events it had handled, so the provider's resend after its 10 s timeout ran the whole handler again.",
      change:
        "Each event id is stored in a new processed_events table in the same transaction as the payment (src/lib/idempotency.ts). An id seen before gets an immediate 200 and no second write. The handler also answers before it renders the receipt, so it stays under the timeout.",
      checked:
        "Replayed one event five times with the provider's CLI: one payment row, four 200 responses marked duplicate. A unit test sends the resend while the first transaction is still open.",
      evidence:
        'POST /api/webhooks/payments\n{ "id": "evt_7Q2", "type": "payment.succeeded" }\n\n← 200 { "status": "processed" }   1st\n← 200 { "status": "duplicate" }   2nd–5th\n\nselect count(*) from payments where invoice = \'INV-2041\'\n→ 1',
      files: ["api/webhooks/payments.ts", "src/lib/idempotency.ts", "db/migrations/0041_processed_events.sql"],
      why: "Webhook senders deliver at least once: a slow or failed answer means they send again. Any handler that moves money has to expect the same event twice.",
      lesson:
        "Make every handler with side effects idempotent: key the work on an id the sender gives you and record it in the same transaction as the effect.",
    },
  },
  {
    id: "rates",
    title: "Exchange rates",
    path: "src/lib/rates.ts",
    summary: "Invoice pages read rates from a ten-minute cache instead of asking the rates service every time.",
    before: { value: "420 ms", note: "per invoice page" },
    after: { value: "38 ms", note: "from the cache" },
    detail: {
      problem: "Opening an invoice in a foreign currency took close to half a second, and a busy morning hit the rates service's limit of 600 calls a minute.",
      cause: "src/lib/rates.ts fetched the rate on every render, one network round trip per invoice, even though the service only updates rates every 15 minutes.",
      change:
        "Rates are kept in memory for ten minutes per currency pair, and two requests for the same pair at once share one fetch. A stale rate is shown with its time if the service is down.",
      checked: "Median page time over 200 loads: 420 ms before, 38 ms after. Calls to the rates service dropped from 5,800 to 140 in the same hour of traffic.",
      why: "Data that changes slowly but is read constantly is the classic case for a cache; the hard part is choosing how stale is acceptable.",
      lesson: "Write down the freshness the business actually needs (here, 15 minutes) before you pick a cache lifetime.",
    },
  },
  {
    id: "pdf",
    title: "PDF rendering",
    path: "workers/render-pdf.ts",
    summary: "Long invoices render in a background queue and arrive by email, instead of timing out in the browser.",
    before: { value: "Timeout", note: "on invoices over 40 lines" },
    after: { value: "Queued", note: "emailed when ready" },
    detail: {
      problem: "Downloading the PDF of an invoice with more than 40 lines failed after 30 s with a gateway timeout.",
      cause: "The PDF was rendered inside the web request (api/invoices/pdf.ts), and the headless browser needs about 1 s per page.",
      change: "The request now puts a job on the render queue and returns at once. workers/render-pdf.ts renders it and emails a link; the page says when it was sent.",
      checked: "A 120-line invoice: the request returns in 90 ms, the email arrives after 41 s. A failed render retries three times, then writes to the job log.",
      why: "Web requests have hard time limits; slow work belongs in a queue that a worker drains at its own pace.",
      lesson: "If a request can take longer than a person will wait, move the work behind a queue and tell them where the result will appear.",
    },
  },
  {
    id: "list",
    title: "Invoice list",
    path: "src/screens/invoices.tsx",
    summary: "The status column reads as words, “Paid 2 Dec” or “Overdue 6 days”, instead of coloured dots.",
    before: { image: THUMB_BEFORE, alt: "Invoice list with coloured status dots" },
    after: { image: THUMB_AFTER, alt: "Invoice list with status written as words" },
    detail: {
      problem: "Support heard that overdue invoices were hard to find: the status was a red, amber or green dot, with no words and no date.",
      cause: "src/screens/invoices.tsx mapped the status to a colour only, so it also failed for colour-blind readers and in print.",
      change: "The column now writes the status and its date in words, and only an overdue invoice takes the destructive tone. Sorting by status sorts by how overdue it is.",
      checked: "Checked at 1440 and 390 px in light and dark, and with a colour-blindness filter. Screenshots below.",
      images: [
        { src: THUMB_BEFORE, alt: "Before: status dots", caption: "Before: status as a coloured dot, no date" },
        { src: THUMB_AFTER, alt: "After: status in words", caption: "After: “Paid 2 Dec”, “Overdue 6 days”" },
      ],
      why: "Colour alone carries no meaning for a screen reader, in print or for one man in twelve.",
      lesson: "Say status in words first; let colour support it, never replace it.",
    },
  },
  {
    id: "due",
    title: "Due dates",
    path: "db/migrations/0042_due_at.sql",
    summary: "Invoices store a due date, so “overdue” is computed in the database instead of in each screen.",
    before: { value: "No column", note: "worked out in three places" },
    after: { value: "due_at", note: "one indexed column" },
    detail: {
      problem: "The invoice list, the reminder email and the dashboard disagreed on which invoices were overdue.",
      cause: "Each computed the due date from issued_at plus payment terms in its own code, and the email ignored custom terms.",
      change: "Migration 0042 adds due_at, fills it for 18,204 existing invoices and indexes it. All three readers now use the column.",
      checked: "Dry run on a copy of production first: 18,204 rows updated, 0 nulls left. The three screens now agree on 312 overdue invoices.",
      why: "When the same rule is computed in several places, the copies drift apart.",
      lesson: "Give a business rule one home, and prefer storing a derived value when many readers need it.",
    },
  },
]

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.rpt {
  --rpt-ink: #000; --rpt-surface: #fff; --rpt-accent: #0060e2;
  --rpt-t1: color-mix(in oklab, var(--rpt-ink) 88%, transparent);
  --rpt-t2: color-mix(in oklab, var(--rpt-ink) 61%, transparent);
  --rpt-t3: color-mix(in oklab, var(--rpt-ink) 45%, transparent);
  --rpt-t4: color-mix(in oklab, var(--rpt-ink) 27%, transparent);
  --rpt-fill: color-mix(in oklab, var(--rpt-ink) 4.5%, transparent);
  --rpt-line: color-mix(in oklab, var(--rpt-ink) 8%, transparent);
  --rpt-shadow: 0 0 0 .5px rgb(0 0 0 / .07), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --rpt-lift: 0 0 0 .5px rgb(0 0 0 / .08), 0 2px 4px -1px rgb(0 0 0 / .06), 0 12px 28px -18px rgb(0 0 0 / .28);
  --rpt-pop: 0 0 0 .5px rgb(0 0 0 / .08), 0 28px 70px -24px rgb(0 0 0 / .4);
  --rpt-scrim: rgb(0 0 0 / .26);
  --rpt-ease: cubic-bezier(.22, 1, .36, 1);
  --rpt-radius: 14px; --rpt-inner: 8px; --rpt-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  font: 13px/20px var(--rpt-font, var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif));
  color: var(--rpt-t1); -webkit-font-smoothing: antialiased; text-align: left;
}
:is(.dark, [data-theme="dark"]) .rpt {
  --rpt-ink: #fff; --rpt-surface: #1c1c1e; --rpt-accent: #4d8dff;
  --rpt-t1: color-mix(in oklab, var(--rpt-ink) 90%, transparent);
  --rpt-t2: color-mix(in oklab, var(--rpt-ink) 62%, transparent);
  --rpt-t3: color-mix(in oklab, var(--rpt-ink) 46%, transparent);
  --rpt-fill: color-mix(in oklab, var(--rpt-ink) 6%, transparent);
  --rpt-line: color-mix(in oklab, var(--rpt-ink) 10%, transparent);
  --rpt-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
  --rpt-lift: 0 0 0 .5px rgb(255 255 255 / .14), 0 12px 28px -16px rgb(0 0 0 / .7);
  --rpt-pop: 0 0 0 .5px rgb(255 255 255 / .12), 0 28px 70px -20px rgb(0 0 0 / .8);
  --rpt-scrim: rgb(0 0 0 / .55);
}
html[data-style="mono"] .rpt {
  --rpt-accent: #111; --rpt-shadow: 0 0 0 1px rgb(0 0 0 / .14); --rpt-lift: 0 0 0 1px rgb(0 0 0 / .4);
  --rpt-pop: 0 0 0 1px rgb(0 0 0 / .2), 0 24px 60px -30px rgb(0 0 0 / .4);
  --rpt-line: color-mix(in oklab, var(--rpt-ink) 12%, transparent);
  --rpt-ease: cubic-bezier(.2, .9, .1, 1); --rpt-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  --rpt-radius: 6px; --rpt-inner: 4px;
}
html[data-style="mono"].dark .rpt { --rpt-surface: #0a0a0a; --rpt-accent: #f2f2f2; --rpt-shadow: 0 0 0 1px rgb(255 255 255 / .16); --rpt-lift: 0 0 0 1px rgb(255 255 255 / .45); --rpt-pop: 0 0 0 1px rgb(255 255 255 / .2) }
html[data-style="mono"] .rpt-val { font-size: 17px; letter-spacing: -.02em }
html[data-style="glass"] .rpt {
  --rpt-ink: var(--pane-ink); --rpt-surface: var(--pane-solid); --rpt-accent: var(--pane-accent);
  --rpt-ease: var(--pane-ease); --rpt-font: var(--pane-font);
  --rpt-t1: var(--pane-t1); --rpt-t2: var(--pane-t2); --rpt-t3: var(--pane-t3); --rpt-t4: var(--pane-t4);
  --rpt-line: color-mix(in oklab, var(--pane-ink) 12%, transparent); --rpt-fill: color-mix(in oklab, var(--pane-ink) 6%, transparent);
  --rpt-radius: 22px; --rpt-inner: 12px;
}
html[data-style="glass"] .rpt-tile { background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .rpt-tile { -webkit-backdrop-filter: blur(22px) saturate(2); backdrop-filter: blur(22px) saturate(2) }
  html[data-style="glass"].dark .rpt-tile { -webkit-backdrop-filter: blur(22px) saturate(1.8); backdrop-filter: blur(22px) saturate(1.8) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .rpt-tile { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.rpt *, .rpt *::before, .rpt *::after { box-sizing: border-box }
:where(.rpt) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; text-align: inherit; -webkit-tap-highlight-color: transparent }
:where(.rpt) :is(p, h3, dl, dd, ul, li, pre, figure) { margin: 0; padding: 0 }
.rpt-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }

/* The grid: columns follow the container, from one at 360px up */
.rpt-root { container-type: inline-size; width: 100%; min-width: 0 }
.rpt-grid { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--rpt-min, 280px)), 1fr)) }
.rpt-label { margin: 0 0 12px; font-size: 15px; line-height: 22px; font-weight: 500; color: var(--rpt-t1); text-wrap: balance }
.rpt-grid > li { display: flex; min-width: 0; animation: rpt-in .5s var(--rpt-ease) backwards; animation-delay: calc(var(--i) * 45ms) }

.rpt-tile { position: relative; display: flex; flex-direction: column; width: 100%; min-width: 0; border-radius: var(--rpt-radius);
  background: var(--rpt-surface); box-shadow: var(--rpt-shadow); overflow: hidden;
  transition: transform .22s var(--rpt-ease), box-shadow .22s var(--rpt-ease) }
@media (hover: hover) { .rpt-tile:hover { transform: translateY(-2px); box-shadow: var(--rpt-lift) } }
.rpt-tile:active { transform: scale(.985); transition-duration: .1s }
.rpt-tile:focus { outline: none }
.rpt-tile:focus-visible { outline: 2px solid var(--rpt-accent); outline-offset: 3px }

/* Before → after strip */
.rpt-strip { display: grid; grid-template-columns: minmax(0, 1fr) 14px minmax(0, 1fr); align-items: stretch; gap: 6px; padding: 10px 10px 0 }
.rpt-strip > svg { align-self: center }
.rpt-side { position: relative; display: flex; flex-direction: column; justify-content: center; min-width: 0; min-height: 72px;
  padding: 8px 10px; border-radius: var(--rpt-inner); background: var(--rpt-fill); overflow: hidden }
.rpt-side img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top left; display: block }
.rpt-side[data-img] { aspect-ratio: 16 / 10; min-height: 0; box-shadow: inset 0 0 0 .5px var(--rpt-line) }
.rpt-val { display: block; font-size: 19px; line-height: 24px; font-weight: 500; letter-spacing: -.02em; font-variant-numeric: tabular-nums;
  color: var(--rpt-t1); text-wrap: balance }
.rpt-side[data-before] .rpt-val { color: var(--rpt-t2) }
.rpt-note { display: block; margin-top: 2px; font-size: 12px; line-height: 16px; color: var(--rpt-t3); overflow-wrap: anywhere;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden }
.rpt-arrow { width: 14px; height: 14px; color: var(--rpt-t3) }

.rpt-body { display: flex; flex-direction: column; gap: 3px; padding: 12px 14px 15px }
.rpt-path { font: 400 12px/16px var(--rpt-mono); color: var(--rpt-t3); overflow-wrap: anywhere }
.rpt-title { margin-top: 2px; font-size: 14.5px; line-height: 20px; font-weight: 500; color: var(--rpt-t1) }
.rpt-sum { font-size: 13px; line-height: 19px; color: var(--rpt-t2); text-wrap: pretty }

@container (max-width: 420px) {
  .rpt-grid { gap: 10px }
}

/* ---- Detail dialog: centred, ~480px, scrolls inside, one soft shadow ---- */
.rpt-layer { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 16px; background: var(--rpt-scrim);
  animation: rpt-fade .22s var(--rpt-ease) backwards }
.rpt-card { position: relative; width: min(480px, 100%); max-height: min(82vh, 760px); overflow: auto; overscroll-behavior: contain;
  border-radius: calc(var(--rpt-radius) + 2px); background: var(--rpt-surface); box-shadow: var(--rpt-pop); padding: 20px 22px 22px; outline: none;
  animation: rpt-pop .34s var(--rpt-ease) backwards }
.rpt-card[inert] { visibility: hidden }
html[data-style="glass"] .rpt-card { background-color: var(--pane-tint-float); background-image: var(--pane-sheen); box-shadow: var(--pane-pop) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .rpt-card { -webkit-backdrop-filter: blur(20px) saturate(1.7); backdrop-filter: blur(20px) saturate(1.7) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .rpt-card { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.rpt-dhead { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: start; margin-bottom: 14px }
.rpt-dmeta { display: block; font: 400 12px/16px var(--rpt-mono); color: var(--rpt-t3); overflow-wrap: anywhere; margin-bottom: 4px }
.rpt-dtitle { font-size: 17px; line-height: 24px; font-weight: 500; color: var(--rpt-t1); text-wrap: balance }
.rpt-x { display: grid; place-items: center; width: 28px; height: 28px; margin: -2px -6px 0 0; border-radius: 8px; color: var(--rpt-t3);
  transition: background-color .16s var(--rpt-ease), color .16s var(--rpt-ease) }
.rpt-x svg { width: 16px; height: 16px }
@media (hover: hover) { .rpt-x:hover { background: var(--rpt-fill); color: var(--rpt-t1) } }
.rpt-x:focus { outline: none }
.rpt-x:focus-visible { outline: 2px solid var(--rpt-accent); outline-offset: 1px }
.rpt-dl { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px }
.rpt-dl > div { min-width: 0 }
.rpt-dl dt { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--rpt-t3) }
.rpt-dl dd { margin: 3px 0 0; font-size: 13.5px; line-height: 21px; color: var(--rpt-t1); overflow-wrap: anywhere; text-wrap: pretty }
.rpt-code { margin-top: 5px !important; padding: 10px 12px !important; border-radius: var(--rpt-inner); background: var(--rpt-fill);
  font: 12px/18px var(--rpt-mono); color: var(--rpt-t1); white-space: pre; overflow-x: auto }
.rpt-files { list-style: none; display: grid; gap: 2px; margin-top: 3px !important; font: 12.5px/18px var(--rpt-mono); color: var(--rpt-t2) }
.rpt-files li { overflow-wrap: anywhere }
.rpt-shots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 6px !important }
.rpt-shot { display: flex; flex-direction: column; gap: 5px; min-width: 0; cursor: zoom-in !important }
.rpt-shot img { display: block; width: 100%; height: auto; border-radius: var(--rpt-inner); box-shadow: 0 0 0 .5px var(--rpt-line), 0 1px 2px rgb(0 0 0 / .06); background: var(--rpt-fill) }
.rpt-shot span { font-size: 12px; line-height: 16px; color: var(--rpt-t3) }
.rpt-shot:focus { outline: none }
.rpt-shot:focus-visible img { outline: 2px solid var(--rpt-accent); outline-offset: 2px }
.rpt-learn { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--rpt-line) }
.rpt-learn > p { margin-bottom: 10px; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--rpt-t2) }

/* Full-screen image viewer */
.rpt-lb { position: fixed; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  padding: 24px 16px; background: rgb(10 10 12 / .93); cursor: zoom-out; outline: none; animation: rpt-fade .2s var(--rpt-ease) backwards }
.rpt-lb img { max-width: min(1500px, 100%); max-height: 82vh; object-fit: contain; border-radius: 10px; animation: rpt-pop .3s var(--rpt-ease) backwards }
.rpt-lb p { max-width: 70ch; margin: 0; color: rgb(255 255 255 / .86); font-size: 13.5px; line-height: 20px; text-align: center }

@keyframes rpt-in { from { opacity: 0; filter: blur(3px); transform: translateY(4px) } }
@keyframes rpt-fade { from { opacity: 0 } }
@keyframes rpt-pop { from { opacity: 0; transform: translateY(6px) scale(.98) } }
@media (prefers-reduced-motion: reduce) {
  .rpt *, .rpt *::before, .rpt *::after, .rpt.rpt-layer { animation: none !important; transition: none !important }
}
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .rpt { --rpt-ink: #000; --rpt-surface: #fff; --rpt-accent: #111; --rpt-shadow: 0 0 0 1px rgb(0 0 0 / .14); --rpt-ease: cubic-bezier(.2, .9, .1, 1); --rpt-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .rpt { --rpt-ink: #fff; --rpt-surface: #0a0a0a; --rpt-accent: #f2f2f2; --rpt-shadow: 0 0 0 1px rgb(255 255 255 / .16); --rpt-ease: cubic-bezier(.2, .9, .1, 1); --rpt-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .rpt { --rpt-ink: var(--pane-ink); --rpt-surface: var(--pane-solid); --rpt-accent: var(--pane-accent); --rpt-shadow: var(--pane-shadow); --rpt-ease: var(--pane-ease); --rpt-font: var(--pane-font) }
html[data-style="glass"] .rpt { --rpt-t1: var(--pane-t1); --rpt-t2: var(--pane-t2); --rpt-t3: var(--pane-t3); --rpt-t4: var(--pane-t4) }
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                     Detail dialog (each piece's own copy)                  */
/* -------------------------------------------------------------------------- */

type DetailRow = { label: string; text?: string; code?: string; list?: string[] }
type Detail = { meta?: string; title: string; rows: DetailRow[]; images?: TileImage[]; learn?: DetailRow[]; learnLabel?: string }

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
  const [shot, setShot] = React.useState<TileImage | null>(null)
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
    <dl className="rpt-dl">
      {list.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          {r.text && <dd>{r.text}</dd>}
          {r.list && (
            <dd>
              <ul className="rpt-files">
                {r.list.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </dd>
          )}
          {r.code && (
            <dd>
              <pre className="rpt-code" tabIndex={0} aria-label={`${r.label}, code`}>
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
      className="rpt rpt-layer"
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div ref={cardRef} className="rpt-card" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} inert={!!shot || undefined}>
        <div className="rpt-dhead">
          <div>
            {detail.meta && <span className="rpt-dmeta">{detail.meta}</span>}
            <h3 className="rpt-dtitle" id={titleId}>
              {detail.title}
            </h3>
          </div>
          <button type="button" className="rpt-x" aria-label="Close" onClick={onClose}>
            <X aria-hidden strokeWidth={1.75} />
          </button>
        </div>
        {rows(detail.rows)}
        {!!detail.images?.length && (
          <div className="rpt-shots">
            {detail.images.map((img) => (
              <button
                key={img.src + img.alt}
                type="button"
                className="rpt-shot"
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
          <div className="rpt-learn">
            <p>{detail.learnLabel ?? "Learn"}</p>
            {rows(detail.learn)}
          </div>
        )}
      </div>
      {shot && (
        <div ref={lbRef} className="rpt-lb" role="dialog" aria-modal="true" aria-label={shot.caption ?? shot.alt} tabIndex={-1} onClick={closeShot}>
          <img src={shot.src} alt={shot.alt} />
          <p>{shot.caption ?? shot.alt}</p>
        </div>
      )}
    </div>,
    document.body,
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const LABELS = {
  problem: "Problem before",
  cause: "Why it happened",
  change: "What changed",
  checked: "How it was checked",
  evidence: "Evidence",
  files: "Files",
  learn: "Learn",
  why: "Why this happens in general",
  lesson: "Lesson beyond this codebase",
}

function Side({ side, kind }: { side: TileSide; kind: "before" | "after" }) {
  return (
    <span className="rpt-side" data-before={kind === "before" || undefined} data-img={side.image ? "" : undefined}>
      <span className="rpt-sr">{kind === "before" ? "Before: " : "After: "}</span>
      {side.image ? (
        <img src={side.image} alt={side.alt ?? ""} loading="lazy" />
      ) : (
        <>
          {side.value && <span className="rpt-val">{side.value}</span>}
          {side.note && <span className="rpt-note">{side.note}</span>}
        </>
      )}
    </span>
  )
}

/**
 * Report Tiles – one tile per area of a change, for a handoff or review page.
 *
 * Each tile shows a small before → after strip (two short values, or a tiny screenshot on either side), a mono
 * path line, a title and one or two sentences. Clicking a tile (or Enter / Space on it) opens a small centred
 * dialog with the long story: the problem before, why it happened with file references, what changed, how it was
 * checked, evidence and screenshots, and a Learn part with why this happens in general and the lesson beyond this
 * codebase. Screenshots in the dialog open full screen with their caption.
 *
 * ```tsx
 * <ReportTiles label="What changed" tiles={[{
 *   id: "retries", title: "Webhook retries", path: "api/webhooks/payments.ts",
 *   summary: "A resent webhook no longer charges twice.",
 *   before: { value: "2 charges", note: "on a provider retry" }, after: { value: "1 charge", note: "retry skipped" },
 *   detail: { problem: "…", cause: "…", change: "…", checked: "…", why: "…", lesson: "…" },
 * }]} />
 * ```
 *
 * Heading: draws its own section heading from `label` (default "What changed"), which also names the list for
 * screen readers; pass `hideLabel` when the page already has a heading. `<ReportTiles />` with no props shows a
 * filled-in example. Columns follow the container's width, from one at 360px up; the default `minTileWidth` of
 * 280 puts three tiles in a 1080px row.
 */
export function ReportTiles({ tiles = DEFAULT_REPORT_TILES, label = "What changed", hideLabel, minTileWidth = 280, labels, onOpen, className }: ReportTilesProps) {
  const [openId, setOpenId] = React.useState<string | null>(null)
  const headId = React.useId()
  const L = { ...LABELS, ...labels }
  const tile = tiles.find((t) => t.id === openId) ?? null

  const detail: Detail | null = tile
    ? {
        meta: tile.path,
        title: tile.title,
        rows: [
          { label: L.problem, text: tile.detail.problem },
          { label: L.cause, text: tile.detail.cause },
          { label: L.change, text: tile.detail.change },
          { label: L.checked, text: tile.detail.checked },
          ...(tile.detail.evidence ? [{ label: L.evidence, code: tile.detail.evidence }] : []),
          ...(tile.detail.files?.length ? [{ label: L.files, list: tile.detail.files }] : []),
        ],
        images: tile.detail.images,
        learnLabel: L.learn,
        learn: [
          ...(tile.detail.why ? [{ label: L.why, text: tile.detail.why }] : []),
          ...(tile.detail.lesson ? [{ label: L.lesson, text: tile.detail.lesson }] : []),
        ],
      }
    : null

  return (
    <div className={cn("rpt rpt-root", className)} style={{ "--rpt-min": `${minTileWidth}px` } as React.CSSProperties}>
      <style href="report-tiles" precedence="default">
        {CSS}
      </style>
      {!hideLabel && (
        <h3 className="rpt-label" id={headId}>
          {label}
        </h3>
      )}
      <ul className="rpt-grid" aria-label={hideLabel ? label : undefined} aria-labelledby={hideLabel ? undefined : headId}>
        {tiles.map((t, i) => (
          <li key={t.id} style={{ "--i": i } as React.CSSProperties}>
            <button
              type="button"
              className="rpt-tile"
              aria-haspopup="dialog"
              aria-expanded={openId === t.id}
              onClick={() => {
                setOpenId(t.id)
                onOpen?.(t.id)
              }}
            >
              <span className="rpt-strip">
                <Side side={t.before} kind="before" />
                <ArrowRight className="rpt-arrow" aria-hidden strokeWidth={1.75} />
                <Side side={t.after} kind="after" />
              </span>
              <span className="rpt-body">
                {t.path && <span className="rpt-path">{t.path}</span>}
                <span className="rpt-title">{t.title}</span>
                <span className="rpt-sum">{t.summary}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <DetailDialog detail={detail} onClose={() => setOpenId(null)} />
    </div>
  )
}

export default ReportTiles
