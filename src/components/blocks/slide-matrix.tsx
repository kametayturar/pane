"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideMatrixAxis = {
  label: string
  low?: string
  high?: string
}

export type SlideMatrixPoint = {
  label: string
  /** Score 0–100 on the horizontal axis. */
  x: number
  /** Score 0–100 on the vertical axis. */
  y: number
  /** 0 = first group (solid), 1 = second group (ring). */
  group?: 0 | 1
}

export type SlideMatrixTakeaway = {
  /** Optional figure drawn large, e.g. "~45". */
  figure?: string
  /** The line under or beside the figure. */
  text: string
}

export type SlideMatrixProps = {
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

  /* matrix */
  chartTitle?: string
  xAxis?: SlideMatrixAxis
  yAxis?: SlideMatrixAxis
  /** Quadrant names: top-left, top-right, bottom-left, bottom-right. */
  quadrants?: [string, string, string, string]
  /** Index into `quadrants` of the highlighted one. -1 for none. */
  highlight?: number
  /** Names of the two dot groups, for the legend. */
  groups?: [string, string]
  points?: SlideMatrixPoint[]
  /** Where the axes split, on the 0–100 scale. Default 50. */
  split?: number
  /** Shows "assumption" by the chart and side card titles. */
  assumption?: boolean

  /* side card */
  sideTitle?: string
  /** Up to three. Empty hides the card and the matrix takes the full width. */
  takeaways?: SlideMatrixTakeaway[]

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_MATRIX = {
  section: "B",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Six metros have both the online demand and the floor space for a compact Northwind store; the rest are served from hubs",
  titleKey: "Six metros",
  takeaway: "Open compact stores only where online demand is proven, and deliver everywhere else from regional hubs.",
  takeawayKey: "online demand is proven",
  source: "Source: Northwind online orders by metro; commercial space listings; team scoring. Invented example.",
  page: 4,
  chartTitle: "Metro scoring, 0–100",
  xAxis: { label: "Mid-size retail space available", low: "Scarce", high: "Plenty" },
  yAxis: { label: "Online orders per household", low: "Low", high: "High" },
  quadrants: ["Deliver from hubs", "Open compact stores", "Leave for now", "Watch rents"],
  highlight: 1,
  groups: ["Big-box metros today", "Compact candidates"],
  points: [
    { label: "Minneapolis", x: 80, y: 88, group: 0 },
    { label: "Philadelphia", x: 58, y: 92, group: 0 },
    { label: "San Diego", x: 66, y: 76, group: 0 },
    { label: "St. Louis", x: 90, y: 74, group: 0 },
    { label: "Boise", x: 54, y: 62, group: 1 },
    { label: "Richmond", x: 66, y: 55, group: 1 },
    { label: "Omaha", x: 97, y: 62, group: 1 },
    { label: "Madison", x: 78, y: 65, group: 1 },
    { label: "Tucson", x: 86, y: 53, group: 1 },
    { label: "Greenville", x: 94, y: 95, group: 1 },
    { label: "Spokane", x: 28, y: 82, group: 1 },
    { label: "Fresno", x: 38, y: 60, group: 1 },
    { label: "Tulsa", x: 74, y: 34, group: 1 },
    { label: "El Paso", x: 60, y: 20, group: 1 },
    { label: "Wichita", x: 22, y: 30, group: 1 },
  ],
  split: 50,
  assumption: true,
  sideTitle: "Compact store economics",
  takeaways: [
    { figure: "~45", text: "compact stores by FY31" },
    { figure: "$1.1M", text: "fit-out and stock per store" },
    { figure: "<24 mo", text: "payback before the next wave" },
  ],
} satisfies SlideMatrixProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.smx-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .smx-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .smx-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .smx-fit { --sl-tint: #20242a }
html[data-style="glass"] .smx-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.smx {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--smx-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.smx *, .smx *::before, .smx *::after { box-sizing: border-box }
:where(.smx) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.smx-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.smx-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.smx-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.smx-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.smx-key { color: var(--sl-accent) }
.smx-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.smx-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.smx-take .smx-key { font-weight: 700 }
.smx-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.smx-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.smx-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }

.smx-card { border-radius: var(--sl-r); box-shadow: inset 0 0 0 1.5px var(--sl-g3); padding: 30px 36px 28px;
  display: flex; flex-direction: column; min-height: 0; min-width: 0 }
.smx-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 16px;
  border-bottom: 1.5px solid var(--sl-g3); margin-bottom: 8px }
.smx-card-title { font-size: 24px; font-weight: 650; line-height: 1.25 }
.smx-plot { position: relative; flex: 1; min-height: 0 }
.smx-plot svg { position: absolute; inset: 0; overflow: visible }
.smx-lab { position: absolute; line-height: 1.2; white-space: nowrap }
.smx-mark { outline: none; cursor: default }
.smx-mark:focus-visible .smx-ring { stroke: var(--sl-accent); stroke-width: 4px }
.smx-ring { fill: none; stroke: none }

.smx-grow { transform-box: fill-box; transform-origin: 50% 100% }
.smx[data-build="wait"] .smx-grow { transform: scaleY(0) }
.smx[data-build="wait"] :is(.smx-fade, .smx-lab) { opacity: 0 }
.smx[data-build="wait"] .smx-draw { stroke-dashoffset: 1 }
.smx[data-build="play"] .smx-grow { animation: smx-grow .8s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms) }
.smx[data-build="play"] :is(.smx-fade, .smx-lab) { animation: smx-fade .5s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms + 380ms) }
.smx[data-build="play"] .smx-draw { animation: smx-draw 1.2s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 120ms + 300ms) }
@keyframes smx-grow { from { transform: scaleY(0) } }
@keyframes smx-fade { from { opacity: 0 } }
@keyframes smx-draw { from { stroke-dashoffset: 1 } }
@media (prefers-reduced-motion: reduce) { .smx * { animation: none !important } }
.smx-legend { display: flex; gap: 28px; font-size: 20px; color: var(--sl-g1); align-items: center }
.smx-legend span { display: inline-flex; align-items: center; gap: 10px }
.smx-legend svg { flex: none }
.smx-axis { font-size: 21px; font-weight: 600; color: var(--sl-g1) }
.smx-tick { font-size: 19px; color: var(--sl-g2) }
.smx-quad { font-size: 22px; font-weight: 650; color: var(--sl-g2); line-height: 1.2 }
.smx-quad[data-hi] { color: var(--sl-accent) }
.smx-pt { font-size: 20px; color: var(--sl-g1); line-height: 26px; height: 26px }
.smx-pt[data-g="0"] { color: var(--sl-ink); font-weight: 600 }
.smx-dot { transform-box: fill-box; transform-origin: 50% 50% }
.smx[data-build="wait"] .smx-dot { transform: scale(0) }
.smx[data-build="play"] .smx-dot { animation: smx-pop .6s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 45ms + 200ms) }
@keyframes smx-pop { from { transform: scale(0) } }
.smx-side { background: var(--sl-card); border-radius: var(--sl-r); padding: 34px 40px; display: flex; flex-direction: column; min-width: 0 }
.smx-side-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-bottom: 8px }
.smx-side-title { font-size: 24px; font-weight: 650 }
.smx-items { flex: 1; min-height: 0; display: grid; grid-auto-rows: minmax(0, 1fr) }
.smx-item { padding: 22px 0; border-top: 1.5px solid var(--sl-g3); display: grid; gap: 4px }
.smx-item:first-child { border-top: 0 }
.smx-fig { font-size: 64px; line-height: 1; font-weight: 700; letter-spacing: -.02em; color: var(--sl-ink) }
.smx-item:first-child .smx-fig { color: var(--sl-accent) }
.smx-text { font-size: 26px; line-height: 1.35; color: var(--sl-g1) }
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
      <span className="smx-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideMatrixProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["smx-fit", className].filter(Boolean).join(" ")} style={{ "--smx-s": s || undefined } as React.CSSProperties}>
      <style href="slide-matrix" precedence="default">{CSS}</style>
      <section className="smx" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="smx-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="smx-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="smx-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="smx-body">{children}</div>
        {takeaway ? (
          <p className="smx-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="smx-foot">
            <span>{source}</span>
            <span>{page}</span>
          </div>
        )}
      </section>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Matrix                                   */
