"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type Tip = {
  id: string
  title: string
  /** Short explanation. Can contain `<Kbd>` or other inline nodes. */
  description: React.ReactNode
  /** Label of the action button, e.g. "Try it". */
  action: string
  /** Text shown once the tip is taken, e.g. "Invite sent". Defaults to "Done". */
  doneLabel?: string
  /** Makes the action button solid (use for one tip at most). */
  primary?: boolean
  /** Spans the full row with a larger title (use for one tip at most). */
  featured?: boolean
  /** Called when the action is taken. */
  onAction?: (tip: Tip) => void
}

export type TipsPanelProps = {
  tips: Tip[]
  /** Heading at the top of the card. */
  title?: string
  /** Shows a Close button in a footer row. */
  onClose?: () => void
  closeLabel?: string
  /** Ids of tips that start as done. */
  defaultDone?: string[]
  /** Called with the ids of all done tips after every change. */
  onDoneChange?: (ids: string[]) => void
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.tp {
  --tp-ink: #000;
  --tp-surface: #fff;
  --tp-accent: #0060e2;
  --tp-t1: color-mix(in oklab, var(--tp-ink) 88%, transparent);
  --tp-t2: color-mix(in oklab, var(--tp-ink) 61%, transparent);
  --tp-t3: color-mix(in oklab, var(--tp-ink) 45%, transparent);
  --tp-t4: color-mix(in oklab, var(--tp-ink) 27%, transparent);
  --tp-fill: color-mix(in oklab, var(--tp-ink) 6%, transparent);
  --tp-line: color-mix(in oklab, var(--tp-ink) 6%, transparent);
  --tp-wash: color-mix(in oklab, var(--tp-ink) 1.5%, transparent);
  --tp-on-solid: #fcfcfc;
  --tp-solid-hover: color-mix(in oklab, var(--tp-ink) 80%, transparent);
  --tp-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 1px -1px rgb(0 0 0 / .1), 0 1px 2px 0 rgb(0 0 0 / .05);
  --tp-shadow-hover: 0 0 0 .5px rgb(0 0 0 / .1), 0 1px 1px -1px rgb(0 0 0 / .12), 0 1px 3px 0 rgb(0 0 0 / .07);
  --tp-ease: cubic-bezier(.22, 1, .36, 1);
  --tp-max-height: 420px;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 760px;
  border-radius: 10px;
  background: var(--tp-surface);
  box-shadow: var(--tp-shadow);
  color: var(--tp-t1);
  font-family: var(--tp-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif));
  font-size: 13px;
  line-height: 20px;
  -webkit-font-smoothing: antialiased;
  text-align: left;
}
:is(.dark, [data-theme="dark"]) .tp {
  --tp-ink: #fff;
  --tp-surface: #1c1c1e;
  --tp-accent: #4d8dff;
  --tp-t1: color-mix(in oklab, var(--tp-ink) 90%, transparent);
  --tp-t2: color-mix(in oklab, var(--tp-ink) 62%, transparent);
  --tp-t3: color-mix(in oklab, var(--tp-ink) 46%, transparent);
  --tp-t4: color-mix(in oklab, var(--tp-ink) 28%, transparent);
  --tp-fill: color-mix(in oklab, var(--tp-ink) 8%, transparent);
  --tp-line: color-mix(in oklab, var(--tp-ink) 8%, transparent);
  --tp-wash: color-mix(in oklab, var(--tp-ink) 3%, transparent);
  --tp-on-solid: #1c1c1e;
  --tp-solid-hover: color-mix(in oklab, var(--tp-ink) 80%, transparent);
  --tp-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px 0 rgb(0 0 0 / .4);
  --tp-shadow-hover: 0 0 0 .5px rgb(255 255 255 / .16), 0 1px 2px 0 rgb(0 0 0 / .4);
}
.tp *, .tp *::before, .tp *::after { box-sizing: border-box }
:where(.tp button) { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer }
.tp :focus-visible { outline: 2px solid color-mix(in oklab, var(--tp-accent) 60%, transparent); outline-offset: 1px }

/* Header */
.tp-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px;
  border-bottom: .5px solid var(--tp-line);
}
.tp-title { margin: 0; font-size: 15px; font-weight: 500; line-height: 24px; color: var(--tp-ink) }
.tp-count { font-size: 12px; line-height: 16px; color: var(--tp-t3); font-variant-numeric: tabular-nums }

/* Body: its own width decides the column count (container query), its height caps then scrolls */
.tp-body { container-type: inline-size; max-height: var(--tp-max-height); overflow-y: auto; scrollbar-width: thin }
.tp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 8px; margin: 0; padding: 12px; list-style: none }

/* Tip */
.tp-tip {
  display: flex; flex-direction: column; align-items: flex-start; padding: 12px; border-radius: 8px;
  box-shadow: inset 0 0 0 .5px var(--tp-line); transition: background-color .26s;
  animation: tp-in .48s var(--tp-ease) backwards;
}
.tp-tip[data-done] { background: var(--tp-wash) }
.tp-tip[data-featured] { grid-column: 1 / -1; padding: 20px }
.tp-tip[data-featured] .tp-tip-title { font-size: 20px; line-height: 28px; font-weight: 500; letter-spacing: -.01em }
.tp-tip[data-featured] .tp-tip-text { margin-bottom: 16px; font-size: 14px; line-height: 22px; max-width: 46ch }
.tp-tip-title { margin: 0; font-weight: 500; color: var(--tp-ink) }
.tp-tip-text { margin: 2px 0 12px; color: var(--tp-t2) }
.tp-tip > :last-child { margin-top: auto }
.tp-kbd {
  display: inline-grid; place-items: center; height: 18px; padding: 0 5px; border-radius: 5px; background: var(--tp-surface);
  box-shadow: var(--tp-shadow); font: inherit; font-size: 11px; font-weight: 500; line-height: 11px; color: var(--tp-t1);
  vertical-align: 1px;
}

