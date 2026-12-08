"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideScorecardStatus = "on-track" | "at-risk" | "off-track"

export type SlideScorecardMetric = {
  /** "App repeat rate". */
  name: string
  /** Optional second line, e.g. "Both pilot stores". */
  note?: string
  /** Current value as written, e.g. "31%". */
  value: string
  /** Target as written, e.g. "≥ 30%". */
  target?: string
  /** Recent values, oldest first, for the sparkline. */
  trend?: number[]
  /** The target on the trend's scale, drawn as a dashed hairline. */
  targetValue?: number
  status?: SlideScorecardStatus
  /** What the team is doing about it, one line. */
  action?: string
}

export type SlideScorecardProps = {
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

  /** Short caption above the table. Empty hides it. */
  caption?: string
  /** Shows "assumption" next to the caption. */
  assumption?: boolean
  /** Four to six metrics. */
  metrics?: SlideScorecardMetric[]
  /** Column headers. */
  columns?: { metric: string; value: string; target: string; trend: string; status: string; action: string }
  /** The words for each status. */
  statusLabels?: Record<SlideScorecardStatus, string>
  /** Show the count of each status beside the caption. */
  showCounts?: boolean

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_SCORECARD = {
  section: "",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Every two weeks the steering committee sees five pilot numbers against target, and each miss comes with a response",
  titleKey: "each miss comes with a response",
  takeaway: "A number that is off track in two reports running goes to the board, not just the steering committee.",
  takeawayKey: "goes to the board",
  source: "Source: pilot plan; values are illustrative. Invented example.",
  page: 15,
  caption: "Pilot scorecard, week 6 of 13",
  assumption: true,
  metrics: [
    {
      name: "Sales per sq ft",
      note: "Compact stores, a year's rate",
      value: "$410",
      target: "$450",
      trend: [300, 340, 365, 380, 400, 410],
      targetValue: 450,
      status: "at-risk",
      action: "Add the bestseller wall in both stores by week 8",
    },
    {
      name: "App repeat rate",
      note: "Buyers who order again in 60 days",
      value: "31%",
      target: "30%",
      trend: [22, 24, 26, 28, 30, 31],
      targetValue: 30,
      status: "on-track",
      action: "Keep the saved-rooms reminders as they are",
    },
    {
      name: "Sales made at a discount",
      note: "Both pilot stores",
      value: "12%",
      target: "≤ 10%",
      trend: [8, 9, 9, 10, 11, 12],
      targetValue: 10,
      status: "off-track",
      action: "Stop the weekend promotions in Richmond from week 7",
    },
    {
      name: "Gross margin",
      note: "Both pilot stores",
      value: "41%",
      target: "≥ 40%",
      trend: [42, 41, 41, 40, 41, 41],
      targetValue: 40,
      status: "on-track",
      action: "No change",
    },
    {
      name: "Trade desk pipeline",
      note: "Signed and likely contracts",
      value: "$6M",
      target: "$8M",
      trend: [1, 2, 3, 4, 5, 6],
      targetValue: 8,
      status: "at-risk",
      action: "The second hire starts in week 7 and works hotels only",
    },
  ],
  columns: { metric: "Metric", value: "Now", target: "Target", trend: "Last six reports", status: "Status", action: "What we are doing about it" },
  statusLabels: { "on-track": "On track", "at-risk": "At risk", "off-track": "Off track" },
  showCounts: true,
} satisfies SlideScorecardProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.ssc-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .ssc-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .ssc-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .ssc-fit { --sl-tint: #20242a }
html[data-style="glass"] .ssc-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.ssc {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--ssc-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.ssc *, .ssc *::before, .ssc *::after { box-sizing: border-box }
:where(.ssc) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.ssc-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.ssc-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.ssc-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.ssc-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.ssc-key { color: var(--sl-accent) }
.ssc-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.ssc-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.ssc-take .ssc-key { font-weight: 700 }
.ssc-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.ssc-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.ssc-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }
@media (prefers-reduced-motion: reduce) { .ssc *, .ssc *::before, .ssc *::after { animation: none !important } }

.ssc-fit { --sl-bad: #d92d20 }
:is(.dark, [data-theme="dark"]) .ssc-fit { --sl-bad: #ff6b60 }
.ssc-main { grid-column: span 12; display: flex; flex-direction: column; min-height: 0 }
.ssc-cap { display: flex; align-items: baseline; justify-content: space-between; gap: 32px; margin-bottom: 14px }
.ssc-cap-t { display: flex; align-items: baseline; gap: 14px; font-size: 24px; font-weight: 650; line-height: 1.25 }
.ssc-counts { display: flex; gap: 28px; font-size: 21px; color: var(--sl-g1) }
.ssc-counts span { display: inline-flex; align-items: center; gap: 10px }
.ssc-counts b { color: var(--sl-ink); font-weight: 700 }
.ssc-counts [data-s="off-track"] { color: var(--sl-bad) }
.ssc-counts [data-s="off-track"] b { color: var(--sl-bad) }
.ssc-table { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: 22px; line-height: 1.3 }
.ssc-table thead th { text-align: left; font-size: 20px; font-weight: 600; color: var(--sl-g2); padding: 0 18px 12px; border-bottom: 2px solid var(--sl-ink); vertical-align: bottom }
.ssc-table tbody :is(th, td) { padding: 15px 18px; text-align: left; border-bottom: 1.5px solid var(--sl-g3); color: var(--sl-g1); vertical-align: middle }
.ssc-table tbody th { font-weight: 400 }
.ssc-name { display: block; color: var(--sl-ink); font-weight: 650; font-size: 23px }
.ssc-note { display: block; font-size: 19px; color: var(--sl-g2); margin-top: 2px }
.ssc-val { font-size: 34px; line-height: 1.1; font-weight: 700; letter-spacing: -.015em; color: var(--sl-ink) }
.ssc-spark { display: block; overflow: visible }
.ssc-st { display: inline-flex; align-items: center; gap: 12px; font-weight: 600; color: var(--sl-ink); white-space: nowrap }
.ssc-st svg { flex: none; overflow: visible }
.ssc-st[data-s="off-track"] { color: var(--sl-bad) }
.ssc-act { color: var(--sl-g1) }
tr[data-s="off-track"] .ssc-act { color: var(--sl-ink) }

.ssc[data-build="wait"] :is(.ssc-row, .ssc-counts) { opacity: 0 }
.ssc[data-build="play"] .ssc-row { animation: ssc-rise .55s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 80ms + 120ms) }
.ssc[data-build="play"] .ssc-counts { animation: ssc-fade .5s var(--sl-ease) backwards; animation-delay: 600ms }
@keyframes ssc-rise { from { opacity: 0; transform: translateY(8px) } }
@keyframes ssc-fade { from { opacity: 0 } }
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
      <span className="ssc-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideScorecardProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["ssc-fit", className].filter(Boolean).join(" ")} style={{ "--ssc-s": s || undefined } as React.CSSProperties}>
      <style href="slide-scorecard" precedence="default">{CSS}</style>
      <section className="ssc" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="ssc-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="ssc-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="ssc-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="ssc-body">{children}</div>
        {takeaway ? (
          <p className="ssc-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="ssc-foot">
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

/** Status by shape, so it reads without colour: a filled dot, an outlined triangle, a filled square. */
function StatusShape({ status, size = 18 }: { status: SlideScorecardStatus; size?: number }) {
  if (status === "on-track")
    return (
      <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="8" fill="currentColor" />
      </svg>
    )
  if (status === "at-risk")
    return (
      <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
        <path d="M9 2.2L16.4 15.6H1.6Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      </svg>
    )
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
      <rect x="1.5" y="1.5" width="15" height="15" rx="2" fill="currentColor" />
    </svg>
  )
}

const SW = 200
const SH = 48

function Spark({ values, target, label }: { values: number[]; target?: number; label: string }) {
  if (values.length < 2) return null
  const all = typeof target === "number" ? [...values, target] : values
  const lo = Math.min(...all)
  const hi = Math.max(...all)
  const span = hi - lo || 1
  const x = (i: number) => (i / (values.length - 1)) * SW
  const y = (v: number) => SH - 4 - ((v - lo) / span) * (SH - 8)
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("")
  const last = values.length - 1
  return (
    <svg className="ssc-spark" width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} role="img" aria-label={label}>
      {typeof target === "number" && <line x1={0} x2={SW} y1={y(target)} y2={y(target)} stroke="var(--sl-g2)" strokeWidth={1.5} strokeDasharray="5 5" />}
      <path d={d} fill="none" stroke="var(--sl-g1)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(last)} cy={y(values[last])} r={5} fill="var(--sl-ink)" />
    </svg>
  )
}

const ORDER: SlideScorecardStatus[] = ["on-track", "at-risk", "off-track"]

/**
 * Slide Scorecard – a consulting deck page for a steering committee: four to six metrics, each with its current
 * value, its target, a small trend line, a status and what the team is doing about it.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * The scorecard is a real `<table>` with column headers. Status is carried by shape first, so it reads in grey
 * print: a filled dot for on track, an outlined triangle for at risk, a filled square for off track. Only off
 * track takes the destructive tone, on its shape and its word; everything else stays ink and grey. Each trend is
 * a small sparkline with the target as a dashed hairline, so the distance to target is visible without a number.
 * A count of each status sits by the caption. Rows rise in once, one after another, the first time the slide
 * appears.
 *
 * ```tsx
 * <SlideScorecard
 *   metrics={[{ name: "Gross margin", value: "41%", target: "≥ 40%", trend: [42, 41, 41], targetValue: 40, status: "on-track", action: "No change" }]}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_SCORECARD`).
 */
export function SlideScorecard(props: SlideScorecardProps) {
  const d = DEFAULT_SLIDE_SCORECARD
  const {
    caption = d.caption,
    assumption = d.assumption,
    metrics = d.metrics as SlideScorecardMetric[],
    columns = d.columns,
    statusLabels = d.statusLabels,
    showCounts = d.showCounts,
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
  const rows = metrics.slice(0, 6)
  const counts = ORDER.map((s) => ({ s, n: rows.filter((r) => r.status === s).length }))
  const hasCounts = showCounts && counts.some((c) => c.n > 0)

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="ssc-main">
        {(caption || hasCounts) && (
          <div className="ssc-cap">
            <p className="ssc-cap-t">
              {caption}
              {caption && assumption && <span className="ssc-assume">assumption</span>}
            </p>
            {hasCounts && (
              <p className="ssc-counts" aria-label={counts.map((c) => `${c.n} ${statusLabels[c.s]}`).join(", ")}>
                {counts.map((c) => (
                  <span key={c.s} data-s={c.s} aria-hidden="true">
                    <StatusShape status={c.s} size={16} />
                    <b>{c.n}</b>
                    {statusLabels[c.s]}
                  </span>
                ))}
              </p>
            )}
          </div>
        )}
        <table className="ssc-table">
          <colgroup>
            <col style={{ width: "22%" }} />
            <col style={{ width: "9%" }} />
            <col style={{ width: "8%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "30%" }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">{columns.metric}</th>
              <th scope="col">{columns.value}</th>
              <th scope="col">{columns.target}</th>
              <th scope="col">{columns.trend}</th>
              <th scope="col">{columns.status}</th>
              <th scope="col">{columns.action}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m, i) => (
              <tr key={i} className="ssc-row" data-s={m.status} style={{ "--i": i } as React.CSSProperties}>
                <th scope="row">
                  <span className="ssc-name">{m.name}</span>
                  {m.note && <span className="ssc-note">{m.note}</span>}
                </th>
                <td>
                  <span className="ssc-val">{m.value}</span>
                </td>
                <td>{m.target}</td>
                <td>
                  {m.trend && m.trend.length > 1 ? (
                    <Spark values={m.trend} target={m.targetValue} label={`${m.name}, last ${m.trend.length} reports: ${m.trend.join(", ")}${typeof m.targetValue === "number" ? `; target ${m.targetValue}` : ""}`} />
                  ) : null}
                </td>
                <td>
                  {m.status && (
                    <span className="ssc-st" data-s={m.status}>
                      <StatusShape status={m.status} />
                      {statusLabels[m.status] ?? m.status}
                    </span>
                  )}
                </td>
                <td className="ssc-act">{m.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Slide>
  )
}

export default SlideScorecard
