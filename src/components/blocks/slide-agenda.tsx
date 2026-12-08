"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

/** Props every Pane slide accepts, so a deck can hand the same chrome to all of them. */
export type SlideChromeProps = {
  /** Active section, by its label or its letter ("B"). */
  section?: string
  /** Section labels for the pill tracker. */
  sections?: string[]
  /** One-sentence takeaway; `accent` names a phrase inside `text` to set in the accent. */
  takeaway?: string | { text: string; accent?: string }
  /** Source line for the footer. */
  source?: string
  /** Page number for the footer. */
  page?: number | string
  /** A phrase inside a plain-string `takeaway` to set in the accent (same as `{ text, accent }`). */
  takeawayKey?: string
  /** A phrase inside the title to set in the accent. */
  titleKey?: string
  /** Build once when the slide first appears. Default true. */
  animate?: boolean
}

export type SlideAgendaItem = {
  /** Section title, e.g. "Growth levers". */
  title: string
  /** Up to two short bullets. */
  points?: string[]
  /** Letter in the circle. Default A, B, C, D by position. */
  letter?: string
}

export type SlideAgendaProps = SlideChromeProps & {
  /** The large word in the dark third. Default "Agenda". */
  heading?: string
  /** Same as `heading`, so the agenda takes the same `title` as every other slide. */
  title?: string
  /** Small line under the heading, e.g. the deck's name. */
  kicker?: string
  /** Up to four sections. */
  items?: SlideAgendaItem[]
  /** Label of the final row. Default "Q&A"; an empty string hides the row. */
  closing?: string
  /** Highlight one item (index from 0, its letter or its full label "B Growth levers") to use the page as a section
   *  divider. Defaults to `section`. */
  active?: number | string
  className?: string
}

export const DEFAULT_SLIDE_AGENDA = {
  heading: "Agenda",
  kicker: "Northwind Home · Five-year plan FY27–FY31",
  items: [
    { title: "Starting point", points: ["Growth has halved in four years", "140 big-box stores carry most sales"] },
    { title: "Growth levers", points: ["Store refits, a compact format, the app and trade", "Six metros ready for compact stores"] },
    { title: "Channels and guardrails", points: ["One job for each channel", "Limits on discounts and margin"] },
    { title: "Plan and decisions", points: ["A 90-day pilot of two compact stores", "Two decisions for the board"] },
  ],
  closing: "Q&A",
} satisfies SlideAgendaProps

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.slag {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; container-type: inline-size; border-radius: 10px;
  background: var(--sl-paper); color: var(--sl-ink); text-align: left;
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
}
.slag .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0 }
:is(.dark, [data-theme="dark"]) .slag {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff);
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .slag { --sl-accent: var(--sl-ink); --sl-warm: var(--sl-ink); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .slag { --sl-tint: #20242a }
html[data-style="glass"] .slag { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }
.slag *, .slag *::before, .slag *::after { box-sizing: border-box }
:where(.slag) h2, :where(.slag) h3, :where(.slag) p, :where(.slag) ol, :where(.slag) ul, :where(.slag) li { margin: 0; padding: 0; list-style: none }

.slag-canvas {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--slag-s, .25));
  font: 400 26px/1.4 var(--sl-font); letter-spacing: -.005em; -webkit-font-smoothing: antialiased;
}

/* The dark third */
.slag-side { position: absolute; left: 0; top: 0; width: 640px; height: 1080px; background: var(--sl-banner); color: var(--sl-on-banner); padding: 80px 96px }
.slag-heading { font-size: 104px; line-height: 1; font-weight: 700; letter-spacing: -.035em }
.slag-kicker { position: absolute; left: 96px; right: 72px; bottom: 80px; font-size: 24px; font-weight: 600; line-height: 1.35; color: var(--sl-warm-on-ink) }

/* The timeline */
.slag-list { position: absolute; left: 736px; right: 96px; top: 80px; bottom: 80px; display: flex; flex-direction: column; justify-content: center; gap: 24px }
.slag-list::before { content: ""; position: absolute; left: 31px; top: var(--slag-t, 120px); bottom: var(--slag-b, 40px); width: 2px; background: var(--sl-g3) }
.slag-row { position: relative; display: grid; grid-template-columns: 64px 1fr; gap: 0 40px; align-items: center }
.slag-dot {
  position: relative; z-index: 1; display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%;
  background: var(--sl-ink); color: var(--sl-paper); font-size: 28px; font-weight: 700; letter-spacing: 0;
}
.slag-card { border-radius: var(--sl-r); background: var(--sl-tint); padding: 26px 36px 28px }
.slag-title { font-size: 34px; line-height: 1.2; font-weight: 700; letter-spacing: -.015em; color: var(--sl-ink) }
.slag-points { margin-top: 10px; display: grid; gap: 4px }
.slag-points li { position: relative; padding-left: 26px; font-size: 26px; line-height: 1.38; color: var(--sl-g1) }
.slag-points li::before { content: ""; position: absolute; left: 2px; top: .62em; width: 8px; height: 8px; border-radius: 50%; background: var(--sl-warm) }
.slag-qa .slag-dot { width: 24px; height: 24px; margin-left: 20px; background: var(--sl-paper); box-shadow: inset 0 0 0 3px var(--sl-ink) }
.slag-qa .slag-title { padding-left: 36px }

