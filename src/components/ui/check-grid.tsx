"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type CheckState = "passed" | "automated" | "untested" | "failed"

export type CheckImage = {
  /** Image URL (a screenshot file, or a data URI). */
  src: string
  /** What the image shows, for screen readers. */
  alt: string
  /** Shown under the thumbnail and in the full-screen viewer. Defaults to `alt`. */
  caption?: string
}

export type Check = {
  id: string
  /** One line: what the check proves. "A resent event books one charge". */
  title: string
  state: CheckState
  /** What was checked, in a sentence, when the title is not enough. */
  what?: string
  /** How it was run: the steps, the tool, the environment. */
  how?: string
  /** What was seen: the observed value. */
  observed?: string
  /** Request / response, a query and its result, or command output. */
  evidence?: string
  /** Screenshots per step. */
  images?: CheckImage[]
  /** Optional Learn note: why this check matters in general. */
  why?: string
}

export type CheckGroup = {
  /** Row label: an area of the change, "Webhook retries". */
  label: string
  /** One mono line under the label: a file or a scope. */
  note?: string
  checks: Check[]
}

export type CheckGridProps = {
  groups?: CheckGroup[]
  /** The sentence on top. Defaults to "44 of 48 checks passed", worked out from the states. */
  summary?: string
  /** Names for the four states, as they appear in the legend, the tip and the dialog. */
  stateLabels?: Partial<Record<CheckState, string>>
  /** Hide the sentence, bar and legend (for a second grid on the same page). */
  hideSummary?: boolean
  /** Names the grid for screen readers. Default "Checks". */
  label?: string
  /** Called when a check's dialog opens. */
  onOpen?: (id: string) => void
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                Default data                                */
/* -------------------------------------------------------------------------- */

/** An invented invoice footer with a stale-rate line, drawn as SVG, for the default screenshot. */
const STALE_SHOT = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#fbfbfa"/><rect x="24" y="24" width="120" height="10" rx="5" fill="#11111399"/><rect x="24" y="56" width="272" height="1" fill="#11111317"/><rect x="24" y="74" width="150" height="7" rx="3.5" fill="#1111132e"/><rect x="246" y="74" width="50" height="7" rx="3.5" fill="#1111132e"/><rect x="24" y="96" width="120" height="7" rx="3.5" fill="#1111132e"/><rect x="256" y="96" width="40" height="7" rx="3.5" fill="#1111132e"/><rect x="24" y="122" width="272" height="1" fill="#11111317"/><rect x="24" y="140" width="60" height="9" rx="4.5" fill="#111113b3"/><rect x="220" y="138" width="76" height="12" rx="6" fill="#111113cc"/><text x="296" y="172" text-anchor="end" font-family="Inter, sans-serif" font-size="11" fill="#11111399">Rate from 09:40</text></svg>`,
)}`

const ck = (id: string, title: string, state: CheckState, how: string, observed: string, more: Partial<Check> = {}): Check => ({ id, title, state, how, observed, ...more })

export const DEFAULT_CHECK_GRID: CheckGroup[] = [
  {
    label: "Webhook retries",
    note: "api/webhooks/payments.ts",
    checks: [
      ck("wh-dup", "A resent event books one charge", "passed", "Replayed evt_7Q2 five times with the provider's CLI against staging.", "1 payment row; responses: 1 × processed, 4 × duplicate.", {
        evidence: 'POST /api/webhooks/payments  { "id": "evt_7Q2" }\n← 200 { "status": "processed" }\n← 200 { "status": "duplicate" }  × 4\n\nselect count(*) from payments where invoice = \'INV-2041\'\n→ 1',
        why: "Senders deliver at least once, so the only safe handler is one that can run twice with one effect.",
      }),
      ck("wh-race", "A resend during the first write waits", "automated", "Unit test: the second delivery arrives while the first transaction is still open.", "Second call blocks on the row lock, then returns duplicate. Not reproduced on staging: the timing is too narrow by hand."),
      ck("wh-fast", "Answers inside the 10 s timeout", "passed", "Timed 50 deliveries on staging.", "p95 180 ms, max 410 ms (before: up to 11 s)."),
      ck("wh-bad", "A forged signature is refused", "passed", "Sent an event signed with a wrong secret.", "401, no row written, one line in the security log."),
      ck("wh-unknown", "An unknown event type is ignored", "automated", "Unit test with type payment.disputed.", "200 with status ignored; nothing written."),
      ck("wh-audit", "The audit log names the event", "passed", "Read the audit table after the replay.", "One entry: payment.succeeded evt_7Q2, source webhook."),
    ],
  },
  {
    label: "Exchange rates",
    note: "src/lib/rates.ts",
    checks: [
      ck("fx-hit", "A second read in ten minutes is cached", "passed", "Loaded the same EUR invoice twice and read the server log.", "One call to the rates service; second page 34 ms."),
      ck("fx-share", "Two reads at once share one fetch", "automated", "Unit test fires 20 parallel reads for EUR→GBP.", "1 fetch, 20 identical results."),
      ck("fx-stale", "A stale rate shows its time when the service is down", "passed", "Blocked the rates host on staging and opened an invoice.", "Page loads; line under the total says “Rate from 09:40”.", {
        images: [{ src: STALE_SHOT, alt: "Invoice with a stale rate time under the total", caption: "Rates service blocked: the rate's time is shown under the total" }],
      }),
      ck("fx-expire", "The cache expires after ten minutes", "automated", "Unit test with a fake clock.", "Refetch at 10:00.001, not before."),
      ck("fx-speed", "Median page time", "passed", "200 loads before and after on staging.", "420 ms → 38 ms."),
    ],
  },
  {
    label: "PDF queue",
    note: "workers/render-pdf.ts",
    checks: [
      ck("pdf-long", "A 120-line invoice renders", "passed", "Requested the PDF of INV-1988 (120 lines) on staging.", "Request 90 ms; email with the link after 41 s."),
      ck("pdf-retry", "A failed render retries three times", "automated", "Worker test with a renderer that throws.", "3 attempts at 10 s, 40 s, 160 s, then one job-log entry."),
      ck("pdf-msg", "The page says where the PDF will arrive", "passed", "Clicked Download PDF.", "“We'll email it to billing@harborfinch.example in about a minute.”"),
      ck("pdf-twice", "Clicking twice queues one job", "failed", "Double-clicked Download PDF.", "Two jobs queued and two emails sent. The button is not disabled while the request is in flight; fix in the next round.", {
        evidence: "select count(*) from render_jobs where invoice = 'INV-1988' and created_at > now() - interval '1 minute'\n→ 2",
        why: "A double click is two requests. Without an idempotency key or a disabled button, the server cannot tell it from two real requests.",
      }),
      ck("pdf-load", "500 jobs at once drain without errors", "untested", "Not run: staging has one worker and the load test needs the production pool size.", "Planned for the release window."),
      ck("pdf-mail", "The email link expires after 7 days", "automated", "Unit test on the signed URL.", "Expired link returns 410 with a request-again button."),
    ],
  },
  {
    label: "Invoice list",
    note: "src/screens/invoices.tsx",
    checks: [
      ck("ui-words", "Status reads as words with a date", "passed", "Opened the list on staging at 1440 px.", "“Paid 2 Dec”, “Overdue 6 days”, “Due in 3 days”."),
      ck("ui-dark", "Dark mode", "passed", "Same list in dark mode.", "All text above 4.5:1; overdue text in the destructive tone."),
      ck("ui-390", "Phone width", "passed", "390 px wide.", "Status wraps under the amount; no horizontal scroll."),
      ck("ui-kbd", "Keyboard only", "passed", "Tab, arrows and Enter through the list.", "Every row reachable; focus ring visible on each."),
      ck("ui-cb", "Colour-blindness filter", "passed", "Chrome's deuteranopia emulation.", "Status still clear: it is in words."),
      ck("ui-sort", "Sort by status sorts by how overdue", "passed", "Sorted the 312 overdue invoices.", "Most overdue first; ties by amount."),
      ck("ui-print", "Printed list", "untested", "Not run: printing was out of scope for this round.", "—"),
      ck("ui-sr", "Screen reader reads status", "automated", "Accessibility tree check in the test suite.", "Each row's name ends with its status sentence."),
    ],
  },
  {
    label: "Due dates",
    note: "db/migrations/0042_due_at.sql",
    checks: [
      ck("db-dry", "Dry run on a copy of production", "passed", "Ran 0042 on last night's snapshot.", "18,204 rows updated in 3.1 s; 0 nulls left."),
      ck("db-down", "The migration rolls back", "passed", "Ran down, then up again on the snapshot.", "Column dropped and restored; row count equal."),
      ck("db-agree", "Three screens agree on overdue", "passed", "Compared the list, the reminder email and the dashboard.", "312 overdue invoices in all three."),
      ck("db-terms", "Custom payment terms are honoured", "passed", "An invoice with 45-day terms.", "due_at = issued_at + 45 days."),
      ck("db-index", "The overdue query uses the index", "automated", "EXPLAIN in the test suite.", "Index scan on invoices_due_at_idx."),
    ],
  },
]

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.ckg {
  --ckg-ink: #000; --ckg-surface: #fff; --ckg-accent: #0060e2;
  --ckg-t1: color-mix(in oklab, var(--ckg-ink) 88%, transparent);
  --ckg-t2: color-mix(in oklab, var(--ckg-ink) 61%, transparent);
  --ckg-t3: color-mix(in oklab, var(--ckg-ink) 45%, transparent);
  --ckg-t4: color-mix(in oklab, var(--ckg-ink) 27%, transparent);
  --ckg-fill: color-mix(in oklab, var(--ckg-ink) 4.5%, transparent);
  --ckg-line: color-mix(in oklab, var(--ckg-ink) 8%, transparent);
  --ckg-shadow: 0 0 0 .5px rgb(0 0 0 / .07), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --ckg-pop: 0 0 0 .5px rgb(0 0 0 / .08), 0 28px 70px -24px rgb(0 0 0 / .4);
  --ckg-scrim: rgb(0 0 0 / .26);
  --ckg-ease: cubic-bezier(.22, 1, .36, 1);
  --ckg-radius: 14px; --ckg-inner: 8px; --ckg-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  font: 13px/20px var(--ckg-font, var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif));
  color: var(--ckg-t1); -webkit-font-smoothing: antialiased; text-align: left;
}
:is(.dark, [data-theme="dark"]) .ckg {
  --ckg-ink: #fff; --ckg-surface: #1c1c1e; --ckg-accent: #4d8dff;
  --ckg-t1: color-mix(in oklab, var(--ckg-ink) 90%, transparent);
  --ckg-t2: color-mix(in oklab, var(--ckg-ink) 62%, transparent);
  --ckg-t3: color-mix(in oklab, var(--ckg-ink) 46%, transparent);
  --ckg-fill: color-mix(in oklab, var(--ckg-ink) 6%, transparent);
  --ckg-line: color-mix(in oklab, var(--ckg-ink) 10%, transparent);
  --ckg-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
  --ckg-pop: 0 0 0 .5px rgb(255 255 255 / .12), 0 28px 70px -20px rgb(0 0 0 / .8);
  --ckg-scrim: rgb(0 0 0 / .55);
}
html[data-style="mono"] .ckg {
  --ckg-accent: #111; --ckg-shadow: 0 0 0 1px rgb(0 0 0 / .14);
  --ckg-pop: 0 0 0 1px rgb(0 0 0 / .2), 0 24px 60px -30px rgb(0 0 0 / .4);
  --ckg-line: color-mix(in oklab, var(--ckg-ink) 12%, transparent);
  --ckg-ease: cubic-bezier(.2, .9, .1, 1); --ckg-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  --ckg-radius: 6px; --ckg-inner: 4px;
}
html[data-style="mono"].dark .ckg { --ckg-surface: #0a0a0a; --ckg-accent: #f2f2f2; --ckg-shadow: 0 0 0 1px rgb(255 255 255 / .16); --ckg-pop: 0 0 0 1px rgb(255 255 255 / .2) }
html[data-style="glass"] .ckg {
  --ckg-ink: var(--pane-ink); --ckg-surface: var(--pane-solid); --ckg-accent: var(--pane-accent);
  --ckg-ease: var(--pane-ease); --ckg-font: var(--pane-font);
  --ckg-t1: var(--pane-t1); --ckg-t2: var(--pane-t2); --ckg-t3: var(--pane-t3); --ckg-t4: var(--pane-t4);
  --ckg-line: color-mix(in oklab, var(--pane-ink) 12%, transparent); --ckg-fill: color-mix(in oklab, var(--pane-ink) 6%, transparent);
  --ckg-radius: 22px; --ckg-inner: 12px;
}
html[data-style="glass"] .ckg-root { padding: 22px 24px; border-radius: var(--ckg-radius); background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .ckg-root { -webkit-backdrop-filter: blur(22px) saturate(2); backdrop-filter: blur(22px) saturate(2) }
  html[data-style="glass"].dark .ckg-root { -webkit-backdrop-filter: blur(22px) saturate(1.8); backdrop-filter: blur(22px) saturate(1.8) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .ckg-root { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.ckg *, .ckg *::before, .ckg *::after { box-sizing: border-box }
:where(.ckg) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; text-align: inherit; -webkit-tap-highlight-color: transparent }
:where(.ckg) :is(p, h3, dl, dd, ul, li, pre, figure) { margin: 0; padding: 0 }
.ckg-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }


.ckg { --ckg-bad: #d92d20 }
:is(.dark, [data-theme="dark"]) .ckg { --ckg-bad: #ff6b60 }
html[data-style="mono"] .ckg { --ckg-bad: #000 }
html[data-style="mono"].dark .ckg { --ckg-bad: #fff }

.ckg-root { position: relative; container-type: inline-size; width: 100%; min-width: 0; display: flex; flex-direction: column; gap: 22px }

/* Summary: a sentence, the bar, and a legend that also carries the counts */
.ckg-sum { display: flex; flex-direction: column; gap: 12px }
.ckg-head { font-size: 22px; line-height: 28px; font-weight: 500; letter-spacing: -.02em; color: var(--ckg-t1); font-variant-numeric: tabular-nums; text-wrap: balance }
.ckg-bar { display: flex; gap: 2px; height: 8px; border-radius: 999px; overflow: hidden }
.ckg-seg { min-width: 4px; height: 100%; animation: ckg-grow .7s var(--ckg-ease) backwards; transform-origin: left }
.ckg-seg[data-s="passed"] { background: var(--ckg-t1) }
.ckg-seg[data-s="automated"] { background: repeating-linear-gradient(135deg, var(--ckg-t2) 0 2px, transparent 2px 4px); box-shadow: inset 0 0 0 1px var(--ckg-t3) }
.ckg-seg[data-s="untested"] { box-shadow: inset 0 0 0 1px var(--ckg-t4) }
.ckg-seg[data-s="failed"] { background: var(--ckg-bad) }
.ckg-seg:first-child { border-radius: 999px 0 0 999px }
.ckg-seg:last-child { border-radius: 0 999px 999px 0 }
.ckg-seg:only-child { border-radius: 999px }
.ckg-legend { list-style: none; display: flex; flex-wrap: wrap; gap: 6px 20px; margin: 0; padding: 0; font-size: 12.5px; line-height: 18px; color: var(--ckg-t2) }
.ckg-legend li { display: inline-flex; align-items: center; gap: 7px }
.ckg-legend b { font-weight: 500; color: var(--ckg-t1); font-variant-numeric: tabular-nums }
.ckg-legend .ckg-glyph { width: 12px; height: 12px; border-radius: 3px }

/* The square and its four shapes */
.ckg-glyph { position: relative; display: block; flex: none }
.ckg-glyph[data-s="passed"] { background: var(--ckg-t1) }
.ckg-glyph[data-s="automated"] { background: linear-gradient(135deg, transparent 50%, var(--ckg-t2) 50%); box-shadow: inset 0 0 0 1.5px var(--ckg-t2) }
.ckg-glyph[data-s="untested"] { box-shadow: inset 0 0 0 1.5px var(--ckg-t4) }
.ckg-glyph[data-s="failed"] { box-shadow: inset 0 0 0 1.5px var(--ckg-bad) }
.ckg-glyph[data-s="failed"]::before, .ckg-glyph[data-s="failed"]::after { content: ""; position: absolute; left: 50%; top: 50%; width: 62%; height: 1.5px;
  border-radius: 1px; background: var(--ckg-bad); transform: translate(-50%, -50%) rotate(45deg) }
.ckg-glyph[data-s="failed"]::after { transform: translate(-50%, -50%) rotate(-45deg) }

/* Rows */
.ckg-rows { display: flex; flex-direction: column }
.ckg-row { display: grid; grid-template-columns: minmax(0, 224px) minmax(0, 1fr); gap: 20px; align-items: start; padding: 12px 0; border-top: 1px solid var(--ckg-line) }
.ckg-row:last-child { border-bottom: 1px solid var(--ckg-line) }
.ckg-lbl { display: flex; flex-direction: column; padding-top: 3px; min-width: 0 }
.ckg-lbl b { font-size: 13.5px; line-height: 20px; font-weight: 500; color: var(--ckg-t1) }
.ckg-lbl span { font: 400 12px/16px var(--ckg-mono); color: var(--ckg-t3); overflow-wrap: anywhere }
.ckg-lbl small { font-size: 12px; line-height: 16px; color: var(--ckg-t3); font-variant-numeric: tabular-nums; margin-top: 2px }
.ckg-sqs { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0 }
.ckg-sq { position: relative; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px;
  animation: ckg-in .45s var(--ckg-ease) backwards; animation-delay: calc(var(--i) * 14ms) }
.ckg-sq .ckg-glyph { width: 24px; height: 24px; border-radius: 6px; transition: transform .16s var(--ckg-ease) }
@media (hover: hover) { .ckg-sq:hover .ckg-glyph { transform: scale(1.1) } }
.ckg-sq:active .ckg-glyph { transform: scale(.92) }
.ckg-sq:focus { outline: none }
.ckg-sq:focus-visible { outline: 2px solid var(--ckg-accent); outline-offset: 0 }
.ckg-sq[aria-expanded="true"] .ckg-glyph { transform: scale(1.1) }

/* One-line tip above the square */
.ckg-tip { position: absolute; left: 0; top: 0; z-index: 3; max-width: min(340px, 100%); padding: 5px 9px; border-radius: 7px; pointer-events: none;
  background: var(--ckg-surface); box-shadow: var(--ckg-pop); font-size: 12.5px; line-height: 17px; color: var(--ckg-t1);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transform: translate(var(--x), var(--y)); animation: ckg-tip .16s var(--ckg-ease) backwards }
.ckg-tip span { color: var(--ckg-t3) }
html[data-style="glass"] .ckg-tip { background: var(--pane-solid); box-shadow: var(--pane-pop) }

@container (max-width: 560px) {
  .ckg-row { grid-template-columns: minmax(0, 1fr); gap: 8px }
  .ckg-lbl { flex-direction: row; flex-wrap: wrap; align-items: baseline; column-gap: 8px }
  .ckg-head { font-size: 19px; line-height: 25px }
}

/* ---- Detail dialog: centred, ~480px, scrolls inside, one soft shadow ---- */
.ckg-layer { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 16px; background: var(--ckg-scrim);
  animation: ckg-fade .22s var(--ckg-ease) backwards }
.ckg-card { position: relative; width: min(480px, 100%); max-height: min(82vh, 760px); overflow: auto; overscroll-behavior: contain;
  border-radius: calc(var(--ckg-radius) + 2px); background: var(--ckg-surface); box-shadow: var(--ckg-pop); padding: 20px 22px 22px; outline: none;
  animation: ckg-pop .34s var(--ckg-ease) backwards }
.ckg-card[inert] { visibility: hidden }
html[data-style="glass"] .ckg-card { background-color: var(--pane-tint-float); background-image: var(--pane-sheen); box-shadow: var(--pane-pop) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .ckg-card { -webkit-backdrop-filter: blur(20px) saturate(1.7); backdrop-filter: blur(20px) saturate(1.7) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .ckg-card { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--pane-solid); background-image: none }
}

.ckg-dhead { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: start; margin-bottom: 14px }
.ckg-dmeta { display: block; font: 400 12px/16px var(--ckg-mono); color: var(--ckg-t3); overflow-wrap: anywhere; margin-bottom: 4px }
.ckg-dtitle { font-size: 17px; line-height: 24px; font-weight: 500; color: var(--ckg-t1); text-wrap: balance }
.ckg-x { display: grid; place-items: center; width: 28px; height: 28px; margin: -2px -6px 0 0; border-radius: 8px; color: var(--ckg-t3);
  transition: background-color .16s var(--ckg-ease), color .16s var(--ckg-ease) }
.ckg-x svg { width: 16px; height: 16px }
@media (hover: hover) { .ckg-x:hover { background: var(--ckg-fill); color: var(--ckg-t1) } }
.ckg-x:focus { outline: none }
.ckg-x:focus-visible { outline: 2px solid var(--ckg-accent); outline-offset: 1px }
.ckg-dl { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px }
.ckg-dl > div { min-width: 0 }
.ckg-dl dt { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--ckg-t3) }
.ckg-dl dd { margin: 3px 0 0; font-size: 13.5px; line-height: 21px; color: var(--ckg-t1); overflow-wrap: anywhere; text-wrap: pretty }
.ckg-code { margin-top: 5px !important; padding: 10px 12px !important; border-radius: var(--ckg-inner); background: var(--ckg-fill);
  font: 12px/18px var(--ckg-mono); color: var(--ckg-t1); white-space: pre; overflow-x: auto }
.ckg-files { list-style: none; display: grid; gap: 2px; margin-top: 3px !important; font: 12.5px/18px var(--ckg-mono); color: var(--ckg-t2) }
.ckg-files li { overflow-wrap: anywhere }
.ckg-shots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 6px !important }
.ckg-shot { display: flex; flex-direction: column; gap: 5px; min-width: 0; cursor: zoom-in !important }
.ckg-shot img { display: block; width: 100%; height: auto; border-radius: var(--ckg-inner); box-shadow: 0 0 0 .5px var(--ckg-line), 0 1px 2px rgb(0 0 0 / .06); background: var(--ckg-fill) }
.ckg-shot span { font-size: 12px; line-height: 16px; color: var(--ckg-t3) }
.ckg-shot:focus { outline: none }
.ckg-shot:focus-visible img { outline: 2px solid var(--ckg-accent); outline-offset: 2px }
.ckg-learn { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--ckg-line) }
.ckg-learn > p { margin-bottom: 10px; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--ckg-t2) }

/* Full-screen image viewer */
.ckg-lb { position: fixed; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  padding: 24px 16px; background: rgb(10 10 12 / .93); cursor: zoom-out; outline: none; animation: ckg-fade .2s var(--ckg-ease) backwards }
.ckg-lb img { max-width: min(1500px, 100%); max-height: 82vh; object-fit: contain; border-radius: 10px; animation: ckg-pop .3s var(--ckg-ease) backwards }
.ckg-lb p { max-width: 70ch; margin: 0; color: rgb(255 255 255 / .86); font-size: 13.5px; line-height: 20px; text-align: center }

@keyframes ckg-in { from { opacity: 0; filter: blur(3px); transform: translateY(4px) } }
@keyframes ckg-fade { from { opacity: 0 } }
@keyframes ckg-pop { from { opacity: 0; transform: translateY(6px) scale(.98) } }
@keyframes ckg-grow { from { transform: scaleX(0) } }
@keyframes ckg-tip { from { opacity: 0; transform: translate(var(--x), calc(var(--y) + 3px)) } }
/* Reduced motion: no entrances, pops or slides; every state change (open, close, hover, selection) lands at once */
@media (prefers-reduced-motion: reduce) {
  .ckg, .ckg *, .ckg *::before, .ckg *::after { animation: none !important; transition: none !important }
}
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .ckg { --ckg-ink: #000; --ckg-surface: #fff; --ckg-accent: #111; --ckg-shadow: 0 0 0 1px rgb(0 0 0 / .14); --ckg-ease: cubic-bezier(.2, .9, .1, 1); --ckg-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .ckg { --ckg-ink: #fff; --ckg-surface: #0a0a0a; --ckg-accent: #f2f2f2; --ckg-shadow: 0 0 0 1px rgb(255 255 255 / .16); --ckg-ease: cubic-bezier(.2, .9, .1, 1); --ckg-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .ckg { --ckg-ink: var(--pane-ink); --ckg-surface: var(--pane-solid); --ckg-accent: var(--pane-accent); --ckg-shadow: var(--pane-shadow); --ckg-ease: var(--pane-ease); --ckg-font: var(--pane-font) }
html[data-style="glass"] .ckg { --ckg-t1: var(--pane-t1); --ckg-t2: var(--pane-t2); --ckg-t3: var(--pane-t3); --ckg-t4: var(--pane-t4) }
/* /pane:looks */
`


