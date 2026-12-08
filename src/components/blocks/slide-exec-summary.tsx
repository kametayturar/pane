"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

/** A sentence with an optional phrase inside it set in the accent. */
export type SlideMarkedText = string | { text: string; accent?: string }

/** Props every Pane slide accepts, so a deck can hand the same chrome to all of them. */
export type SlideChromeProps = {
  /** Active section, by its label or its letter ("B"). */
  section?: string
  /** Section labels for the pill tracker, e.g. ["A Starting point", "B Growth levers"]. */
  sections?: string[]
  /** One-sentence takeaway; `accent` names a phrase inside `text` to set in the accent. */
  takeaway?: SlideMarkedText
  /** A phrase inside `takeaway` to set in the accent (same as `{ text, accent }`; wins if both are given). */
  takeawayKey?: string
  /** Source line for the footer. */
  source?: string
  /** Page number for the footer. */
  page?: number | string
}

export type SlideExecSummaryNumber = {
  /** The figure as written, e.g. "$2.0B" or "~11%". */
  value: string
  /** What it is, e.g. "Target, FY31". */
  label: string
  /** Marks the figure as illustrative. */
  assumption?: boolean
}

export type SlideExecSummaryLine = {
  /** One short line, the message of a later page. */
  text: string
  /** The page it points to. */
  page?: number | string
}

