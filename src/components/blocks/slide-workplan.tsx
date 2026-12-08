"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideWorkplanMilestone = {
  /** Position in column units: 3 is the end of the third column. */
  at: number
  /** Short label beside the diamond, e.g. "Readout". */
  label?: string
}

export type SlideWorkplanRow = {
  /** The workstream, e.g. "App relaunch with saved rooms". */
  name: string
  /** The owner's initials, drawn inside the bar. */
  owner?: string
  /** Column where the bar starts (0 is the first column's left edge). Halves allowed. */
  start: number
  /** Column where the bar ends, exclusive: start 0, end 3 covers the first three columns. */
  end: number
  /** Part of the critical path: drawn in the accent and joined to the next critical bar. */
  critical?: boolean
  milestones?: SlideWorkplanMilestone[]
}

export type SlideWorkplanGroup = {
  /** "Q1". */
  label: string
  /** How many columns the group covers. */
  span: number
}

export type SlideWorkplanOwner = {
  initials: string
  /** "Store operations". */
  role: string
}

export type SlideWorkplanProps = {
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

  /** Short caption above the chart. Empty hides it. */
  caption?: string
  /** Shows "assumption" next to the caption. */
  assumption?: boolean
  /** Header of the row labels. */
  rowsLabel?: string
  /** Column labels: weeks or months, e.g. ["1", "2", …]. Up to 26. */
  columns?: string[]
  /** Optional groups over the columns (quarters, months); their boundaries are the chart's gridlines. */
  groups?: SlideWorkplanGroup[]
  /** Four to eight workstreams. */
  rows?: SlideWorkplanRow[]
  /** Position of the today line in column units. Leave it out to hide the line. */
  today?: number
  todayLabel?: string
  /** Who the initials are, listed under the chart. Empty hides the list. */
  owners?: SlideWorkplanOwner[]
  /** Legend words. */
  legend?: { critical: string; milestone: string; today: string }

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_WORKPLAN = {
  section: "D",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "The first year runs in six workstreams, and the pilot readout in month 3 gates the first refit wave",
  titleKey: "the pilot readout in month 3",
  takeaway: "If the pilot slips, every refit slips with it, so the pilot gets the first hires and the first budget.",
  takeawayKey: "the pilot gets the first hires",
  source: "Source: Northwind plan model; team analysis. Dates are planning assumptions. Invented example.",
  page: 12,
  caption: "First-year work plan, months of FY27",
  assumption: true,
  rowsLabel: "Workstream",
  columns: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
  groups: [
    { label: "Q1", span: 3 },
    { label: "Q2", span: 3 },
    { label: "Q3", span: 3 },
    { label: "Q4", span: 3 },
  ],
  rows: [
    { name: "Compact-store pilot in Boise and Richmond", owner: "AK", start: 0, end: 3, critical: true, milestones: [{ at: 3, label: "Readout" }] },
    { name: "Refit wave 1, 20 big-box stores", owner: "MR", start: 3, end: 10, critical: true, milestones: [{ at: 10, label: "20 stores done" }] },
    { name: "App relaunch with saved rooms", owner: "SN", start: 0, end: 4, milestones: [{ at: 4, label: "Live" }] },
    { name: "Trade desk, first three hires", owner: "TB", start: 1, end: 5 },
    { name: "Data platform", owner: "LP", start: 2, end: 9, milestones: [{ at: 9, label: "Live" }] },
    { name: "Sites for FY28 compact stores", owner: "JM", start: 7.5, end: 12 },
  ],
  today: 1.4,
  todayLabel: "Today",
  owners: [
    { initials: "AK", role: "Store operations" },
    { initials: "MR", role: "Property" },
    { initials: "SN", role: "Digital" },
    { initials: "TB", role: "Trade sales" },
    { initials: "LP", role: "Data" },
    { initials: "JM", role: "Real estate" },
  ],
  legend: { critical: "Critical path", milestone: "Milestone", today: "Today" },
} satisfies SlideWorkplanProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.swp-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .swp-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .swp-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .swp-fit { --sl-tint: #20242a }
html[data-style="glass"] .swp-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.swp {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--swp-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.swp *, .swp *::before, .swp *::after { box-sizing: border-box }
:where(.swp) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.swp-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.swp-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.swp-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.swp-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.swp-key { color: var(--sl-accent) }
.swp-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.swp-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.swp-take .swp-key { font-weight: 700 }
.swp-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.swp-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.swp-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }
@media (prefers-reduced-motion: reduce) { .swp *, .swp *::before, .swp *::after { animation: none !important } }

.swp-main { grid-column: span 12; display: flex; flex-direction: column; min-height: 0 }
.swp-cap { display: flex; align-items: baseline; gap: 14px; font-size: 24px; font-weight: 650; line-height: 1.25; margin-bottom: 14px }
.swp-chart { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; --swp-lw: 420px; --swp-gap: 24px; --swp-hh: 72px }
.swp-head { flex: none; height: var(--swp-hh); display: grid; grid-template-columns: var(--swp-lw) 1fr; column-gap: var(--swp-gap); border-bottom: 2px solid var(--sl-ink) }
.swp-head-l { align-self: end; padding-bottom: 10px; font-size: 20px; font-weight: 600; color: var(--sl-g2) }
.swp-cols { position: relative; display: grid; grid-template-rows: 1fr 1fr }
.swp-groups, .swp-months { display: grid; grid-template-columns: repeat(var(--swp-n), 1fr) }
.swp-groups span { font-size: 20px; font-weight: 650; color: var(--sl-warm); padding-left: 10px; align-self: center; white-space: nowrap }
.swp-months span { font-size: 19px; color: var(--sl-g2); text-align: center; align-self: center }
.swp-rows { position: relative; z-index: 1; flex: 1; min-height: 0; display: grid; grid-auto-rows: minmax(0, 1fr) }
.swp-row { display: grid; grid-template-columns: var(--swp-lw) 1fr; column-gap: var(--swp-gap); align-items: center; border-bottom: 1.5px solid var(--sl-g3); min-height: 0 }
.swp-name { font-size: 23px; line-height: 1.25; font-weight: 600; color: var(--sl-ink); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.swp-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }
.swp-lane { position: relative; height: 100% }
.swp-bar { position: absolute; top: 50%; height: 38px; margin-top: -19px; border-radius: 8px; background: var(--sl-bar); color: var(--sl-ink);
  display: flex; align-items: center; padding-left: 12px; font-size: 19px; font-weight: 650; letter-spacing: .02em; overflow: hidden; white-space: nowrap; transform-origin: 0 50% }
html[data-style="mono"] .swp-bar { border-radius: 3px }
.swp-bar[data-crit] { background: var(--sl-accent); color: var(--sl-paper) }
.swp-ms { position: absolute; top: 50%; width: 0; height: 0 }
.swp-dia { position: absolute; left: -12px; top: -12px; width: 24px; height: 24px; transform: rotate(45deg) scale(.8); border-radius: 3px; background: var(--sl-ink); box-shadow: 0 0 0 4px var(--sl-paper) }
.swp-ms[data-crit] .swp-dia { background: var(--sl-accent) }
.swp-ms-l { position: absolute; top: -13px; left: 22px; font-size: 19px; line-height: 26px; font-weight: 600; color: var(--sl-g1); white-space: nowrap }
.swp-ms[data-side="left"] .swp-ms-l { left: auto; right: 22px }
.swp-grid, .swp-over { position: absolute; top: 0; bottom: 0; left: calc(var(--swp-lw) + var(--swp-gap)); right: 0; pointer-events: none }
.swp-grid { z-index: 0 }
.swp-over { z-index: 2 }
.swp-gl { position: absolute; top: 0; bottom: 0; width: 1.5px; margin-left: -.75px; background: var(--sl-g3) }
.swp-path { position: absolute; left: 0; right: 0; top: var(--swp-hh); bottom: 0; width: 100%; height: calc(100% - var(--swp-hh)); overflow: visible }
.swp-today { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: var(--sl-ink); transform-origin: 50% 0 }
.swp-today-l { position: absolute; top: -2px; left: 50%; transform: translateX(-50%); padding: 0 10px; background: var(--sl-paper); font-size: 19px; line-height: 28px; font-weight: 700; color: var(--sl-ink); white-space: nowrap }
.swp-legrow { flex: none; margin-top: 16px; display: flex; justify-content: space-between; align-items: center; gap: 40px; font-size: 19px; line-height: 1.3; color: var(--sl-g1) }
.swp-legend, .swp-owners { display: flex; align-items: center; gap: 28px; white-space: nowrap }
.swp-legend > span { display: inline-flex; align-items: center; gap: 10px }
.swp-owners { gap: 22px; color: var(--sl-g2) }
.swp-owners b { color: var(--sl-ink); font-weight: 650; margin-right: 6px }
.swp-sw-line { width: 28px; height: 4px; border-radius: 2px; background: var(--sl-accent) }
.swp-sw-dia { width: 14px; height: 14px; border-radius: 2px; transform: rotate(45deg); background: var(--sl-ink) }
.swp-sw-today { width: 2px; height: 22px; background: var(--sl-ink) }

.swp[data-build="wait"] .swp-bar { transform: scaleX(0) }
.swp[data-build="wait"] :is(.swp-ms, .swp-path, .swp-today-l) { opacity: 0 }
.swp[data-build="wait"] .swp-today { transform: scaleY(0) }
.swp[data-build="play"] .swp-bar { animation: swp-x .8s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 90ms + 120ms) }
.swp[data-build="play"] .swp-ms { animation: swp-fade .45s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 90ms + 700ms) }
.swp[data-build="play"] .swp-path { animation: swp-fade .5s var(--sl-ease) backwards; animation-delay: 900ms }
.swp[data-build="play"] .swp-today { animation: swp-y .7s var(--sl-ease) backwards; animation-delay: 1000ms }
.swp[data-build="play"] .swp-today-l { animation: swp-fade .4s var(--sl-ease) backwards; animation-delay: 1250ms }
@keyframes swp-x { from { transform: scaleX(0) } }
@keyframes swp-y { from { transform: scaleY(0) } }
@keyframes swp-fade { from { opacity: 0 } }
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
      <span className="swp-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideWorkplanProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["swp-fit", className].filter(Boolean).join(" ")} style={{ "--swp-s": s || undefined } as React.CSSProperties}>
      <style href="slide-workplan" precedence="default">{CSS}</style>
      <section className="swp" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="swp-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="swp-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="swp-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="swp-body">{children}</div>
        {takeaway ? (
          <p className="swp-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="swp-foot">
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

const pct = (v: number, n: number) => `${(Math.max(0, Math.min(n, v)) / n) * 100}%`

/**
 * Slide Work Plan – a consulting deck page with a Gantt chart: four to eight workstreams as rows, weeks or months
 * as columns, bars carrying the owner's initials, milestone diamonds, a "today" line and one critical path.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * Bars are placed in column units (start, end), so halves and quarters of a column work. Ordinary bars are the
 * neutral bar grey; the bars marked `critical` take the accent and are joined by a thin accent elbow from the end
 * of one to the start of the next, so the critical path reads as one line through the plan. Milestones are small
 * diamonds with a direct label; the today line is ink and runs through the header. Group lines (quarters) are the
 * only gridlines. The bars grow in from the left once, row by row, the first time the slide appears.
 *
 * ```tsx
 * <SlideWorkplan
 *   columns={["1", "2", "3"]}
 *   rows={[{ name: "Pilot stores", owner: "AK", start: 0, end: 3, critical: true, milestones: [{ at: 3, label: "Readout" }] }]}
 *   today={1.5}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_WORKPLAN`).
 */
export function SlideWorkplan(props: SlideWorkplanProps) {
  const d = DEFAULT_SLIDE_WORKPLAN
  const {
    caption = d.caption,
    assumption = d.assumption,
    rowsLabel = d.rowsLabel,
    columns = d.columns,
    groups = props.columns ? [] : d.groups,
    rows = d.rows as SlideWorkplanRow[],
    today = props.rows ? undefined : d.today,
    todayLabel = d.todayLabel,
    owners = props.rows ? [] : d.owners,
    legend = d.legend,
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
  const cols = columns.slice(0, 26)
  const n = Math.max(1, cols.length)
  const rs = rows.slice(0, 8)
  const m = Math.max(1, rs.length)

  // group boundaries are the only gridlines
  const lines: number[] = []
  let acc = 0
  for (const g of groups) {
    acc += g.span
    if (acc > 0 && acc < n) lines.push(acc)
  }

  // the critical path: an elbow from the end of each critical bar to the start of the next one
  const crit = rs.map((r, i) => ({ r, i })).filter((x) => x.r.critical)
  const path = crit
    .slice(1)
    .map((c, k) => {
      const a = crit[k]
      const x1 = (Math.min(n, a.r.end) / n) * 1000
      const y1 = ((a.i + 0.5) / m) * 1000
      const x2 = (Math.max(0, c.r.start) / n) * 1000
      const y2 = ((c.i + 0.5) / m) * 1000
      return `M${x1.toFixed(1)},${y1.toFixed(1)}V${y2.toFixed(1)}H${x2.toFixed(1)}`
    })
    .join("")

  const showToday = typeof today === "number" && today >= 0 && today <= n
  const hasCrit = crit.length > 0
  const hasMs = rs.some((r) => (r.milestones ?? []).length > 0)

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="swp-main">
        {caption && (
          <p className="swp-cap">
            {caption}
            {assumption && <span className="swp-assume">assumption</span>}
          </p>
        )}
        <div className="swp-chart" style={{ "--swp-n": n } as React.CSSProperties}>
          <div className="swp-grid" aria-hidden="true">
            {lines.map((x) => (
              <span key={x} className="swp-gl" style={{ left: pct(x, n) }} />
            ))}
            {path && (
              <svg className="swp-path" viewBox="0 0 1000 1000" preserveAspectRatio="none">
                <path d={path} fill="none" stroke="var(--sl-accent)" strokeWidth={3} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
          </div>

          <div className="swp-head" aria-hidden="true">
            <span className="swp-head-l">{rowsLabel}</span>
            <div className="swp-cols">
              <div className="swp-groups">
                {groups.map((g, i) => (
                  <span key={i} style={{ gridColumn: `span ${Math.max(1, g.span)}` }}>
                    {g.label}
                  </span>
                ))}
              </div>
              <div className="swp-months">
                {cols.map((c, i) => (
                  <span key={i}>{c}</span>
                ))}
              </div>
            </div>
          </div>

          <ol className="swp-rows" aria-label={caption || rowsLabel}>
            {rs.map((r, i) => {
              const s = Math.max(0, Math.min(n, r.start))
              const e = Math.max(s, Math.min(n, r.end))
              const detail = [
                `${cols[Math.floor(s)] ?? s} to ${cols[Math.max(0, Math.ceil(e) - 1)] ?? e}`,
                r.owner ? `owner ${r.owner}` : "",
                r.critical ? "critical path" : "",
                ...(r.milestones ?? []).map((ms) => `milestone${ms.label ? ` ${ms.label}` : ""}`),
              ]
                .filter(Boolean)
                .join(", ")
              return (
                <li key={i} className="swp-row" data-crit={r.critical ? "" : undefined} style={{ "--i": i } as React.CSSProperties}>
                  <span className="swp-name">
                    {r.name}
                    <span className="swp-sr">, {detail}</span>
                  </span>
                  <div className="swp-lane" aria-hidden="true">
                    <span className="swp-bar" data-crit={r.critical ? "" : undefined} style={{ left: `calc(${pct(s, n)} + 3px)`, width: `calc(${pct(e - s, n)} - 6px)` }}>
                      {r.owner}
                    </span>
                    {(r.milestones ?? []).map((ms, k) => {
                      const room = ((n - ms.at) / n) * 1300
                      const need = (ms.label?.length ?? 0) * 10.5 + 30
                      return (
                        <span key={k} className="swp-ms" data-crit={r.critical ? "" : undefined} data-side={room < need ? "left" : undefined} style={{ left: pct(ms.at, n) }}>
                          <i className="swp-dia" />
                          {ms.label && <span className="swp-ms-l">{ms.label}</span>}
                        </span>
                      )
                    })}
                  </div>
                </li>
              )
            })}
          </ol>

          {showToday && (
            <div className="swp-over" aria-hidden="true">
              <span className="swp-today" style={{ left: pct(today, n) }}>
                <span className="swp-today-l">{todayLabel}</span>
              </span>
            </div>
          )}
        </div>

        {(hasCrit || hasMs || showToday || owners.length > 0) && (
          <div className="swp-legrow">
            <div className="swp-legend">
              {hasCrit && (
                <span>
                  <i className="swp-sw-line" aria-hidden="true" />
                  {legend.critical}
                </span>
              )}
              {hasMs && (
                <span>
                  <i className="swp-sw-dia" aria-hidden="true" />
                  {legend.milestone}
                </span>
              )}
              {showToday && (
                <span>
                  <i className="swp-sw-today" aria-hidden="true" />
                  {legend.today}
                </span>
              )}
            </div>
            {owners.length > 0 && (
              <div className="swp-owners" aria-label="Owners">
                {owners.map((o) => (
                  <span key={o.initials}>
                    <b>{o.initials}</b>
                    {o.role}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Slide>
  )
}

export default SlideWorkplan