/* Divider mode: one section strong, the rest step back */
.slag[data-active] .slag-row:not([data-on]) .slag-dot { background: var(--sl-paper); color: var(--sl-g2); box-shadow: inset 0 0 0 2px var(--sl-g3) }
.slag[data-active] .slag-row:not([data-on]) .slag-card { background: transparent; box-shadow: inset 0 0 0 1.5px var(--sl-g3) }
.slag[data-active] .slag-row:not([data-on]) :is(.slag-title, .slag-points li) { color: var(--sl-g2) }
.slag[data-active] .slag-row:not([data-on]) .slag-points li::before { background: var(--sl-g3) }
.slag[data-active] .slag-qa .slag-dot { box-shadow: inset 0 0 0 3px var(--sl-g3) }
.slag-row[data-on] .slag-dot { background: var(--sl-accent); color: #fff }
.slag-row[data-on] .slag-card { background: var(--sl-tint) }

.slag-page { position: absolute; right: 96px; bottom: 36px; font-size: 20px; color: var(--sl-g2); font-variant-numeric: tabular-nums }
`

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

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

const LETTERS = ["A", "B", "C", "D", "E", "F"]

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

/**
 * Slide Agenda – the contents page of a consulting deck, and its section dividers.
 *
 * The left third is the dark page colour with "Agenda" in large type; on the right a vertical timeline runs
 * through lettered circles A–D, each beside a soft card with the section's title and up to two bullets, and ends in
 * a final "Q&A" row. Set `active` to one item (its index or its letter) and the same page becomes the divider
 * before that section: the active circle and card stay strong, the others step back.
 *
 * ```tsx
 * <SlideAgenda
 *   items={[
 *     { title: "Starting point", points: ["Growth has halved in four years"] },
 *     { title: "Growth levers", points: ["Store refits, a compact format, the app and trade"] },
 *   ]}
 *   active="B"
 * />
 * ```
 *
 * Drawn on a fixed 1920×1080 canvas scaled to the container's width (ResizeObserver), like every Pane slide. Every
 * word is plain data (`DEFAULT_SLIDE_AGENDA`); the shared chrome props are accepted and `page` is shown quietly.
 */
export function SlideAgenda({
  title,
  heading = title ?? DEFAULT_SLIDE_AGENDA.heading,
  kicker = DEFAULT_SLIDE_AGENDA.kicker,
  items = DEFAULT_SLIDE_AGENDA.items,
  closing = DEFAULT_SLIDE_AGENDA.closing,
  section,
  active = section || undefined,
  page,
  className,
}: SlideAgendaProps) {
  const ref = React.useRef<HTMLElement>(null)
  const listRef = React.useRef<HTMLOListElement>(null)
  useFit(ref, "--slag-s")

  const rows = items.slice(0, 4).map((it, i) => ({ ...it, letter: it.letter ?? LETTERS[i] }))
  const activeIndex =
    active == null ? -1 : typeof active === "number" ? active : rows.findIndex((r) => r.letter.toLowerCase() === String(active).trim().toLowerCase().split(/\s+/)[0])

  // The connecting line runs from the first circle's centre to the last row's centre, measured on the canvas.
  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const rowsEl = list.querySelectorAll<HTMLElement>(".slag-row")
    if (rowsEl.length < 2) {
      list.style.setProperty("--slag-t", "50%")
      list.style.setProperty("--slag-b", "50%")
      return
    }
    const first = rowsEl[0], last = rowsEl[rowsEl.length - 1]
    list.style.setProperty("--slag-t", `${first.offsetTop + first.offsetHeight / 2}px`)
    list.style.setProperty("--slag-b", `${list.clientHeight - (last.offsetTop + last.offsetHeight / 2)}px`)
  }, [rows.length, closing, items])

  const label = activeIndex >= 0 && rows[activeIndex] ? `${heading}: ${rows[activeIndex].letter} ${rows[activeIndex].title}` : heading

  return (
    <section
      ref={ref}
      className={cn("slag", className)}
      aria-roledescription="slide"
      aria-label={label}
      data-active={activeIndex >= 0 ? "" : undefined}
    >
      <style href="slide-agenda" precedence="default">{CSS}</style>
      <div className="slag-canvas">
        <div className="slag-side">
          <h2 className="slag-heading">{heading}</h2>
          {kicker ? <p className="slag-kicker">{kicker}</p> : null}
        </div>
        <ol ref={listRef} className="slag-list">
          {rows.map((r, i) => (
            <li key={i} className="slag-row" data-on={i === activeIndex ? "" : undefined} aria-current={i === activeIndex ? "step" : undefined}>
              <span className="slag-dot" aria-hidden="true">{r.letter}</span>
              <div className="slag-card">
                <h3 className="slag-title">
                  <span className="sr-only">{r.letter}. </span>
                  {r.title}
                </h3>
                {r.points?.length ? (
                  <ul className="slag-points">
                    {r.points.slice(0, 2).map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
          {closing ? (
            <li className="slag-row slag-qa">
              <span className="slag-dot" aria-hidden="true" />
              <h3 className="slag-title">{closing}</h3>
            </li>
          ) : null}
        </ol>
        {page != null && page !== "" ? <p className="slag-page">{page}</p> : null}
      </div>
    </section>
  )
}

export default SlideAgenda