export type SlideExecSummaryProps = SlideChromeProps & {
  /** The action title: the whole message as one sentence, two lines at most. */
  title?: string
  /** A phrase inside the title to set in the accent. Use sparingly; the banner already carries the key phrase. */
  titleKey?: string
  /** The governing thought, with its key phrase in the accent. */
  banner?: SlideMarkedText
  /** Situation, Complication, Question: up to three cards. */
  cards?: { label: string; text: string }[]
  /** Up to three big numerals. */
  numbers?: SlideExecSummaryNumber[]
  /** Small label above the key lines. */
  linesLabel?: string
  /** Up to five key lines pointing to later pages. */
  lines?: SlideExecSummaryLine[]
  /** Let the numerals rise once when the slide is first seen. Default true. */
  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_EXEC_SUMMARY = {
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Northwind can reach $2.0B by FY31, about 11% a year, by refitting its stores and adding a compact format.",
  banner: {
    text: "Refit before expanding: the stores Northwind already has pay for the new format.",
    accent: "Refit before expanding",
  },
  cards: [
    { label: "Situation", text: "Northwind sells about $1.2B a year of home goods through 140 big-box stores and online; growth has slowed to 6%." },
    { label: "Complication", text: "The stores are ageing, a third of online orders go through marketplaces, and hotels and offices have no one to serve them." },
    { label: "Question", text: "Which moves add $0.8B in five years while holding operating margin at today's level?" },
  ],
  numbers: [
    { value: "$1.2B", label: "Revenue today, FY26", assumption: true },
    { value: "$2.0B", label: "Target, FY31", assumption: true },
    { value: "~11%", label: "Growth a year", assumption: true },
  ],
  linesLabel: "What the next pages show",
  lines: [
    { text: "Growth has halved in four years", page: 2 },
    { text: "Four levers add $0.8B", page: 3 },
    { text: "Six metros fit a compact store", page: 4 },
    { text: "Each channel gets one job", page: 5 },
    { text: "A 90-day pilot comes first", page: 6 },
  ],
  takeaway: {
    text: "Start with the store refits, test the compact format in two metros, and move new marketing spend into the app.",
    accent: "test the compact format in two metros",
  },
  source: "Source: Northwind plan model; team analysis. Invented example; figures marked assumption are illustrative.",
  page: 1,
} satisfies SlideExecSummaryProps

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.slex {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; container-type: inline-size; border-radius: 10px;
  background: var(--sl-paper); color: var(--sl-ink); text-align: left;
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
}
:is(.dark, [data-theme="dark"]) .slex {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .slex { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .slex { --sl-tint: #20242a }
html[data-style="glass"] .slex { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }
.slex *, .slex *::before, .slex *::after { box-sizing: border-box }
:where(.slex) h2, :where(.slex) h3, :where(.slex) p, :where(.slex) ol, :where(.slex) ul, :where(.slex) li { margin: 0; padding: 0; list-style: none }

.slex-canvas {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--slex-s, .25));
  display: flex; flex-direction: column; padding: 64px 96px 40px;
  font: 400 26px/1.4 var(--sl-font); letter-spacing: -.005em; -webkit-font-smoothing: antialiased;
}

/* Chrome: tracker, title */
.slex-tracker { display: flex; gap: 12px; height: 44px }
.slex-pill { display: inline-flex; align-items: center; height: 44px; padding: 0 22px; border-radius: 999px; font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.slex-pill[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.slex-title b { font-weight: inherit; color: var(--sl-accent) }
.slex-title { margin-top: 28px; max-width: 1640px; font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }

/* Governing thought */
.slex-banner { margin-top: 28px; border-radius: var(--sl-r); background: var(--sl-banner); color: var(--sl-on-banner); padding: 24px 40px; font-size: 32px; line-height: 1.3; font-weight: 600; letter-spacing: -.012em }
.slex-banner b { font-weight: 700; color: var(--sl-accent-on-ink) }

/* Build once: the numerals rise when the slide is first seen */
.slex[data-build="wait"] .slex-num { opacity: 0; transform: translateY(16px) }
.slex[data-build="play"] .slex-num { animation: slex-rise .7s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms + 150ms) }
@keyframes slex-rise { from { opacity: 0; transform: translateY(16px) } }
@media (prefers-reduced-motion: reduce) { .slex * { animation: none !important } }

/* Situation, Complication, Question */
.slex-cards { margin-top: 22px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px }
.slex-card { border-radius: var(--sl-r); padding: 24px 32px 26px; box-shadow: inset 0 0 0 1.5px var(--sl-g3) }
.slex-card:last-child { background: var(--sl-tint); box-shadow: none }
.slex-label { font-size: 22px; line-height: 1.3; font-weight: 700; color: var(--sl-warm); letter-spacing: 0 }
.slex-card p { margin-top: 10px; font-size: 26px; line-height: 1.38; color: var(--sl-g1); text-wrap: pretty }
.slex-card:last-child p { color: var(--sl-ink); font-weight: 500 }

/* Numerals and key lines */
.slex-low { flex: 1; min-height: 0; margin-top: 28px; display: grid; grid-template-columns: 7fr 5fr; gap: 64px; align-items: start }
.slex-nums { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px }
.slex-num { border-top: 2px solid var(--sl-ink); padding-top: 16px }
.slex-fig { display: block; font-size: 80px; line-height: 1; font-weight: 700; letter-spacing: -.04em; color: var(--sl-accent); font-variant-numeric: tabular-nums; white-space: nowrap }
.slex-num p { margin-top: 14px; font-size: 24px; line-height: 1.3; color: var(--sl-ink); font-weight: 500 }
.slex-assume { display: block; margin-top: 2px; font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }
.slex-lines { border-top: 2px solid var(--sl-ink); padding-top: 14px }
.slex-lines ol { margin-top: 6px }
.slex-lines li { display: flex; align-items: baseline; gap: 24px; padding: 6px 0; font-size: 23px; line-height: 1.3; color: var(--sl-ink); border-bottom: 1.5px solid var(--sl-g3) }
.slex-lines li:last-child { border-bottom: 0 }
.slex-lines li span { flex: 1; min-width: 0 }
.slex-lines li em { font-style: normal; font-size: 20px; color: var(--sl-g2); font-variant-numeric: tabular-nums; white-space: nowrap }

/* Takeaway and footer */
.slex-take { margin-top: 20px; border-radius: 14px; background: var(--sl-g3); padding: 18px 32px; font-size: 27px; line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.slex-take b { font-weight: 700; color: var(--sl-accent) }
.slex-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.slex-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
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

/** Hides the numerals before the first paint and lets them rise the first time the slide is seen. */
function useBuild(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el || !enabled || typeof IntersectionObserver === "undefined") return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || el.closest("[data-slide-still]")) return
    el.dataset.build = "wait"
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        el.dataset.build = "play"
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      delete el.dataset.build
    }
  }, [ref, enabled])
}

/** Sets the named phrase inside the sentence in bold (styled as the accent). */
function Marked({ value }: { value: SlideMarkedText }) {
  const { text, accent } = typeof value === "string" ? { text: value, accent: undefined } : value
  const at = accent ? text.indexOf(accent) : -1
  if (!accent || at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <b>{accent}</b>
      {text.slice(at + accent.length)}
    </>
  )
}

function isActive(label: string, section?: string) {
  if (!section) return false
  const s = section.trim().toLowerCase()
  const l = label.trim().toLowerCase()
  return l === s || l.split(/\s+/)[0] === s
}

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