/* -------------------------------------------------------------------------- */
/*                     Detail dialog (each piece's own copy)                  */
/* -------------------------------------------------------------------------- */

type DetailRow = { label: string; text?: string; code?: string; list?: string[] }
type Detail = { meta?: string; title: string; rows: DetailRow[]; images?: CheckImage[]; learn?: DetailRow[]; learnLabel?: string }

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
  const [shot, setShot] = React.useState<CheckImage | null>(null)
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
    <dl className="ckg-dl">
      {list.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          {r.text && <dd>{r.text}</dd>}
          {r.list && (
            <dd>
              <ul className="ckg-files">
                {r.list.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </dd>
          )}
          {r.code && (
            <dd>
              <pre className="ckg-code" tabIndex={0} aria-label={`${r.label}, code`}>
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
      className="ckg ckg-layer"
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div ref={cardRef} className="ckg-card" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} inert={!!shot || undefined}>
        <div className="ckg-dhead">
          <div>
            {detail.meta && <span className="ckg-dmeta">{detail.meta}</span>}
            <h3 className="ckg-dtitle" id={titleId}>
              {detail.title}
            </h3>
          </div>
          <button type="button" className="ckg-x" aria-label="Close" onClick={onClose}>
            <X aria-hidden strokeWidth={1.75} />
          </button>
        </div>
        {rows(detail.rows)}
        {!!detail.images?.length && (
          <div className="ckg-shots">
            {detail.images.map((img) => (
              <button
                key={img.src + img.alt}
                type="button"
                className="ckg-shot"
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
          <div className="ckg-learn">
            <p>{detail.learnLabel ?? "Learn"}</p>
            {rows(detail.learn)}
          </div>
        )}
      </div>
      {shot && (
        <div ref={lbRef} className="ckg-lb" role="dialog" aria-modal="true" aria-label={shot.caption ?? shot.alt} tabIndex={-1} onClick={closeShot}>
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

const ORDER: CheckState[] = ["passed", "automated", "untested", "failed"]
const STATE_LABELS: Record<CheckState, string> = {
  passed: "Passed end to end",
  automated: "Passed in automated tests only",
  untested: "Not tested",
  failed: "Failed",
}

type Tip = { text: string; state: string; x: number; y: number }

/**
 * Check Grid – one square per check, grouped in labelled rows, for a test or verification report.
 *
 * A sentence in large type says the result ("44 of 48 checks passed"), a summary bar splits the total by state
 * with a count per state, and a legend names each state by its shape. Every square is one check: passed is a
 * solid square, passed in automated tests only is half filled, not tested is hollow, failed is a hollow square
 * with an X in the destructive colour, so state never rests on colour alone. Hovering or focusing a square shows
 * a one-line tip; clicking it (or Enter / Space) opens a small centred dialog with what was checked, how, the
 * observed value, evidence and screenshots. The squares are one Tab stop: arrows move between them.
 *
 * ```tsx
 * <CheckGrid groups={[{ label: "Webhook retries", note: "api/webhooks", checks: [
 *   { id: "dup", title: "A resent event books one charge", state: "passed",
 *     how: "Replayed evt_7Q2 five times with the provider CLI", observed: "1 payment row, 4 × 200 duplicate" },
 * ] }]} />
 * ```
 *
 * Heading: draws no title of its own. Its top line is the result sentence (`summary`, hidden with `hideSummary`),
 * and `label` only names the grid for screen readers, so put a section heading above it on the page.
 * `<CheckGrid />` with no props shows a filled-in example.
 */
export function CheckGrid({ groups = DEFAULT_CHECK_GRID, summary, stateLabels, hideSummary, label = "Checks", onOpen, className }: CheckGridProps) {
  const S = { ...STATE_LABELS, ...stateLabels }
  const flat = React.useMemo(() => groups.flatMap((g, gi) => g.checks.map((c, ci) => ({ c, g, gi, ci }))), [groups])
  const counts = ORDER.map((s) => [s, flat.filter((f) => f.c.state === s).length] as const)
  const passed = counts[0][1] + counts[1][1]
  const head = summary ?? `${passed} of ${flat.length} checks passed`

  const [active, setActive] = React.useState(0)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [tip, setTip] = React.useState<Tip | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const btns = React.useRef<(HTMLButtonElement | null)[]>([])

  const showTip = (i: number) => {
    const el = btns.current[i]
    const root = rootRef.current
    if (!el || !root) return
    const r = el.getBoundingClientRect()
    const o = root.getBoundingClientRect()
    const c = flat[i].c
    // place it above the square, kept inside the grid's width
    const width = Math.min(340, o.width)
    const x = Math.max(0, Math.min(r.left - o.left - 6, o.width - width))
    setTip({ text: c.title, state: S[c.state], x, y: r.top - o.top - 32 })
  }

  const go = (i: number) => {
    const n = Math.max(0, Math.min(flat.length - 1, i))
    setActive(n)
    btns.current[n]?.focus()
    showTip(n)
  }

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const { gi, ci } = flat[i]
    const start = (g: number) => flat.findIndex((f) => f.gi === g)
    let next: number | null = null
    if (e.key === "ArrowRight") next = i + 1
    else if (e.key === "ArrowLeft") next = i - 1
    else if (e.key === "Home") next = e.ctrlKey ? 0 : start(gi)
    else if (e.key === "End") next = e.ctrlKey ? flat.length - 1 : start(gi) + groups[gi].checks.length - 1
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const g = gi + (e.key === "ArrowDown" ? 1 : -1)
      if (g >= 0 && g < groups.length) next = start(g) + Math.min(ci, groups[g].checks.length - 1)
      else next = i
    } else if (e.key === "Escape" && tip) {
      setTip(null)
      e.preventDefault()
      return
    }
    if (next === null) return
    e.preventDefault()
    go(next)
  }

  const open = flat.find((f) => f.c.id === openId)
  const detail: Detail | null = open
    ? {
        meta: `${open.g.label} · ${S[open.c.state]}`,
        title: open.c.title,
        rows: [
          ...(open.c.what ? [{ label: "What was checked", text: open.c.what }] : []),
          ...(open.c.how ? [{ label: "How", text: open.c.how }] : []),
          ...(open.c.observed ? [{ label: "Observed", text: open.c.observed }] : []),
          ...(open.c.evidence ? [{ label: "Evidence", code: open.c.evidence }] : []),
        ],
        images: open.c.images,
        learn: open.c.why ? [{ label: "Why this matters in general", text: open.c.why }] : undefined,
      }
    : null

  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.checks.length, 0))
  return (
    <div ref={rootRef} className={cn("ckg ckg-root", className)} onPointerLeave={() => setTip(null)}>
      <style href="check-grid" precedence="default">
        {CSS}
      </style>
      {!hideSummary && (
        <div className="ckg-sum">
          <p className="ckg-head">{head}</p>
          <div className="ckg-bar" role="img" aria-label={counts.map(([s, n]) => `${n} ${S[s].toLowerCase()}`).join(", ")}>
            {counts
              .filter(([, n]) => n > 0)
              .map(([s, n]) => (
                <span key={s} className="ckg-seg" data-s={s} style={{ flex: n }} />
              ))}
          </div>
          <ul className="ckg-legend" aria-label="Legend">
            {counts.map(([s, n]) => (
              <li key={s}>
                <i className="ckg-glyph" data-s={s} aria-hidden />
                <span>
                  {S[s]} <b>{n}</b>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="ckg-rows" role="group" aria-label={label}>
        {groups.map((g, gi) => {
          const ok = g.checks.filter((c) => c.state === "passed" || c.state === "automated").length
          return (
            <div key={g.label + gi} className="ckg-row">
              <div className="ckg-lbl">
                <b>{g.label}</b>
                {g.note && <span>{g.note}</span>}
                <small>
                  {ok} of {g.checks.length}
                </small>
              </div>
              <div className="ckg-sqs" role="group" aria-label={g.label}>
                {g.checks.map((c, ci) => {
                  const i = starts[gi] + ci
                  return (
                    <button
                      key={c.id}
                      ref={(el) => {
                        btns.current[i] = el
                      }}
                      type="button"
                      className="ckg-sq"
                      style={{ "--i": i } as React.CSSProperties}
                      tabIndex={i === active ? 0 : -1}
                      aria-label={`${c.title}: ${S[c.state]}`}
                      aria-haspopup="dialog"
                      aria-expanded={openId === c.id}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      onFocus={(e) => {
                        setActive(i)
                        if (e.currentTarget.matches(":focus-visible")) showTip(i)
                      }}
                      onBlur={() => setTip(null)}
                      onPointerEnter={() => showTip(i)}
                      onClick={() => {
                        setActive(i)
                        setTip(null)
                        setOpenId(c.id)
                        onOpen?.(c.id)
                      }}
                    >
                      <i className="ckg-glyph" data-s={c.state} aria-hidden />
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      {tip && (
        <div className="ckg-tip" aria-hidden style={{ "--x": `${tip.x}px`, "--y": `${tip.y}px` } as React.CSSProperties} key={`${tip.x},${tip.y}`}>
          {tip.text} <span>· {tip.state}</span>
        </div>
      )}
      <DetailDialog detail={detail} onClose={() => setOpenId(null)} />
    </div>
  )
}

export default CheckGrid
