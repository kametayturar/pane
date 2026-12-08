"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideChartDatum = {
  label: string
  value: number
}

export type SlideChartTile = {
  /** "140", "81%", "1 in 3". */
  value: string
  /** "of sales still go through those stores". */
  label: string
  /** Optional muted line under the label. */
  note?: string
}

export type SlideChartSide = {
  /** The one big stat, e.g. "3×". */
  stat: string
  statLabel: string
  /** Up to three takeaways. */
  points?: string[]
}

export type SlideChartProps = {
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

  /* chart */
  /** "column" (vertical bars) or "bar" (horizontal bars). */
  kind?: "column" | "bar"
  chartTitle?: string
  data?: SlideChartDatum[]
  /** Index of the highlighted bar. */
  highlight?: number
  /** One short line on the highlighted bar. Empty hides it. */
  callout?: string
  prefix?: string
  suffix?: string
  decimals?: number
  /** Write a plus sign on positive values. */
  signed?: boolean
  /** Shows "assumption" by the chart title. */
  assumption?: boolean

  /* beside the chart: tiles win when both are given */
  tilesTitle?: string
  /** Up to four concentration tiles. */
  tiles?: SlideChartTile[]
  /** A side card with one big stat and three takeaways. */
  side?: SlideChartSide | null

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_CHART = {
  section: "A",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Northwind's growth has halved in four years because 140 ageing big-box stores still carry four fifths of sales",
  titleKey: "has halved in four years",
  takeaway: "The stores still earn well, but on their own they cannot take Northwind to $2.0B.",
  takeawayKey: "cannot take Northwind to $2.0B",
  source: "Source: Northwind annual reports FY22–FY26; team analysis. Invented example.",
  page: 2,
  kind: "column",
  chartTitle: "Revenue growth by year, %",
  data: [
    { label: "FY22", value: 13 },
    { label: "FY23", value: 11 },
    { label: "FY24", value: 9 },
    { label: "FY25", value: 8 },
    { label: "FY26", value: 6 },
  ],
  highlight: 4,
  callout: "Slowest in five years",
  prefix: "",
  suffix: "%",
  decimals: 0,
  signed: true,
  assumption: false,
  tilesTitle: "Why growth is slowing",
  tiles: [
    { value: "140", label: "big-box stores, on average 14 years since the last refit" },
    { value: "81%", label: "of sales still go through those stores" },
    { value: "1 in 3", label: "online orders arrive through marketplaces", note: "not Northwind's own app" },
    { value: "4%", label: "of sales come from trade buyers", note: "no dedicated team yet" },
  ],
  side: null,
} satisfies SlideChartProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.sch-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .sch-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .sch-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .sch-fit { --sl-tint: #20242a }
html[data-style="glass"] .sch-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.sch {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--sch-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.sch *, .sch *::before, .sch *::after { box-sizing: border-box }
:where(.sch) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.sch-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.sch-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.sch-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.sch-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.sch-key { color: var(--sl-accent) }
.sch-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.sch-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.sch-take .sch-key { font-weight: 700 }
.sch-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.sch-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.sch-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }

.sch-card { border-radius: var(--sl-r); box-shadow: inset 0 0 0 1.5px var(--sl-g3); padding: 30px 36px 28px;
  display: flex; flex-direction: column; min-height: 0; min-width: 0 }
.sch-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 16px;
  border-bottom: 1.5px solid var(--sl-g3); margin-bottom: 8px }
.sch-card-title { font-size: 24px; font-weight: 650; line-height: 1.25 }
.sch-plot { position: relative; flex: 1; min-height: 0 }
.sch-plot svg { position: absolute; inset: 0; overflow: visible }
.sch-lab { position: absolute; line-height: 1.2; white-space: nowrap }
.sch-mark { outline: none; cursor: default }
.sch-mark:focus-visible .sch-ring { stroke: var(--sl-accent); stroke-width: 4px }
.sch-ring { fill: none; stroke: none }

.sch-grow { transform-box: fill-box; transform-origin: 50% 100% }
.sch[data-build="wait"] .sch-grow { transform: scaleY(0) }
.sch[data-build="wait"] :is(.sch-fade, .sch-lab) { opacity: 0 }
.sch[data-build="wait"] .sch-draw { stroke-dashoffset: 1 }
.sch[data-build="play"] .sch-grow { animation: sch-grow .8s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms) }
.sch[data-build="play"] :is(.sch-fade, .sch-lab) { animation: sch-fade .5s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms + 380ms) }
.sch[data-build="play"] .sch-draw { animation: sch-draw 1.2s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 120ms + 300ms) }
@keyframes sch-grow { from { transform: scaleY(0) } }
@keyframes sch-fade { from { opacity: 0 } }
@keyframes sch-draw { from { stroke-dashoffset: 1 } }
@media (prefers-reduced-motion: reduce) { .sch * { animation: none !important } }
.sch-val { font-size: 26px; font-weight: 700; color: var(--sl-ink) }
.sch-val[data-hi] { color: var(--sl-accent); font-size: 30px }
.sch-cat { font-size: 22px; color: var(--sl-g1); white-space: normal; line-height: 1.2 }
.sch-cat[data-hi] { color: var(--sl-ink); font-weight: 650 }
.sch-callout { font-size: 21px; color: var(--sl-g1); line-height: 1.25 }
.sch-callout-inline { font-weight: 400; margin-left: 16px }
.sch-growx { transform-box: fill-box }
.sch[data-build="wait"] .sch-growx { transform: scaleX(0) }
.sch[data-build="play"] .sch-growx { animation: sch-growx .8s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 90ms) }
@keyframes sch-growx { from { transform: scaleX(0) } }
.sch-tiles { display: flex; flex-direction: column; min-height: 0; min-width: 0 }
.sch-tiles-title { font-size: 24px; font-weight: 650; padding-bottom: 16px; border-bottom: 1.5px solid var(--sl-g3); margin-bottom: 20px }
.sch-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: minmax(0, 1fr); gap: 20px }
.sch-tile { background: var(--sl-card); border-radius: var(--sl-r); padding: 24px 28px; display: flex; flex-direction: column; gap: 6px; min-height: 0; overflow: hidden }
.sch-tile b { font-size: 64px; line-height: 1; font-weight: 750; letter-spacing: -.02em; color: var(--sl-ink) }
.sch-tile span { font-size: 23px; line-height: 1.3; color: var(--sl-g1) }
.sch-tile small { font-size: 20px; line-height: 1.3; color: var(--sl-g2); margin-top: auto }
.sch-side { background: var(--sl-card); border-radius: var(--sl-r); padding: 32px 38px; display: flex; flex-direction: column; min-height: 0; min-width: 0 }
.sch-stat { font-size: 104px; line-height: 1; font-weight: 750; letter-spacing: -.03em; color: var(--sl-accent) }
.sch-stat-label { font-size: 25px; line-height: 1.32; color: var(--sl-ink); margin-top: 10px; font-weight: 500 }
.sch-points { margin-top: auto; display: grid }
.sch-points li { font-size: 23px; line-height: 1.35; color: var(--sl-g1); padding: 14px 0; border-top: 1.5px solid var(--sl-g3) }
.sch-points li:last-child { padding-bottom: 0 }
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