/**
 * Slide Executive Summary – the one page a senior reader keeps.
 *
 * The governing thought sits in a dark banner with its key phrase in the accent. Under it, three cards set up the
 * story as Situation, Complication and Question; three big numerals give today, the target and the growth a year
 * (each marked "assumption" when it is illustrative); and a short list of key lines points to the pages that prove
 * them. Around it, the shared content chrome: the section tracker, an action title, the takeaway bar and a footer
 * with the source and the page number.
 *
 * ```tsx
 * <SlideExecSummary
 *   title="Northwind can reach $2.0B by FY31 by refitting its stores and adding a compact format."
 *   banner={{ text: "Refit before expanding.", accent: "Refit before expanding" }}
 *   numbers={[{ value: "$1.2B", label: "Revenue today, FY26", assumption: true }, { value: "$2.0B", label: "Target, FY31", assumption: true }]}
 *   source="Source: Northwind plan model" page={1}
 * />
 * ```
 *
 * Drawn on a fixed 1920×1080 canvas scaled to its container (ResizeObserver), so it is identical in a gallery
 * tile, a deck and a screenshot. Every word is plain data (`DEFAULT_SLIDE_EXEC_SUMMARY`).
 */
export function SlideExecSummary({
  section,
  sections = DEFAULT_SLIDE_EXEC_SUMMARY.sections,
  title = DEFAULT_SLIDE_EXEC_SUMMARY.title,
  banner = DEFAULT_SLIDE_EXEC_SUMMARY.banner,
  cards = DEFAULT_SLIDE_EXEC_SUMMARY.cards,
  numbers = DEFAULT_SLIDE_EXEC_SUMMARY.numbers,
  linesLabel = DEFAULT_SLIDE_EXEC_SUMMARY.linesLabel,
  lines = DEFAULT_SLIDE_EXEC_SUMMARY.lines,
  takeaway = DEFAULT_SLIDE_EXEC_SUMMARY.takeaway,
  takeawayKey,
  titleKey,
  source = DEFAULT_SLIDE_EXEC_SUMMARY.source,
  page = DEFAULT_SLIDE_EXEC_SUMMARY.page,
  animate = true,
  className,
}: SlideExecSummaryProps) {
  const ref = React.useRef<HTMLElement>(null)
  useFit(ref, "--slex-s")
  useBuild(ref, animate)

  return (
    <section ref={ref} className={cn("slex", className)} aria-roledescription="slide" aria-label={title}>
      <style href="slide-exec-summary" precedence="default">{CSS}</style>
      <div className="slex-canvas">
        {sections.length ? (
          <ol className="slex-tracker" aria-label="Sections">
            {sections.map((s) => (
              <li key={s} className="slex-pill" aria-current={isActive(s, section) ? "step" : undefined}>
                {s}
              </li>
            ))}
          </ol>
        ) : null}
        <h2 className="slex-title">
          <Marked value={{ text: title, accent: titleKey }} />
        </h2>

        {banner ? (
          <p className="slex-banner">
            <Marked value={banner} />
          </p>
        ) : null}

        {cards.length ? (
          <div className="slex-cards">
            {cards.slice(0, 3).map((c) => (
              <div key={c.label} className="slex-card">
                <h3 className="slex-label">{c.label}</h3>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        ) : null}

        <div className="slex-low">
          <ul className="slex-nums">
            {numbers.slice(0, 3).map((n, i) => (
              <li key={n.label} className="slex-num" style={{ ["--i" as string]: i }}>
                <span className="slex-fig">{n.value}</span>
                <p>
                  {n.label}
                  {n.assumption ? <span className="slex-assume">assumption</span> : null}
                </p>
              </li>
            ))}
          </ul>
          {lines.length ? (
            <div className="slex-lines">
              <h3 className="slex-label">{linesLabel}</h3>
              <ol>
                {lines.slice(0, 5).map((l) => (
                  <li key={l.text}>
                    <span>{l.text}</span>
                    {l.page != null ? <em>p. {l.page}</em> : null}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>

        {takeaway ? (
          <p className="slex-take">
            <Marked value={takeawayKey ? { text: typeof takeaway === "string" ? takeaway : takeaway.text, accent: takeawayKey } : takeaway} />
          </p>
        ) : null}
        <footer className="slex-foot">
          <span>{source}</span>
          <span>{page}</span>
        </footer>
      </div>
    </section>
  )
}

export default SlideExecSummary