/* -------------------------------------------------------------------------- */

type Box = { x: number; y: number; w: number; h: number }
const hit = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))

const R = 12 // dot radius
const LH = 26 // label line height
const textW = (s: string) => s.length * 10.4 + 6

/** Greedy label placement: eight spots per dot, first one free of dots, labels, fixed boxes and edges wins. */
function placeLabels(dots: { x: number; y: number; label: string }[], fixed: Box[], bounds: Box) {
  const dotBoxes = dots.map((d) => ({ x: d.x - R - 3, y: d.y - R - 3, w: 2 * R + 6, h: 2 * R + 6 }))
  const placed: Box[] = []
  const g = R + 8
  return dots.map((d, i) => {
    const w = textW(d.label)
    const spots: Box[] = [
      { x: d.x + g, y: d.y - LH / 2, w, h: LH },
      { x: d.x - g - w, y: d.y - LH / 2, w, h: LH },
      { x: d.x - w / 2, y: d.y - g - LH + 4, w, h: LH },
      { x: d.x - w / 2, y: d.y + g - 4, w, h: LH },
      { x: d.x + g - 6, y: d.y - g - LH + 10, w, h: LH },
      { x: d.x + g - 6, y: d.y + g - 10, w, h: LH },
      { x: d.x - g - w + 6, y: d.y - g - LH + 10, w, h: LH },
      { x: d.x - g - w + 6, y: d.y + g - 10, w, h: LH },
    ]
    const inside = (b: Box) => b.x >= bounds.x && b.y >= bounds.y && b.x + b.w <= bounds.x + bounds.w && b.y + b.h <= bounds.y + bounds.h
    const obstacles = [...fixed, ...placed, ...dotBoxes.filter((_, j) => j !== i)]
    let best = spots[0]
    let bestCost = Infinity
    for (const s of spots) {
      const cost = obstacles.reduce((c, o) => c + (hit(s, o) ? overlap(s, o) + 50 : 0), 0) + (inside(s) ? 0 : 5000)
      if (cost < bestCost) {
        best = s
        bestCost = cost
        if (cost === 0) break
      }
    }
    placed.push(best)
    return best
  })
}