/* Buttons */
.tp-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 28px; padding: 0 10px;
  border-radius: 6px; background: var(--tp-surface); box-shadow: var(--tp-shadow);
  font-size: 13px; font-weight: 500; line-height: 20px; color: var(--tp-ink); white-space: nowrap;
  transition: box-shadow .14s, background-color .14s, transform .16s var(--tp-ease);
}
.tp-btn:hover { box-shadow: var(--tp-shadow-hover) }
.tp-btn:active { transform: scale(.98) }
.tp-btn[data-primary] { background: var(--tp-t1); color: var(--tp-on-solid); box-shadow: none }
.tp-btn[data-primary]:hover { background: var(--tp-solid-hover) }

/* Done state */
.tp-done {
  display: inline-flex; align-items: center; gap: 6px; height: 28px; font-weight: 500; color: var(--tp-t2);
  animation: tp-pop .36s var(--tp-ease) backwards;
}
.tp-done svg { width: 16px; height: 16px; flex: none }

.tp-foot { display: flex; justify-content: flex-end; padding: 12px 16px; border-top: .5px solid var(--tp-line) }

@keyframes tp-in { from { opacity: 0; transform: translateY(4px) } }
@keyframes tp-pop { from { opacity: 0; transform: scale(.94) } }

@media (pointer: coarse) { .tp-btn, .tp-done { height: 34px } }
@media (prefers-reduced-motion: reduce) {
  .tp *, .tp *::before, .tp *::after { animation: none !important; transition: none !important }
}
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .tp { --tp-ink: #000; --tp-surface: #fff; --tp-accent: #111; --tp-shadow: 0 0 0 1px rgb(0 0 0 / .14); --tp-ease: cubic-bezier(.2, .9, .1, 1); --tp-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .tp { --tp-ink: #fff; --tp-surface: #0a0a0a; --tp-accent: #f2f2f2; --tp-shadow: 0 0 0 1px rgb(255 255 255 / .16); --tp-ease: cubic-bezier(.2, .9, .1, 1); --tp-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .tp { --tp-ink: var(--pane-ink); --tp-surface: var(--pane-solid); --tp-accent: var(--pane-accent); --tp-shadow: var(--pane-shadow); --tp-ease: var(--pane-ease); --tp-font: var(--pane-font) }
html[data-style="glass"] .tp { --tp-t1: var(--pane-t1); --tp-t2: var(--pane-t2); --tp-t3: var(--pane-t3); --tp-t4: var(--pane-t4) }
html[data-style="glass"] .tp { background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .tp { -webkit-backdrop-filter: blur(16px) saturate(1.8); backdrop-filter: blur(16px) saturate(1.8) }
  html[data-style="glass"].dark .tp { -webkit-backdrop-filter: blur(16px) saturate(1.7); backdrop-filter: blur(16px) saturate(1.7) }
}
html[data-style="glass"][data-refract] .tp { -webkit-backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06); backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06) }
html[data-style="glass"].dark[data-refract] .tp { -webkit-backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8); backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8) }
html[data-style="glass"] .tp .tp { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-color: var(--pane-tint-nested) }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  html[data-style="glass"] .tp { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-image: none !important }
}
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                   Pieces                                   */
/* -------------------------------------------------------------------------- */

/** A keyboard key, for use inside a tip's description. */
export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="tp-kbd">{children}</kbd>
}

const DoneIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden>
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.2" />
    <path d="m5.6 8.1 1.7 1.7 3.2-3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/* -------------------------------------------------------------------------- */
/*                                  TipsPanel                                 */
/* -------------------------------------------------------------------------- */

export function TipsPanel({
  tips,
  title = "Tips",
  onClose,
  closeLabel = "Close",
  defaultDone = [],
  onDoneChange,
  className,
}: TipsPanelProps) {
  const [done, setDone] = React.useState<string[]>(defaultDone)
  const doneCount = tips.filter((t) => done.includes(t.id)).length

  const take = (tip: Tip) => {
    if (done.includes(tip.id)) return
    const next = [...done, tip.id]
    setDone(next)
    tip.onAction?.(tip)
    onDoneChange?.(next)
  }

  return (
    <section className={cn("tp", className)} aria-label={title}>
      <style href="tips-panel" precedence="default">
        {CSS}
      </style>

      <header className="tp-head">
        <h3 className="tp-title">{title}</h3>
        <span className="tp-count" aria-live="polite">
          {doneCount}/{tips.length} done
        </span>
      </header>

      <div className="tp-body">
        <ul className="tp-grid">
          {tips.map((tip, i) => {
            const isDone = done.includes(tip.id)
            return (
              <li
                key={tip.id}
                className="tp-tip"
                data-done={isDone || undefined}
                data-featured={tip.featured || undefined}
                style={{ animationDelay: `${80 + i * 50}ms` }}
              >
                <p className="tp-tip-title">{tip.title}</p>
                <p className="tp-tip-text">{tip.description}</p>
                {isDone ? (
                  <span className="tp-done" role="status">
                    <DoneIcon />
                    {tip.doneLabel ?? "Done"}
                  </span>
                ) : (
                  <button type="button" className="tp-btn" data-primary={tip.primary || undefined} onClick={() => take(tip)}>
                    {tip.action}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      {onClose && (
        <footer className="tp-foot">
          <button type="button" className="tp-btn" onClick={onClose}>
            {closeLabel}
          </button>
        </footer>
      )}
    </section>
  )
}
