"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideWaterfallPoint = {
  label: string
  value: number
}

export type SlideWaterfallScenario = {
  /** "Current path", "Target", "Upside". */
  name: string
  /** Short note after the end value, e.g. "≈11% a year". */
  note?: string
  /** One value per year in `scenarioYears`. */
  values: number[]
}

export type SlideWaterfallProps = {
  /* shared slide chrome */
  /** The active section: its full label or its letter ("B"). */
  section?: string
  /** Pill-tab section tracker. Empty hides it. */
  sections?: string[]
  /** The action title: one full sentence, two lines at most. */
  title?: string
  /** A phrase inside the title drawn in the accent. */
  titleKey?: string
  /** One-sentence takeaway bar at the bottom. Empty hides it. */
  /** One sentence; as `{ text, accent }` the accent phrase is set in the accent (same as `takeawayKey`). */
  takeaway?: string | { text: string; accent?: string }
  /** A phrase inside the takeaway drawn in the accent. */
  takeawayKey?: string
  /** Footer, left. */
  source?: string
  /** Footer, right. */
  page?: number | string

  /* bridge */
  /** Short title of the bridge card. */
  chartTitle?: string
  start?: SlideWaterfallPoint
  /** Three to six levers, in bridge order. */
  levers?: SlideWaterfallPoint[]
  end?: SlideWaterfallPoint
  /** Number format. */
  prefix?: string
  suffix?: string
  decimals?: number
  /** Optional horizontal reference line, e.g. management's own outlook. */
  reference?: SlideWaterfallPoint | null
  /** One short line on the biggest lever. */
  callout?: string
  /** Shows "assumption" by the chart titles. */
  assumption?: boolean

  /* scenarios (optional; null hides the side chart) */
  scenarioTitle?: string
  scenarioYears?: string[]
  scenarios?: SlideWaterfallScenario[] | null
  /** Index of the highlighted scenario. */
  scenarioHighlight?: number

  /** Build the chart once when it first appears. Default true. */
  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_WATERFALL = {
  section: "B",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Refitting the existing stores is the largest of four levers that add $0.8B and take Northwind to $2.0B by FY31",
  titleKey: "$2.0B by FY31",
  takeaway: "Refits pay back fastest, so they go first and help fund the compact format.",
  takeawayKey: "go first",
  source: "Source: Northwind plan model; team analysis. Invented example.",
  page: 3,
  chartTitle: "Revenue bridge FY26 to FY31, $B",
  start: { label: "FY26", value: 1.2 },
  levers: [
    { label: "Refit existing stores", value: 0.28 },
    { label: "Compact stores in new metros", value: 0.24 },
    { label: "Online and the app", value: 0.18 },
    { label: "Trade sales to hotels and offices", value: 0.1 },
  ],
  end: { label: "FY31 target", value: 2.0 },
  prefix: "$",
  suffix: "B",
  decimals: 2,
  reference: null,
  callout: "35% of the uplift",
  assumption: true,
  scenarioTitle: "Paths to FY31, $B",
  scenarioYears: ["FY26", "FY27", "FY28", "FY29", "FY30", "FY31"],
  scenarios: [
    { name: "Upside", note: "≈14% a year", values: [1.2, 1.37, 1.56, 1.78, 2.03, 2.31] },
    { name: "Target", note: "≈11% a year", values: [1.2, 1.33, 1.47, 1.63, 1.81, 2.0] },
    { name: "Current path", note: "≈7% a year", values: [1.2, 1.28, 1.37, 1.47, 1.58, 1.7] },
  ],
  scenarioHighlight: 1,
} satisfies SlideWaterfallProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.swf-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .swf-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .swf-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .swf-fit { --sl-tint: #20242a }
html[data-style="glass"] .swf-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.swf {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--swf-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.swf *, .swf *::before, .swf *::after { box-sizing: border-box }
:where(.swf) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.swf-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.swf-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.swf-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.swf-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.swf-key { color: var(--sl-accent) }
.swf-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.swf-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.swf-take .swf-key { font-weight: 700 }
.swf-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.swf-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.swf-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }

.swf-card { border-radius: var(--sl-r); box-shadow: inset 0 0 0 1.5px var(--sl-g3); padding: 30px 36px 28px;
  display: flex; flex-direction: column; min-height: 0; min-width: 0 }
.swf-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 16px;
  border-bottom: 1.5px solid var(--sl-g3); margin-bottom: 8px }
.swf-card-title { font-size: 24px; font-weight: 650; line-height: 1.25 }
.swf-plot { position: relative; flex: 1; min-height: 0 }
.swf-plot svg { position: absolute; inset: 0; overflow: visible }
.swf-lab { position: absolute; line-height: 1.2; white-space: nowrap }
.swf-val { font-size: 26px; font-weight: 700; transform: translate(-50%, -100%); padding-bottom: 10px }
.swf-val[data-hi] { color: var(--sl-accent); font-size: 30px }
.swf-cat { font-size: 21px; color: var(--sl-g1); text-align: center; white-space: normal; transform: translateX(-50%); top: 0 }
.swf-callout { font-size: 20px; color: var(--sl-g1); transform: translate(-50%, -100%); text-align: center }
.swf-ref { font-size: 20px; color: var(--sl-g2); transform: translateY(-100%); padding-bottom: 6px }
.swf-end { font-size: 22px; color: var(--sl-g2); transform: translateY(-50%); padding-left: 16px; right: 0; white-space: normal }
.swf-end b { font-weight: 650; color: var(--sl-g1) }
.swf-end[data-hi], .swf-end[data-hi] b { color: var(--sl-accent) }
.swf-end small { display: block; font-size: 19px; color: var(--sl-g2) }
.swf-year { font-size: 20px; color: var(--sl-g2); transform: translateX(-50%) }
.swf-mark { outline: none; cursor: default }
.swf-mark:focus-visible .swf-ring { stroke: var(--sl-accent); stroke-width: 4px }
.swf-ring { fill: none; stroke: none }

.swf-grow { transform-box: fill-box; transform-origin: 50% 100% }
.swf[data-build="wait"] .swf-grow { transform: scaleY(0) }
.swf[data-build="wait"] :is(.swf-fade, .swf-lab) { opacity: 0 }
.swf[data-build="wait"] .swf-draw { stroke-dashoffset: 1 }
.swf[data-build="play"] .swf-grow { animation: swf-grow .8s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms) }
.swf[data-build="play"] :is(.swf-fade, .swf-lab) { animation: swf-fade .5s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms + 380ms) }
.swf[data-build="play"] .swf-draw { animation: swf-draw 1.2s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 120ms + 300ms) }
@keyframes swf-grow { from { transform: scaleY(0) } }
@keyframes swf-fade { from { opacity: 0 } }
@keyframes swf-draw { from { stroke-dashoffset: 1 } }
@media (prefers-reduced-motion: reduce) { .swf * { animation: none !important } }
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
      <span className="swf-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideWaterfallProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["swf-fit", className].filter(Boolean).join(" ")} style={{ "--swf-s": s || undefined } as React.CSSProperties}>
      <style href="slide-waterfall" precedence="default">{CSS}</style>
      <section className="swf" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="swf-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="swf-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="swf-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="swf-body">{children}</div>
        {takeaway ? (
          <p className="swf-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="swf-foot">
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

function fmt(v: number, prefix = "", suffix = "", decimals = 0, sign = false) {
  const abs = Math.abs(v).toFixed(decimals)
  const s = v < 0 ? "−" : sign ? "+" : ""
  return `${s}${prefix}${abs}${suffix}`
}

const CAT_H = 74 // category label band under the bars
const TOP = 96 // room above the tallest bar for value label and callout

function Bridge(props: {
  start: SlideWaterfallPoint
  levers: SlideWaterfallPoint[]
  end: SlideWaterfallPoint
  prefix: string
  suffix: string
  decimals: number
  reference: SlideWaterfallPoint | null
  callout?: string
}) {
  const { start, levers, end, prefix, suffix, decimals, reference, callout } = props
  const ref = React.useRef<HTMLDivElement>(null)
  const { w, h } = useSize(ref)
  const bars = React.useMemo(() => {
    let run = start.value
    const out: { label: string; value: number; lo: number; hi: number; kind: "total" | "lever" }[] = [
      { label: start.label, value: start.value, lo: 0, hi: start.value, kind: "total" },
    ]
    for (const l of levers) {
      const next = run + l.value
      out.push({ label: l.label, value: l.value, lo: Math.min(run, next), hi: Math.max(run, next), kind: "lever" })
      run = next
    }
    out.push({ label: end.label, value: end.value, lo: 0, hi: end.value, kind: "total" })
    return out
  }, [start, levers, end])
  const big = levers.reduce((b, l, i) => (Math.abs(l.value) > Math.abs(levers[b]?.value ?? 0) ? i : b), 0) + 1
  const max = Math.max(...bars.map((b) => b.hi), reference?.value ?? 0) || 1
  const plotH = Math.max(0, h - CAT_H - TOP)
  const y = (v: number) => TOP + plotH - (v / max) * plotH
  const slot = w / bars.length
  const bw = Math.min(150, slot * 0.58)
  const cx = (i: number) => slot * i + slot / 2
  const base = y(0)

  return (
    <div className="swf-plot" ref={ref}>
      {w > 0 && (
        <>
          <svg width={w} height={h} role="img" aria-label={`Bridge from ${fmt(start.value, prefix, suffix, decimals)} to ${fmt(end.value, prefix, suffix, decimals)}`}>
            <line x1={0} x2={w} y1={base} y2={base} stroke="var(--sl-g3)" strokeWidth={2} />
            {reference && (
              <line x1={0} x2={w} y1={y(reference.value)} y2={y(reference.value)} stroke="var(--sl-g2)" strokeWidth={2} strokeDasharray="8 8" className="swf-fade" style={{ "--i": bars.length } as React.CSSProperties} />
            )}
            {bars.slice(0, -1).map((b, i) => {
              const level = b.kind === "total" ? b.hi : levers[i - 1].value >= 0 ? b.hi : b.lo
              return (
                <line key={`c${i}`} className="swf-fade" style={{ "--i": i } as React.CSSProperties}
                  x1={cx(i) + bw / 2} x2={cx(i + 1) - bw / 2} y1={y(level)} y2={y(level)} stroke="var(--sl-g2)" strokeWidth={1.5} strokeDasharray="4 5" />
              )
            })}
            {bars.map((b, i) => {
              const fill = b.kind === "total" ? "var(--sl-ink)" : i === big ? "var(--sl-accent)" : "var(--sl-bar)"
              const label = `${b.label}: ${fmt(b.value, prefix, suffix, decimals, b.kind === "lever")}`
              return (
                <g key={b.label + i} className="swf-mark" tabIndex={0} role="img" aria-label={label}>
                  <rect className="swf-grow" style={{ "--i": i } as React.CSSProperties} x={cx(i) - bw / 2} width={bw} y={y(b.hi)} height={Math.max(2, y(b.lo) - y(b.hi))} rx={4} fill={fill} />
                  <rect className="swf-ring" x={cx(i) - bw / 2 - 6} width={bw + 12} y={y(b.hi) - 6} height={Math.max(2, y(b.lo) - y(b.hi)) + 12} rx={8} />
                </g>
              )
            })}
          </svg>
          {bars.map((b, i) => (
            <React.Fragment key={`l${i}`}>
              <div className="swf-lab swf-val" data-hi={i === big ? "" : undefined} style={{ left: cx(i), top: y(b.hi), "--i": i } as React.CSSProperties}>
                {fmt(b.value, b.kind === "lever" ? "" : prefix, b.kind === "lever" ? "" : suffix, decimals, b.kind === "lever")}
              </div>
              <div className="swf-lab swf-cat" style={{ left: cx(i), top: base + 14, width: slot - 12, "--i": i } as React.CSSProperties}>
                {b.label}
              </div>
            </React.Fragment>
          ))}
          {callout && (
            <div className="swf-lab swf-callout" style={{ left: cx(big), top: y(bars[big].hi) - 46, "--i": bars.length } as React.CSSProperties}>
              {callout}
            </div>
          )}
          {reference && (
            <div className="swf-lab swf-ref" style={{ left: 0, top: y(reference.value), "--i": bars.length } as React.CSSProperties}>
              {reference.label} {fmt(reference.value, prefix, suffix, decimals)}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function Scenarios(props: { years: string[]; scenarios: SlideWaterfallScenario[]; hi: number; prefix: string; suffix: string; decimals: number }) {
  const { years, scenarios, hi, prefix, suffix, decimals } = props
  const ref = React.useRef<HTMLDivElement>(null)
  const { w, h } = useSize(ref)
  const all = scenarios.flatMap((s) => s.values)
  const lo = Math.min(...all)
  const top = Math.max(...all)
  // room for the longest end label ("Current path $1.70B"), so labels never leave the card
  const padR = Math.min(w * 0.42, Math.max(150, ...scenarios.map((s) => (s.name.length + fmt(s.values[s.values.length - 1], prefix, suffix, decimals).length + 1) * 12.2 + 28)))
  const padB = 48
  const padT = 30
  const n = Math.max(2, years.length)
  const padL = 92
  const x = (i: number) => padL + (i / (n - 1)) * Math.max(0, w - padR - padL)
  const y = (v: number) => padT + (1 - (v - lo) / (top - lo || 1)) * Math.max(0, h - padT - padB)
  // spread end labels so they never collide
  const ends = scenarios.map((s, i) => ({ i, y: y(s.values[s.values.length - 1]) })).sort((a, b) => a.y - b.y)
  for (let k = 1; k < ends.length; k++) ends[k].y = Math.max(ends[k].y, ends[k - 1].y + 62)
  const order = [...scenarios.keys()].sort((a, b) => (a === hi ? 1 : b === hi ? -1 : 0))

  return (
    <div className="swf-plot" ref={ref}>
      {w > 0 && (
        <>
          <svg width={w} height={h} role="img" aria-label={scenarios.map((s) => `${s.name} ${fmt(s.values[s.values.length - 1], prefix, suffix, decimals)}`).join(", ")}>
            <line x1={padL - 30} x2={w - padR + 8} y1={h - padB + 10} y2={h - padB + 10} stroke="var(--sl-g3)" strokeWidth={2} />
            {order.map((si) => {
              const s = scenarios[si]
              const d = s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("")
              const on = si === hi
              const last = s.values.length - 1
              return (
                <g key={s.name}>
                  <path d={d} pathLength={1} className="swf-draw" style={{ "--i": si, strokeDasharray: 1 } as React.CSSProperties} fill="none"
                    stroke={on ? "var(--sl-accent)" : "var(--sl-bar)"} strokeWidth={on ? 5 : 3.5} strokeLinecap="round" strokeLinejoin="round" />
                  <circle className="swf-fade" style={{ "--i": si + 3 } as React.CSSProperties} cx={x(last)} cy={y(s.values[last])} r={on ? 8 : 6} fill={on ? "var(--sl-accent)" : "var(--sl-bar)"} />
                </g>
              )
            })}
            <circle cx={x(0)} cy={y(scenarios[0]?.values[0] ?? lo)} r={6} fill="var(--sl-ink)" />
          </svg>
          {ends.map(({ i, y: ly }) => {
            const s = scenarios[i]
            return (
              <div key={s.name} className="swf-lab swf-end" data-hi={i === hi ? "" : undefined} style={{ left: w - padR + 8, top: ly, "--i": i + 3 } as React.CSSProperties}>
                <b>{s.name}</b> {fmt(s.values[s.values.length - 1], prefix, suffix, decimals)}
                {s.note && <small>{s.note}</small>}
              </div>
            )
          })}
          <div className="swf-lab swf-year" style={{ right: w - x(0) + 16, top: y(scenarios[0]?.values[0] ?? lo), transform: "translateY(-50%)", color: "var(--sl-ink)", fontWeight: 650, fontSize: 22 }}>
            {fmt(scenarios[0]?.values[0] ?? lo, prefix, suffix, decimals)}
          </div>
          {years.map((yr, i) => (
            <div key={yr} className="swf-lab swf-year" style={{ left: x(i), top: h - padB + 20 }}>
              {yr}
            </div>
          ))}
        </>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Slide                                    */
/* -------------------------------------------------------------------------- */

/**
 * Slide Waterfall – a consulting deck page that bridges a start value to an end value through three to six
 * levers, with an optional small scenario chart beside it.
 *
 * The page sits on the Pane slide system: a fixed 1920×1080 canvas scaled to its container (a ResizeObserver
 * measures the width, a transform scales the canvas), so it looks the same in a gallery tile, a deck and a
 * screenshot. Chrome: an optional pill-tab section tracker, a full-sentence action title, the body, a one-line
 * takeaway bar and a footer with the source and the page number.
 *
 * The bridge: totals in ink, levers as floating bars in grey with the biggest one in the accent, dashed
 * connectors at the running total, direct labels, an optional reference line (e.g. management's outlook) and one
 * callout on the biggest lever. The scenario chart draws one line per scenario, the highlighted one in the
 * accent. Bars grow and lines draw once, the first time the slide is on screen; with reduced motion they are
 * simply there.
 *
 * ```tsx
 * <SlideWaterfall
 *   title="Two levers take Northwind from $1.2B to $1.6B by FY29."
 *   start={{ label: "FY26", value: 1.2 }}
 *   end={{ label: "FY29", value: 1.6 }}
 *   levers={[{ label: "Store refits", value: 0.24 }, { label: "The app", value: 0.16 }]}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_WATERFALL`).
 */
export function SlideWaterfall(props: SlideWaterfallProps) {
  const d = DEFAULT_SLIDE_WATERFALL
  const {
    chartTitle = d.chartTitle,
    start = d.start,
    levers = d.levers,
    end = d.end,
    prefix = d.prefix,
    suffix = d.suffix,
    decimals = d.decimals,
    reference = d.reference,
    callout = d.callout,
    assumption = d.assumption,
    scenarioTitle = d.scenarioTitle,
    scenarioYears = d.scenarioYears,
    scenarios = d.scenarios,
    scenarioHighlight = d.scenarioHighlight,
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
  const lev = levers.slice(0, 6)
  const side = scenarios && scenarios.length > 0
  const tag = assumption ? <span className="swf-assume">assumption</span> : null

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="swf-card" style={{ gridColumn: side ? "span 7" : "span 12" }}>
        <div className="swf-card-head">
          <span className="swf-card-title">{chartTitle}</span>
          {tag}
        </div>
        <Bridge start={start} levers={lev} end={end} prefix={prefix} suffix={suffix} decimals={decimals} reference={reference ?? null} callout={callout} />
      </div>
      {side && (
        <div className="swf-card" style={{ gridColumn: "span 5" }}>
          <div className="swf-card-head">
            <span className="swf-card-title">{scenarioTitle}</span>
            {tag}
          </div>
          <Scenarios years={scenarioYears} scenarios={scenarios} hi={scenarioHighlight} prefix={prefix} suffix={suffix} decimals={decimals} />
        </div>
      )}
    </Slide>
  )
}

export default SlideWaterfall