function Matrix(props: Required<Pick<SlideMatrixProps, "xAxis" | "yAxis" | "quadrants" | "highlight" | "points" | "split">>) {
  const { xAxis, yAxis, quadrants, highlight, points, split } = props
  const ref = React.useRef<HTMLDivElement>(null)
  const { w, h } = useSize(ref)
  const L = 64
  const B = 64
  const T = 8
  const pw = Math.max(0, w - L - 8)
  const ph = Math.max(0, h - B - T)
  const IN = 22
  const sx = (v: number) => L + IN + (Math.max(0, Math.min(100, v)) / 100) * (pw - 2 * IN)
  const sy = (v: number) => T + IN + (1 - Math.max(0, Math.min(100, v)) / 100) * (ph - 2 * IN)
  const mx = sx(split)
  const my = sy(split)
  const quadRects: Box[] = [
    { x: L, y: T, w: mx - L, h: my - T },
    { x: mx, y: T, w: L + pw - mx, h: my - T },
    { x: L, y: my, w: mx - L, h: T + ph - my },
    { x: mx, y: my, w: L + pw - mx, h: T + ph - my },
  ]
  const PAD = 20
  const dots = points.map((p) => ({ x: sx(p.x), y: sy(p.y), label: p.label }))
  // each quadrant name takes the corner of its quadrant with the fewest dots under it (outer corner first)
  const quadBoxes: Box[] = quadRects.map((q, i) => {
    const tw = textW(quadrants[i] ?? "") * 1.12
    const left = { x: q.x + PAD, a: "left" as const }
    const right = { x: q.x + q.w - PAD - tw, a: "right" as const }
    const top = q.y + PAD - 2
    const bottom = q.y + q.h - PAD - 28
    const outerX = i % 2 ? right : left
    const innerX = i % 2 ? left : right
    const outerY = i < 2 ? top : bottom
    const innerY = i < 2 ? bottom : top
    const xs = [outerX.x, innerX.x, ...[0.25, 0.5, 0.75].map((t) => q.x + PAD + (q.w - 2 * PAD - tw) * t)]
    const tries = [outerY, innerY].flatMap((yy) => xs.map((xx) => ({ x: xx, y: yy, w: tw, h: 30 })))
    const count = (b: Box) => dots.reduce((c, d) => c + overlap(b, { x: d.x - R - 12, y: d.y - R - 12, w: 2 * R + 24, h: 2 * R + 24 }), 0)
    return tries.reduce((best, b) => (count(b) < count(best) ? b : best), tries[0])
  })
  const labels = w > 0 ? placeLabels(dots, quadBoxes, { x: L + 4, y: T + 4, w: pw - 8, h: ph - 8 }) : []

  return (
    <div className="smx-plot" ref={ref}>
      {w > 0 && (
        <>
          <svg width={w} height={h} role="img" aria-label={`${yAxis.label} against ${xAxis.label}; ${points.length} points`}>
            {highlight >= 0 && quadRects[highlight] && (
              <rect className="smx-fade" x={quadRects[highlight].x} y={quadRects[highlight].y} width={quadRects[highlight].w} height={quadRects[highlight].h} fill="var(--sl-tint)" />
            )}
            <line x1={mx} x2={mx} y1={T} y2={T + ph} stroke="var(--sl-g3)" strokeWidth={2} />
            <line x1={L} x2={L + pw} y1={my} y2={my} stroke="var(--sl-g3)" strokeWidth={2} />
            <path d={`M${L},${T} V${T + ph} H${L + pw}`} fill="none" stroke="var(--sl-g2)" strokeWidth={2} />
            <path d={`M${L - 7},${T + 12} L${L},${T} L${L + 7},${T + 12} M${L + pw - 12},${T + ph - 7} L${L + pw},${T + ph} L${L + pw - 12},${T + ph + 7}`} fill="none" stroke="var(--sl-g2)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {points.map((p, i) => {
              const ring = p.group === 1
              return (
                <g key={p.label + i} className="smx-mark" tabIndex={0} role="img" aria-label={`${p.label}: ${xAxis.label} ${p.x}, ${yAxis.label} ${p.y}`}>
                  <circle className="smx-ring" cx={dots[i].x} cy={dots[i].y} r={R + 7} />
                  <circle className="smx-dot" style={{ "--i": i } as React.CSSProperties} cx={dots[i].x} cy={dots[i].y} r={ring ? R - 1.75 : R}
                    fill={ring ? "var(--sl-paper)" : "var(--sl-ink)"} stroke={ring ? "var(--sl-accent)" : "none"} strokeWidth={ring ? 3.5 : 0} />
                </g>
              )
            })}
          </svg>
          {quadrants.map((q, i) => (
            <div key={q + i} className="smx-lab smx-quad" data-hi={i === highlight ? "" : undefined}
              style={{ top: quadBoxes[i].y, left: quadBoxes[i].x, width: quadBoxes[i].w, textAlign: quadBoxes[i].x > quadRects[i].x + quadRects[i].w / 2 - quadBoxes[i].w / 2 ? "right" : "left" } as React.CSSProperties}>
              {q}
            </div>
          ))}
          {points.map((p, i) => (
            <div key={`t${i}`} className="smx-lab smx-pt" data-g={p.group ?? 0} aria-hidden="true" style={{ left: labels[i].x, top: labels[i].y, "--i": 4 } as React.CSSProperties}>
              {p.label}
            </div>
          ))}
          <div className="smx-lab smx-axis" style={{ left: L + pw / 2, top: T + ph + 30, transform: "translateX(-50%)" }}>{xAxis.label}</div>
          {xAxis.low && <div className="smx-lab smx-tick" style={{ left: L, top: T + ph + 12 }}>{xAxis.low}</div>}
          {xAxis.high && <div className="smx-lab smx-tick" style={{ right: w - L - pw + 16, top: T + ph + 12 }}>{xAxis.high}</div>}
          <div className="smx-lab smx-axis" style={{ left: 0, top: T + ph / 2, transform: "translate(-50%, -50%) rotate(-90deg) translateY(4px)", transformOrigin: "50% 50%", marginLeft: 16 }}>{yAxis.label}</div>
          {yAxis.high && <div className="smx-lab smx-tick" style={{ right: w - L + 12, top: T + 16 }}>{yAxis.high}</div>}
          {yAxis.low && <div className="smx-lab smx-tick" style={{ right: w - L + 12, top: T + ph - 26 }}>{yAxis.low}</div>}
        </>
      )}
    </div>
  )
}

