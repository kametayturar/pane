"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideTableColumn = {
  label: string
  /** "text" (default) or "rating" (a number 0–4 drawn as dots). */
  kind?: "text" | "rating"
  /** Relative width (CSS fr). Default 2 for text, 1 for ratings; the first column defaults to 1.6. */
  width?: number
}

export type SlideTableGuardrail = {
  /** "≤ 10%". */
  figure: string
  /** "Sales made at a discount". */
  label: string
}

export type SlideTableProps = {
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

  /* table */
  /** Short caption above the table. Empty hides it. */
  caption?: string
  columns?: SlideTableColumn[]
  /** One array per row, one cell per column: text for text columns, 0–4 for rating columns. Up to eight rows. */
  rows?: (string | number)[][]
  /** Index of the highlighted row. -1 for none. */
  highlightRow?: number
  /** Shows "assumption" next to the caption. */
  assumption?: boolean

  /* guardrails */
  guardrailTitle?: string
  /** Up to five figures in a strip under the table. Empty hides it. */
  guardrails?: SlideTableGuardrail[]

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_TABLE = {
  section: "C",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Each channel gets one job, and new spend goes to the app, where Northwind keeps the customer relationship",
  titleKey: "new spend goes to the app",
  takeaway: "The app takes the extra marketing money; marketplaces stay for first-time buyers only.",
  takeawayKey: "first-time buyers only",
  source: "Source: Northwind channel results FY26; team analysis. Ratings are team judgement. Invented example.",
  page: 5,
  caption: "",
  columns: [
    { label: "Channel", width: 1.5 },
    { label: "Its job", width: 2.1 },
    { label: "Measured by", width: 1.6 },
    { label: "What changes", width: 2.1 },
    { label: "Margin", kind: "rating", width: 1 },
    { label: "Repeat buying", kind: "rating", width: 1.1 },
  ],
  rows: [
    ["Big-box stores", "Show whole rooms", "Sales per visit", "Refit 60 stores by FY29", 3, 2],
    ["Compact stores", "Bring Northwind to new metros", "Sales per sq ft", "Six metros first, then by payback", 3, 3],
    ["Own site and app", "Keep customers between visits", "Repeat rate", "Gets 25% of marketing spend", 4, 4],
    ["Marketplaces", "Find first-time buyers", "Cost per new buyer", "Bestsellers only, not the full range", 1, 0],
    ["Trade desk", "Furnish hotels, offices, rentals", "Contract margin", "A team of 12 by FY28", 3, 3],
    ["Clearance events", "Sell end-of-line stock", "Stock cleared", "Two weekends a year", 1, 1],
  ],
  highlightRow: 2,
  assumption: false,
  guardrailTitle: "Guardrails, proposed and to be calibrated",
  guardrails: [
    { figure: "≤ 10%", label: "Sales made at a discount" },
    { figure: "≥ 40%", label: "Gross margin" },
    { figure: "≥ 9%", label: "Operating margin" },
    { figure: "< 24 mo", label: "Compact-store payback" },
    { figure: "≤ 15%", label: "Marketplace share of online" },
  ],
} satisfies SlideTableProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.stb-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .stb-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .stb-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .stb-fit { --sl-tint: #20242a }
html[data-style="glass"] .stb-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.stb {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--stb-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.stb *, .stb *::before, .stb *::after { box-sizing: border-box }
:where(.stb) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.stb-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.stb-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.stb-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.stb-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.stb-key { color: var(--sl-accent) }
.stb-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.stb-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.stb-take .stb-key { font-weight: 700 }
.stb-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.stb-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.stb-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }

.stb-card { border-radius: var(--sl-r); box-shadow: inset 0 0 0 1.5px var(--sl-g3); padding: 30px 36px 28px;
  display: flex; flex-direction: column; min-height: 0; min-width: 0 }
.stb-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 16px;
  border-bottom: 1.5px solid var(--sl-g3); margin-bottom: 8px }
.stb-card-title { font-size: 24px; font-weight: 650; line-height: 1.25 }
.stb-plot { position: relative; flex: 1; min-height: 0 }
.stb-plot svg { position: absolute; inset: 0; overflow: visible }
.stb-lab { position: absolute; line-height: 1.2; white-space: nowrap }
.stb-mark { outline: none; cursor: default }
.stb-mark:focus-visible .stb-ring { stroke: var(--sl-accent); stroke-width: 4px }
.stb-ring { fill: none; stroke: none }

.stb-grow { transform-box: fill-box; transform-origin: 50% 100% }
.stb[data-build="wait"] .stb-grow { transform: scaleY(0) }
.stb[data-build="wait"] :is(.stb-fade, .stb-lab) { opacity: 0 }
.stb[data-build="wait"] .stb-draw { stroke-dashoffset: 1 }
.stb[data-build="play"] .stb-grow { animation: stb-grow .8s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms) }
.stb[data-build="play"] :is(.stb-fade, .stb-lab) { animation: stb-fade .5s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms + 380ms) }
.stb[data-build="play"] .stb-draw { animation: stb-draw 1.2s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 120ms + 300ms) }
@keyframes stb-grow { from { transform: scaleY(0) } }
@keyframes stb-fade { from { opacity: 0 } }
@keyframes stb-draw { from { stroke-dashoffset: 1 } }
@media (prefers-reduced-motion: reduce) { .stb * { animation: none !important } }
.stb-main { grid-column: span 12; display: flex; flex-direction: column; min-height: 0 }
.stb-cap { caption-side: top; text-align: left; font-size: 24px; font-weight: 650; padding-bottom: 10px }
.stb-cap .stb-assume { margin-left: 14px }
.stb-table { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; font-size: 23px; line-height: 1.3 }
.stb-table thead th { text-align: left; font-size: 20px; font-weight: 600; color: var(--sl-g2); padding: 0 20px 12px; border-bottom: 2px solid var(--sl-ink); vertical-align: bottom }
.stb-table tbody :is(th, td) { padding: 12px 20px; text-align: left; border-bottom: 1.5px solid var(--sl-g3); color: var(--sl-g1); vertical-align: middle }
.stb-table tbody th { color: var(--sl-ink); font-weight: 650 }
.stb-table tr[data-hi] :is(th, td) { background: var(--sl-tint); border-bottom-color: transparent; color: var(--sl-ink) }
.stb-table tr[data-hi] th { color: var(--sl-accent); border-radius: 12px 0 0 12px }
.stb-table tr[data-hi] td:last-child { border-radius: 0 12px 12px 0 }
.stb-table tr:has(+ tr[data-hi]) :is(th, td) { border-bottom-color: transparent }
.stb-table :is(th, td)[data-kind="rating"] { text-align: left }
.stb-dots { display: inline-flex; gap: 8px; vertical-align: middle }
.stb-dot { width: 18px; height: 18px; border-radius: 50%; box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--sl-g2) 45%, var(--sl-paper)) }
.stb-dot[data-on] { background: var(--sl-ink); box-shadow: none }
tr[data-hi] .stb-dot[data-on] { background: var(--sl-accent) }
tr[data-hi] .stb-dot:not([data-on]) { box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--sl-accent) 30%, var(--sl-g3)) }
.stb[data-build="wait"] .stb-row { opacity: 0 }
.stb[data-build="play"] .stb-row { animation: stb-rise .55s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 70ms + 120ms) }
@keyframes stb-rise { from { opacity: 0; transform: translateY(8px) } }
.stb-guard { margin-top: auto; padding-top: 20px; display: grid; gap: 10px }
.stb-guard-title { font-size: 21px; font-weight: 600; color: var(--sl-warm) }
.stb-guard-row { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 32px }
.stb-g { display: grid; gap: 0; padding-top: 12px; border-top: 1.5px solid var(--sl-g3) }
.stb-g b { font-size: 40px; line-height: 1.05; font-weight: 700; letter-spacing: -.015em; color: var(--sl-ink) }
.stb-g span { font-size: 21px; color: var(--sl-g1); line-height: 1.3 }
`

/* -------------------------------------------------------------------------- */
/*                               Slide plumbing                               */
/* -------------------------------------------------------------------------- */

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
      <span className="stb-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideTableProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["stb-fit", className].filter(Boolean).join(" ")} style={{ "--stb-s": s || undefined } as React.CSSProperties}>
      <style href="slide-table" precedence="default">{CSS}</style>
      <section className="stb" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="stb-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="stb-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="stb-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="stb-body">{children}</div>
        {takeaway ? (
          <p className="stb-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="stb-foot">
            <span>{source}</span>
            <span>{page}</span>
          </div>
        )}
      </section>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Table                                    */
/* -------------------------------------------------------------------------- */

function Rating({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(4, Math.round(value)))
  return (
    <span className="stb-dots" role="img" aria-label={`${label}: ${v} of 4`}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="stb-dot" data-on={i < v ? "" : undefined} />
      ))}
    </span>
  )
}

/**
 * Slide Comparison Table – a consulting deck page with a designed table: rows of options, channels or risks;
 * columns of text and 0–4 rating dots; one highlighted row; an optional strip of guardrail figures under it.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * The table is a real `<table>` with column headers, so screen readers read it as one. Ratings are drawn as
 * four dots, filled up to the score and hollow after it, with an accessible label ("Margin: 3 of 4"). Rows are
 * divided by hairlines only; the highlighted row sits on the pale tint with its name in the accent. Rows rise in
 * once, one after another, the first time the slide appears.
 *
 * ```tsx
 * <SlideTable
 *   columns={[{ label: "Channel" }, { label: "Job" }, { label: "Margin", kind: "rating" }]}
 *   rows={[["Big-box stores", "Show whole rooms", 3]]}
 *   highlightRow={0}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_TABLE`).
 */
export function SlideTable(props: SlideTableProps) {
  const d = DEFAULT_SLIDE_TABLE
  const {
    caption = d.caption,
    columns = d.columns as SlideTableColumn[],
    rows = d.rows,
    highlightRow = d.highlightRow,
    assumption = d.assumption,
    guardrailTitle = d.guardrailTitle,
    guardrails = d.guardrails,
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
  const body = rows.slice(0, 8)
  const guard = guardrails.slice(0, 5)
  const widths = columns.map((c, i) => c.width ?? (c.kind === "rating" ? 1 : i === 0 ? 1.6 : 2))
  const total = widths.reduce((a, b) => a + b, 0) || 1

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="stb-main">
        <table className="stb-table">
          {caption && (
            <caption className="stb-cap">
              {caption}
              {assumption && <span className="stb-assume">assumption</span>}
            </caption>
          )}
          <colgroup>
            {widths.map((wd, i) => (
              <col key={i} style={{ width: `${(wd / total) * 100}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={i} scope="col" data-kind={c.kind ?? "text"}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((r, ri) => (
              <tr key={ri} className="stb-row" data-hi={ri === highlightRow ? "" : undefined} style={{ "--i": ri } as React.CSSProperties}>
                {columns.map((c, ci) => {
                  const cell = r[ci]
                  const Tag = ci === 0 ? "th" : "td"
                  return (
                    <Tag key={ci} scope={ci === 0 ? "row" : undefined} data-kind={c.kind ?? "text"} style={ci === 0 ? { textAlign: "left" } : undefined}>
                      {c.kind === "rating" && typeof cell === "number" ? <Rating value={cell} label={c.label} /> : cell}
                    </Tag>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {guard.length > 0 && (
          <div className="stb-guard stb-fade" style={{ "--i": body.length } as React.CSSProperties}>
            {guardrailTitle && <span className="stb-guard-title">{guardrailTitle}</span>}
            <div className="stb-guard-row">
              {guard.map((g, i) => (
                <div key={i} className="stb-g">
                  <b>{g.figure}</b>
                  <span>{g.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Slide>
  )
}

export default SlideTable
