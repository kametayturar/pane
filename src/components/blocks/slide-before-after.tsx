"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideBeforeAfterRow = {
  /** What is being compared, e.g. "Delivery of large items". */
  dimension: string
  /** The current state, one short line. */
  today: string
  /** The future state, one short line. */
  future: string
  /** The change between them, short: "−4 days", "2 → 1 systems", "+12 pts". */
  delta?: string
}

export type SlideBeforeAfterProps = {
  /* shared slide chrome */
  section?: string
  sections?: string[]
  title?: string
  titleKey?: string
  /** One sentence; as `{ text, accent }` the accent phrase is set in the accent (same as `takeawayKey`). */
  takeaway?: string | { text: string; accent?: string }
  takeawayKey?: string
  source?: string
  page?: number | string

  /** Short caption above the comparison. Empty hides it. */
  caption?: string
  /** Shows "assumption" next to the caption (the future column is a plan, not a result). */
  assumption?: boolean
  /** Column headers. */
  dimensionLabel?: string
  todayLabel?: string
  futureLabel?: string
  changeLabel?: string
  /** Four to six rows. */
  rows?: SlideBeforeAfterRow[]
  /** Index of the one row that carries the page; -1 for none. */
  highlightRow?: number

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_BEFORE_AFTER = {
  section: "D",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "By FY28 large items arrive in five days instead of nine, and stores and the app share one stock view",
  titleKey: "five days instead of nine",
  takeaway: "The delivery promise is the change customers will notice first, so it leads the FY28 launch plan.",
  takeawayKey: "it leads the FY28 launch plan",
  source: "Source: Northwind operations data FY26; plan model. FY28 values are targets. Invented example.",
  page: 9,
  caption: "How Northwind works today and after the first two years of the plan",
  assumption: true,
  dimensionLabel: "What changes",
  todayLabel: "Today",
  futureLabel: "In FY28",
  changeLabel: "Change",
  rows: [
    { dimension: "Delivery of large items", today: "9 days, slot booked by phone after payment", future: "5 days, slot chosen at checkout", delta: "−4 days" },
    { dimension: "Stock view", today: "Stores and online keep separate counts", future: "One live count across stores, DCs and the app", delta: "2 → 1 systems" },
    { dimension: "Store estate", today: "140 big-box stores, none refitted since FY14", future: "60 refitted big-box stores and 8 compact stores", delta: "+8 compact" },
    { dimension: "Sales in the app", today: "14% of sales, mostly browsing", future: "26% of sales, with saved rooms and reorders", delta: "+12 pts" },
    { dimension: "Trade buyers", today: "Served ad hoc by store staff", future: "A trade desk with its own account managers", delta: "0 → 1 desk" },
  ],
  highlightRow: 0,
} satisfies SlideBeforeAfterProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.sba-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .sba-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .sba-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .sba-fit { --sl-tint: #20242a }
html[data-style="glass"] .sba-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.sba {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--sba-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.sba *, .sba *::before, .sba *::after { box-sizing: border-box }
:where(.sba) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.sba-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.sba-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.sba-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.sba-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.sba-key { color: var(--sl-accent) }
.sba-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.sba-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.sba-take .sba-key { font-weight: 700 }
.sba-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.sba-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.sba-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }
@media (prefers-reduced-motion: reduce) { .sba *, .sba *::before, .sba *::after { animation: none !important } }

.sba-main { grid-column: span 12; display: flex; flex-direction: column; min-height: 0 }
.sba-cap { display: flex; align-items: baseline; gap: 14px; font-size: 24px; font-weight: 650; line-height: 1.25; margin-bottom: 14px }
.sba-grid { flex: 1; min-height: 0; display: grid; grid-template-rows: auto; grid-auto-rows: minmax(0, 1fr); --sba-cols: 340px minmax(0, 1fr) 56px minmax(0, 1fr) 280px }
.sba-row { display: grid; grid-template-columns: var(--sba-cols); align-items: center; min-height: 0; box-shadow: inset 0 -1.5px 0 var(--sl-g3) }
.sba-row > * { padding: 0 24px; min-width: 0 }
.sba-row > :first-child { padding-left: 28px }
.sba-head { align-items: end; box-shadow: inset 0 -2px 0 var(--sl-ink); padding-bottom: 12px }
.sba-head > * { font-size: 20px; font-weight: 600; color: var(--sl-g2); line-height: 1.25 }
.sba-head .sba-h-future { font-size: 24px; font-weight: 700; color: var(--sl-ink) }
.sba-head .sba-h-today { font-size: 24px; font-weight: 650; color: var(--sl-g1) }
.sba-dim { font-size: 25px; line-height: 1.25; font-weight: 650; color: var(--sl-ink) }
.sba-now { font-size: 24px; line-height: 1.32; color: var(--sl-g2) }
.sba-next { font-size: 24px; line-height: 1.32; font-weight: 500; color: var(--sl-ink) }
.sba-arrow { padding: 0; display: flex; justify-content: center; color: var(--sl-g2) }
.sba-arrow svg { width: 30px; height: 18px; overflow: visible }
.sba-delta, .sba-h-delta { text-align: right; padding-right: 28px }
.sba-delta { font-size: 32px; line-height: 1.1; font-weight: 750; letter-spacing: -.015em; color: var(--sl-ink); white-space: nowrap }
.sba-row[data-hi] { background: var(--sl-tint); box-shadow: none; border-radius: 14px }
.sba-row[data-hi] :is(.sba-dim, .sba-delta) { color: var(--sl-accent) }
.sba-row[data-hi] .sba-now { color: var(--sl-g1) }
.sba-row[data-hi] .sba-arrow { color: var(--sl-accent) }
html[data-style="mono"] .sba-row[data-hi] { border-radius: 4px }

.sba[data-build="wait"] .sba-row:not(.sba-head) { opacity: 0 }
.sba[data-build="wait"] :is(.sba-next, .sba-delta) { opacity: 0 }
.sba[data-build="play"] .sba-row:not(.sba-head) { animation: sba-rise .6s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 90ms + 120ms) }
.sba[data-build="play"] :is(.sba-next, .sba-delta) { animation: sba-fade .5s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 90ms + 520ms) }
@keyframes sba-rise { from { opacity: 0; transform: translateY(8px) } }
@keyframes sba-fade { from { opacity: 0 } }
`

/* -------------------------------------------------------------------------- */
/*                               Slide plumbing                               */
/* -------------------------------------------------------------------------- */

const useIso = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** Scale factor of the 1920×1080 canvas inside its container. */
function useFit(ref: React.RefObject<HTMLElement | null>) {
  const [s, setS] = React.useState(0)
  useIso(() => {
    const el = ref.current
    if (!el) return
    const set = () => setS(Math.min(el.clientWidth / 1920, el.clientHeight / 1080) || el.clientWidth / 1920)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return s
}

/** "still" until mounted; "wait" while off screen; "play" once it is seen. Reduced motion stays "still". */
function useBuild(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [phase, setPhase] = React.useState<"still" | "wait" | "play">("still")
  useIso(() => {
    const el = ref.current
    if (!el || !enabled || el.closest("[data-slide-still]") || typeof IntersectionObserver === "undefined") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setPhase("wait")
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPhase("play")
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, enabled])
  return phase
}

function Mark({ text, mark }: { text: string; mark?: string }) {
  if (!mark) return <>{text}</>
  const i = text.indexOf(mark)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <span className="sba-key">{mark}</span>
      {text.slice(i + mark.length)}
    </>
  )
}

/** The active section matches its full label ("B Growth levers") or its letter ("B"). */
function isActive(label: string, section?: string) {
  if (!section) return false
  const s = section.trim().toLowerCase()
  const l = label.trim().toLowerCase()
  return l === s || l.split(/\s+/)[0] === s
}

/** A takeaway given as a plain string or as `{ text, accent }`. */
type Takeaway = string | { text: string; accent?: string }
const takeawayText = (t?: Takeaway) => (typeof t === "string" ? t : t?.text)
const takeawayAccent = (t?: Takeaway) => (typeof t === "string" ? undefined : t?.accent)

type Chrome = Omit<Pick<SlideBeforeAfterProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["sba-fit", className].filter(Boolean).join(" ")} style={{ "--sba-s": s || undefined } as React.CSSProperties}>
      <style href="slide-before-after" precedence="default">{CSS}</style>
      <section className="sba" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="sba-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="sba-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="sba-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="sba-body">{children}</div>
        {takeaway ? (
          <p className="sba-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="sba-foot">
            <span>{source}</span>
            <span>{page}</span>
          </div>
        )}
      </section>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Slide                                    */
/* -------------------------------------------------------------------------- */

/**
 * Slide Before After – a consulting deck page that sets the current state against the future state: four to six
 * rows, each a dimension, how it works today, how it will work (in FY28 by default) and the change between the two
 * as a short delta ("−4 days", "2 → 1 systems").
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * The today column is set in secondary grey and the future column in ink, so the eye reads from the past to the
 * plan; a thin arrow sits between them. The delta column is right-aligned in bold so the changes read as one list.
 * At most one row is highlighted (`highlightRow`): a pale tint behind it, its dimension, arrow and delta in the
 * accent. Rows rise in once, then the future text and the deltas settle in, the first time the slide appears.
 *
 * ```tsx
 * <SlideBeforeAfter
 *   todayLabel="Today"
 *   futureLabel="In FY28"
 *   rows={[{ dimension: "Delivery", today: "9 days", future: "5 days", delta: "−4 days" }]}
 *   highlightRow={0}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_BEFORE_AFTER`).
 */
export function SlideBeforeAfter(props: SlideBeforeAfterProps) {
  const d = DEFAULT_SLIDE_BEFORE_AFTER
  const {
    caption = d.caption,
    assumption = d.assumption,
    dimensionLabel = d.dimensionLabel,
    todayLabel = d.todayLabel,
    futureLabel = d.futureLabel,
    changeLabel = d.changeLabel,
    rows = d.rows as SlideBeforeAfterRow[],
    highlightRow = props.rows ? -1 : d.highlightRow,
    animate = true,
    className,
  } = props
  const chrome: Chrome = {
    section: props.section ?? d.section,
    sections: props.sections ?? d.sections,
    title: props.title ?? d.title,
    titleKey: props.titleKey ?? (props.title ? undefined : d.titleKey),
    takeaway: takeawayText(props.takeaway ?? d.takeaway),
    takeawayKey: props.takeawayKey ?? (props.takeaway ? takeawayAccent(props.takeaway) : d.takeawayKey),
    source: props.source ?? d.source,
    page: props.page ?? d.page,
  }
  const rs = rows.slice(0, 6)
  const hasDelta = rs.some((r) => r.delta)

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="sba-main">
        {caption && (
          <p className="sba-cap">
            {caption}
            {assumption && <span className="sba-assume">assumption</span>}
          </p>
        )}
        <div className="sba-grid" role="table" aria-label={caption || chrome.title} style={hasDelta ? undefined : ({ "--sba-cols": "340px minmax(0, 1fr) 56px minmax(0, 1fr)" } as React.CSSProperties)}>
          <div className="sba-row sba-head" role="row">
            <span role="columnheader">{dimensionLabel}</span>
            <span role="columnheader" className="sba-h-today">{todayLabel}</span>
            <span aria-hidden="true" />
            <span role="columnheader" className="sba-h-future">{futureLabel}</span>
            {hasDelta && <span role="columnheader" className="sba-h-delta">{changeLabel}</span>}
          </div>
          {rs.map((r, i) => (
            <div key={i} className="sba-row" role="row" data-hi={i === highlightRow ? "" : undefined} style={{ "--i": i } as React.CSSProperties}>
              <span role="rowheader" className="sba-dim">{r.dimension}</span>
              <span role="cell" className="sba-now">{r.today}</span>
              <span className="sba-arrow" aria-hidden="true">
                <svg viewBox="0 0 30 18">
                  <path d="M1 9H28M21 2l7 7-7 7" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span role="cell" className="sba-next">{r.future}</span>
              {hasDelta && <span role="cell" className="sba-delta">{r.delta ?? ""}</span>}
            </div>
          ))}
        </div>
      </div>
    </Slide>
  )
}

export default SlideBeforeAfter