function Legend({ groups }: { groups: [string, string] }) {
  return (
    <div className="smx-legend">
      <span>
        <svg width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="9" fill="var(--sl-ink)" /></svg>
        {groups[0]}
      </span>
      <span>
        <svg width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="7.5" fill="var(--sl-paper)" stroke="var(--sl-accent)" strokeWidth="3" /></svg>
        {groups[1]}
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Slide                                    */
/* -------------------------------------------------------------------------- */

/**
 * Slide Matrix – a consulting deck page with a 2×2 matrix: two labelled axes, four named quadrants (one
 * highlighted), dots placed by numeric scores and a side card with up to three takeaways.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * Two dot groups (for example current and candidate locations) are told apart by fill and outline, not by
 * colour alone: the first group is solid ink, the second a hollow ring. Labels are placed by a small greedy
 * collision pass: each label tries eight spots around its dot and takes the first one that hits no other dot,
 * label, quadrant name or edge. Dots drop in once when the slide first appears.
 *
 * ```tsx
 * <SlideMatrix
 *   xAxis={{ label: "Mid-size retail space available", low: "Scarce", high: "Plenty" }}
 *   yAxis={{ label: "Online orders per household", low: "Low", high: "High" }}
 *   points={[{ label: "Boise", x: 54, y: 62, group: 1 }]}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_MATRIX`).
 */
export function SlideMatrix(props: SlideMatrixProps) {
  const d = DEFAULT_SLIDE_MATRIX
  const {
    chartTitle = d.chartTitle,
    xAxis = d.xAxis,
    yAxis = d.yAxis,
    quadrants = d.quadrants as [string, string, string, string],
    highlight = d.highlight,
    groups = d.groups as [string, string],
    points = d.points as SlideMatrixPoint[],
    split = d.split,
    assumption = d.assumption,
    sideTitle = d.sideTitle,
    takeaways = d.takeaways,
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
  const items = takeaways.slice(0, 3)
  const side = items.length > 0
  const tag = assumption ? <span className="smx-assume">assumption</span> : null

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="smx-card" style={{ gridColumn: side ? "span 8" : "span 12" }}>
        <div className="smx-card-head">
          <span className="smx-card-title">
            {chartTitle}
            {tag && <> {tag}</>}
          </span>
          <Legend groups={groups} />
        </div>
        <Matrix xAxis={xAxis} yAxis={yAxis} quadrants={quadrants} highlight={highlight} points={points} split={split} />
      </div>
      {side && (
        <div className="smx-side" style={{ gridColumn: "span 4" }}>
          <div className="smx-side-head">
            <span className="smx-side-title">{sideTitle}</span>
            {tag}
          </div>
          <ul className="smx-items">
            {items.map((t, i) => (
              <li key={i} className="smx-item smx-fade" style={{ "--i": i + 2 } as React.CSSProperties}>
                {t.figure && <span className="smx-fig">{t.figure}</span>}
                <span className="smx-text">{t.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Slide>
  )
}

export default SlideMatrix