/** Size of an element in canvas pixels (layout size, unaffected by the scale transform). */
function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = React.useState({ w: 0, h: 0 })
  useIso(() => {
    const el = ref.current
    if (!el) return
    const set = () => setSize((p) => (p.w === el.offsetWidth && p.h === el.offsetHeight ? p : { w: el.offsetWidth, h: el.offsetHeight }))
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

function Mark({ text, mark }: { text: string; mark?: string }) {
  if (!mark) return <>{text}</>
  const i = text.indexOf(mark)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <span className="sch-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideChartProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["sch-fit", className].filter(Boolean).join(" ")} style={{ "--sch-s": s || undefined } as React.CSSProperties}>
      <style href="slide-chart" precedence="default">{CSS}</style>
      <section className="sch" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="sch-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="sch-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="sch-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="sch-body">{children}</div>
        {takeaway ? (
          <p className="sch-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="sch-foot">
            <span>{source}</span>
            <span>{page}</span>
          </div>
        )}
      </section>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Charts                                   */
/* -------------------------------------------------------------------------- */

function fmt(v: number, prefix = "", suffix = "", decimals = 0, signed = false) {
  const abs = Math.abs(v).toFixed(decimals)
  const s = v < 0 ? "−" : signed && v > 0 ? "+" : ""
  return `${s}${prefix}${abs}${suffix}`
}

type ChartProps = { data: SlideChartDatum[]; hi: number; callout?: string; prefix: string; suffix: string; decimals: number; signed: boolean }

function Columns({ data, hi, callout, prefix, suffix, decimals, signed }: ChartProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { w, h } = useSize(ref)
  const top = callout ? 104 : 56
  const bottom = 52
  const max = Math.max(0, ...data.map((d) => d.value))
  const min = Math.min(0, ...data.map((d) => d.value))
  const span = max - min || 1
  const negRoom = min < 0 ? 44 : 0
  const ph = Math.max(0, h - top - bottom - negRoom)
  const y = (v: number) => top + ((max - v) / span) * ph
  const slot = w / Math.max(1, data.length)
  const bw = Math.min(140, slot * 0.56)
  const cx = (i: number) => slot * i + slot / 2
  const zero = y(0)
  const label = data.map((d) => `${d.label} ${fmt(d.value, prefix, suffix, decimals, signed)}`).join(", ")

  return (
    <div className="sch-plot" ref={ref}>
      {w > 0 && (
        <>
          <svg width={w} height={h} role="img" aria-label={label}>
            {data.map((d, i) => {
              const y0 = Math.min(y(d.value), zero)
              const hh = Math.max(2, Math.abs(y(d.value) - zero))
              return (
                <g key={d.label + i} className="sch-mark" tabIndex={0} role="img" aria-label={`${d.label}: ${fmt(d.value, prefix, suffix, decimals, signed)}`}>
                  <rect className="sch-grow" style={{ "--i": i, transformOrigin: d.value < 0 ? "50% 0" : "50% 100%" } as React.CSSProperties}
                    x={cx(i) - bw / 2} width={bw} y={y0} height={hh} rx={4} fill={i === hi ? "var(--sl-accent)" : "var(--sl-bar)"} />
                  <rect className="sch-ring" x={cx(i) - bw / 2 - 6} width={bw + 12} y={y0 - 6} height={hh + 12} rx={8} />
                </g>
              )
            })}
            <line x1={0} x2={w} y1={zero} y2={zero} stroke="var(--sl-g2)" strokeWidth={1.5} />
          </svg>
          {data.map((d, i) => {
            const neg = d.value < 0
            return (
              <React.Fragment key={`l${i}`}>
                <div className="sch-lab sch-val" data-hi={i === hi ? "" : undefined}
                  style={{ left: cx(i), top: y(d.value), transform: neg ? "translate(-50%, 10px)" : "translate(-50%, calc(-100% - 10px))", "--i": i } as React.CSSProperties}>
                  {fmt(d.value, prefix, suffix, decimals, signed)}
                </div>
                <div className="sch-lab sch-cat" data-hi={i === hi ? "" : undefined}
                  style={{ left: cx(i), top: h - bottom + 14, width: slot - 8, textAlign: "center", transform: "translateX(-50%)", "--i": i } as React.CSSProperties}>
                  {d.label}
                </div>
              </React.Fragment>
            )
          })}
          {callout && data[hi] && (
            <>
              {y(Math.max(0, data[hi].value)) - 56 > 56 && (
                <svg width={w} height={h} aria-hidden="true" style={{ pointerEvents: "none" }}>
                  <line className="sch-fade" style={{ "--i": data.length } as React.CSSProperties} x1={cx(hi)} x2={cx(hi)} y1={52} y2={y(Math.max(0, data[hi].value)) - 52} stroke="var(--sl-g2)" strokeWidth={1.5} />
                </svg>
              )}
              <div className="sch-lab sch-callout"
                style={{ top: 14, ...(hi >= (data.length * 2) / 3 ? { right: w - cx(hi) - bw / 2, textAlign: "right" } : hi < data.length / 3 ? { left: cx(hi) - bw / 2 } : { left: cx(hi), textAlign: "center", transform: "translateX(-50%)" }), "--i": data.length } as unknown as React.CSSProperties}>
                {callout}
              </div>
            </>
          )}


        </>
      )}
    </div>
  )
}

function Bars({ data, hi, callout, prefix, suffix, decimals, signed }: ChartProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { w, h } = useSize(ref)
  const catW = Math.min(320, w * 0.34)
  const valRoom = 96
  const max = Math.max(0, ...data.map((d) => d.value))
  const min = Math.min(0, ...data.map((d) => d.value))
  const span = max - min || 1
  const left = catW + (min < 0 ? valRoom : 12)
  const right = w - valRoom - (callout && data[hi] && data[hi].value >= 0 ? callout.length * 10.5 + 24 : 0)
  const x = (v: number) => left + ((v - min) / span) * Math.max(0, right - left)
  const zero = x(0)
  const row = h / Math.max(1, data.length)
  const bh = Math.min(44, row * 0.56)
  const cy = (i: number) => row * i + row / 2
  const label = data.map((d) => `${d.label} ${fmt(d.value, prefix, suffix, decimals, signed)}`).join(", ")

  return (
    <div className="sch-plot" ref={ref}>
      {w > 0 && (
        <>
          <svg width={w} height={h} role="img" aria-label={label}>
            {data.map((d, i) => {
              const x0 = Math.min(x(d.value), zero)
              const ww = Math.max(2, Math.abs(x(d.value) - zero))
              return (
                <g key={d.label + i} className="sch-mark" tabIndex={0} role="img" aria-label={`${d.label}: ${fmt(d.value, prefix, suffix, decimals, signed)}`}>
                  <rect className="sch-growx" style={{ "--i": i, transformOrigin: d.value < 0 ? "100% 50%" : "0 50%" } as React.CSSProperties}
                    x={x0} width={ww} y={cy(i) - bh / 2} height={bh} rx={4} fill={i === hi ? "var(--sl-accent)" : "var(--sl-bar)"} />
                  <rect className="sch-ring" x={x0 - 6} width={ww + 12} y={cy(i) - bh / 2 - 6} height={bh + 12} rx={8} />
                </g>
              )
            })}
            <line x1={zero} x2={zero} y1={0} y2={h} stroke="var(--sl-g2)" strokeWidth={1.5} />
          </svg>
          {data.map((d, i) => {
            const neg = d.value < 0
            return (
              <React.Fragment key={`l${i}`}>
                <div className="sch-lab sch-cat" data-hi={i === hi ? "" : undefined} style={{ left: 0, width: catW - 16, top: cy(i), transform: "translateY(-50%)", "--i": i } as React.CSSProperties}>
                  {d.label}
                </div>
                <div className="sch-lab sch-val" data-hi={i === hi ? "" : undefined}
                  style={{ top: cy(i), ...(neg ? { right: w - x(d.value) + 12 } : { left: x(d.value) + 12 }), transform: "translateY(-50%)", "--i": i } as unknown as React.CSSProperties}>
                  {fmt(d.value, prefix, suffix, decimals, signed)}
                </div>
              </React.Fragment>
            )
          })}

        </>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Slide                                    */
/* -------------------------------------------------------------------------- */

/**
 * Slide Chart – a general consulting data page: a column or horizontal bar chart (`kind`) with one highlighted
 * bar, direct labels and one callout, beside up to four concentration tiles or a side card with one big stat and
 * three takeaways.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * The chart is drawn to scale in SVG inside a rounded hairline card: grey bars, the highlighted one in the
 * accent, values written on the bars' ends, no gridlines, a zero line that handles negative values (bars to the
 * left or below it). One callout with a short leader names the key data point. Bars grow once from the zero
 * line the first time the slide appears; with reduced motion they are simply there.
 *
 * ```tsx
 * <SlideChart
 *   kind="bar"
 *   data={[{ label: "Harbor & Finch", value: 18 }, { label: "Northwind", value: 7 }, { label: "Discount furniture", value: -6 }]}
 *   highlight={1}
 *   side={{ stat: "3×", statLabel: "faster growth at peers that refitted their stores", points: ["…"] }}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_CHART`).
 */
export function SlideChart(props: SlideChartProps) {
  const d = DEFAULT_SLIDE_CHART
  const usingDefaultData = !props.data
  const {
    kind = d.kind as "column" | "bar",
    chartTitle = d.chartTitle,
    data = d.data,
    highlight = d.highlight,
    callout = usingDefaultData ? d.callout : undefined,
    prefix = d.prefix,
    suffix = d.suffix,
    decimals = d.decimals,
    signed = d.signed,
    assumption = d.assumption,
    tilesTitle = d.tilesTitle,
    side = d.side as SlideChartSide | null,
    animate = true,
    className,
  } = props
  const tiles = (props.tiles ?? (props.side ? [] : d.tiles)).slice(0, 4)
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
  const hasTiles = tiles.length > 0
  const hasSide = !hasTiles && side != null
  const besides = hasTiles || hasSide
  const Chart = kind === "bar" ? Bars : Columns

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="sch-card" style={{ gridColumn: besides ? "span 7" : "span 12" }}>
        <div className="sch-card-head">
          <span className="sch-card-title">{chartTitle}</span>
          {assumption && <span className="sch-assume">assumption</span>}
        </div>
        <Chart data={data} hi={highlight} callout={callout} prefix={prefix} suffix={suffix} decimals={decimals} signed={signed} />
      </div>
      {hasTiles && (
        <div className="sch-tiles" style={{ gridColumn: "span 5" }}>
          {tilesTitle && <span className="sch-tiles-title">{tilesTitle}</span>}
          <ul className="sch-grid">
            {tiles.map((t, i) => (
              <li key={i} className="sch-tile sch-fade" style={{ "--i": i + 2 } as React.CSSProperties}>
                <b>{t.value}</b>
                <span>{t.label}</span>
                {t.note && <small>{t.note}</small>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {hasSide && side && (
        <div className="sch-side" style={{ gridColumn: "span 5" }}>
          <span className="sch-stat">{side.stat}</span>
          <span className="sch-stat-label">{side.statLabel}</span>
          {side.points && side.points.length > 0 && (
            <ul className="sch-points">
              {side.points.slice(0, 3).map((p, i) => (
                <li key={i} className="sch-fade" style={{ "--i": i + 3 } as React.CSSProperties}>
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Slide>
  )
}

export default SlideChart
