"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideProcessStep = {
  /** The step, e.g. "Pick and pack at the regional DC". */
  name: string
  /** Who runs it, e.g. "Supply chain". */
  owner?: string
  /** The step's key number, e.g. "62%". */
  metric?: string
  /** What the number counts, e.g. "picked on time". */
  metricLabel?: string
  /** Time spent in the step, e.g. "4 days". */
  duration?: string
  /** One pain point, shown in the row under the steps. */
  pain?: string
}

export type SlideProcessProps = {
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

  /** Short caption above the chain. Empty hides it. */
  caption?: string
  /** Shows "assumption" next to the caption. */
  assumption?: boolean
  /** Four to six steps, in order. */
  steps?: SlideProcessStep[]
  /** Index of the one step that holds the chain back. */
  bottleneck?: number
  bottleneckLabel?: string
  /** Small label under each duration. */
  durationLabel?: string
  /** Heading of the pain-point row (shown when any step has a `pain`). */
  painLabel?: string

  /* callout under the chain, pointing at the bottleneck (empty text hides it) */
  calloutTitle?: string
  callout?: string
  /** A phrase in the callout drawn in the accent. */
  calloutKey?: string

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_PROCESS = {
  section: "A",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Large items take nine days to reach a customer, and four of those days are lost at the regional DC",
  titleKey: "four of those days are lost at the regional DC",
  takeaway: "Give customer orders their own lane in the DC first; it saves three days before any new store opens.",
  takeawayKey: "their own lane in the DC",
  source: "Source: Northwind order data FY26, 12-week sample; team analysis. Invented example.",
  page: 4,
  caption: "Order to doorstep for large items, FY26 average",
  assumption: true,
  steps: [
    { name: "Take the order", owner: "Digital", metric: "38k", metricLabel: "orders a week", duration: "1 day", pain: "Delivery slots appear only after payment" },
    { name: "Allocate stock", owner: "Merchandising", metric: "91%", metricLabel: "in stock at order", duration: "1 day", pain: "Stock shown online is often still in transit" },
    { name: "Pick and pack at the regional DC", owner: "Supply chain", metric: "62%", metricLabel: "picked on time", duration: "4 days", pain: "Oversize items picked by hand, one shift a day" },
    { name: "Line-haul to the store hub", owner: "Logistics partners", metric: "96%", metricLabel: "loads on time", duration: "2 days", pain: "Trucks leave half full, twice a week" },
    { name: "Deliver to the home", owner: "Store operations", metric: "1 in 8", metricLabel: "deliveries rebooked", duration: "1 day", pain: "Customers phone the store to move a slot" },
  ],
  bottleneck: 2,
  bottleneckLabel: "Bottleneck",
  durationLabel: "time in step",
  painLabel: "Pain points",
  calloutTitle: "Why the DC stalls",
  callout: "It picks in nightly store waves, so a single sofa waits for a full wave, then for a hand pick.",
  calloutKey: "waits for a full wave",
} satisfies SlideProcessProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.spc-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .spc-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .spc-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .spc-fit { --sl-tint: #20242a }
html[data-style="glass"] .spc-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.spc {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--spc-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.spc *, .spc *::before, .spc *::after { box-sizing: border-box }
:where(.spc) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.spc-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.spc-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.spc-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.spc-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.spc-key { color: var(--sl-accent) }
.spc-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.spc-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.spc-take .spc-key { font-weight: 700 }
.spc-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.spc-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.spc-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }
@media (prefers-reduced-motion: reduce) { .spc *, .spc *::before, .spc *::after { animation: none !important } }

.spc-main { grid-column: span 12; display: flex; flex-direction: column; min-height: 0 }
.spc-cap { display: flex; align-items: baseline; gap: 14px; font-size: 24px; font-weight: 650; line-height: 1.25; margin-bottom: 14px }
.spc-steps, .spc-stats, .spc-pains { display: grid; grid-template-columns: repeat(var(--spc-n), minmax(0, 1fr)); column-gap: var(--spc-gap) }
.spc-steps { flex: 1 1 0; min-height: 146px; max-height: 200px }
.spc-step { position: relative; min-width: 0; display: flex; flex-direction: column; padding: 16px calc(var(--spc-tip) + 10px) 14px calc(var(--spc-tip) + 18px) }
.spc-step:first-child { padding-left: 26px }
.spc-shape { position: absolute; inset: 0; display: block; width: 100%; height: 100%; overflow: visible; z-index: 0 }
.spc-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }
.spc-shape polygon { fill: var(--sl-card) }
.spc-step[data-hi] .spc-shape polygon { fill: var(--sl-tint); stroke: var(--sl-accent); stroke-width: 3px; stroke-linejoin: round }
.spc-step > :not(.spc-shape) { position: relative; z-index: 1 }
.spc-top { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 20px; line-height: 1.2; font-weight: 700 }
.spc-num { color: var(--sl-warm); font-variant-numeric: tabular-nums }
.spc-flag { color: var(--sl-accent); font-weight: 650; white-space: nowrap }
.spc-name { margin-top: 6px; font-size: 27px; line-height: 1.14; font-weight: 700; letter-spacing: -.01em; color: var(--sl-ink);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.spc-owner { margin-top: auto; padding-top: 4px; font-size: 20px; line-height: 1.25; color: var(--sl-g2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
.spc-step[data-hi] .spc-name { color: var(--sl-accent) }

.spc-stats { flex: none; margin-top: 16px }
.spc-stat { min-width: 0; display: flex; flex-direction: column; padding: 0 calc(var(--spc-tip) + 10px) 0 calc(var(--spc-tip) + 18px) }
.spc-stat:first-child { padding-left: 26px }
.spc-metric { font-size: 44px; line-height: 1.05; font-weight: 750; letter-spacing: -.025em; color: var(--sl-ink); white-space: nowrap }
.spc-dur { margin-top: 8px; font-size: 19px; line-height: 1.3; color: var(--sl-g2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
.spc-dur b { font-size: 24px; font-weight: 700; color: var(--sl-ink); margin-right: 8px }
.spc-stat small { margin-top: 2px; font-size: 19px; line-height: 1.3; color: var(--sl-g2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
.spc-stat[data-hi] :is(.spc-metric, .spc-dur b) { color: var(--sl-accent) }

.spc-painrow { flex: none; margin-top: 18px }
.spc-pain-h { font-size: 20px; line-height: 1.25; font-weight: 650; color: var(--sl-warm); margin-bottom: 6px }
.spc-pain { min-width: 0; margin: 0 calc(var(--spc-tip) + 10px) 0 calc(var(--spc-tip) + 18px); padding-top: 8px; box-shadow: inset 0 1.5px 0 var(--sl-g3);
  font-size: 20px; line-height: 1.35; color: var(--sl-g1); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.spc-pain:first-child { margin-left: 26px }
.spc-pain[data-hi] { color: var(--sl-ink); box-shadow: inset 0 2px 0 var(--sl-accent) }

.spc-call { position: relative; flex: none; margin-top: 22px; border-radius: var(--sl-r); background: var(--sl-banner); color: var(--sl-on-banner); padding: 22px 40px 24px;
  display: grid; grid-template-columns: 300px 1fr; gap: 32px; align-items: baseline }
.spc-notch { position: absolute; top: -9px; width: 20px; height: 20px; margin-left: -10px; border-radius: 3px; background: var(--sl-banner); transform: rotate(45deg) }
.spc-call-t { font-size: 22px; font-weight: 600; color: var(--sl-warm-on-ink) }
.spc-call-x { font-size: 28px; line-height: 1.32; font-weight: 500; text-wrap: pretty }
.spc-call .spc-key { color: var(--sl-accent-on-ink); font-weight: 650 }

.spc[data-build="wait"] :is(.spc-step, .spc-stat, .spc-pain, .spc-call) { opacity: 0 }
.spc[data-build="play"] :is(.spc-step, .spc-stat, .spc-pain) { animation: spc-rise .6s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms + 120ms) }
.spc[data-build="play"] .spc-call { animation: spc-rise .6s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms + 260ms) }
@keyframes spc-rise { from { opacity: 0; transform: translateY(10px) } }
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
      <span className="spc-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideProcessProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["spc-fit", className].filter(Boolean).join(" ")} style={{ "--spc-s": s || undefined } as React.CSSProperties}>
      <style href="slide-process" precedence="default">{CSS}</style>
      <section className="spc" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="spc-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="spc-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="spc-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="spc-body">{children}</div>
        {takeaway ? (
          <p className="spc-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="spc-foot">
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

/** Width of the body on the 1920 canvas (96px margins), the gap between chevrons and the depth of a chevron's tip. */
const BODY_W = 1728
const GAP = 14
const TIP = 34

/** A chevron the width of its step: flat on the left for the first step, notched for the rest, pointed on the right. */
function Chevron({ w, first }: { w: number; first: boolean }) {
  const h = 100 // stretched to the row's height; the tip keeps its depth because the width is exact
  const pts = [`0,0`, `${w - TIP},0`, `${w},${h / 2}`, `${w - TIP},${h}`, `0,${h}`, ...(first ? [] : [`${TIP},${h / 2}`])].join(" ")
  return (
    <svg className="spc-shape" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <polygon points={pts} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/**
 * Slide Process – a consulting deck page that lays out a process or value chain as four to six chevrons, each with
 * its name, owner, a key metric and the time spent in it. Exactly one step is the bottleneck: it carries the accent
 * and the word "Bottleneck", and a dark callout under the chain, notched to point at it, says why. An optional row
 * of pain points sits under the steps.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * The chevrons are one SVG polygon per step, sized from the fixed canvas so the tips keep their angle; ordinary
 * steps are a light grey card, the bottleneck a pale tint with an accent outline. Metrics, durations and pain
 * points sit in columns that line up with the chevrons above them. The steps rise in once, one after another from the
 * left, then the callout, the first time the slide appears.
 *
 * ```tsx
 * <SlideProcess
 *   steps={[{ name: "Take the order", owner: "Digital", metric: "38k", metricLabel: "orders a week", duration: "1 day" }]}
 *   bottleneck={0}
 *   callout="Why this step holds the chain back."
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_PROCESS`).
 */
export function SlideProcess(props: SlideProcessProps) {
  const d = DEFAULT_SLIDE_PROCESS
  const {
    caption = d.caption,
    assumption = d.assumption,
    steps = d.steps as SlideProcessStep[],
    bottleneck = props.steps ? -1 : d.bottleneck,
    bottleneckLabel = d.bottleneckLabel,
    durationLabel = d.durationLabel,
    painLabel = d.painLabel,
    calloutTitle = d.calloutTitle,
    callout = props.steps ? undefined : d.callout,
    calloutKey = props.callout ? undefined : d.calloutKey,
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
  const st = steps.slice(0, 6)
  const n = Math.max(1, st.length)
  const cw = (BODY_W - GAP * (n - 1)) / n
  const hasStats = st.some((s) => s.metric || s.duration)
  const hasPains = st.some((s) => s.pain)
  const hi = bottleneck >= 0 && bottleneck < st.length ? bottleneck : -1
  const cols = { "--spc-n": n, "--spc-gap": `${GAP}px`, "--spc-tip": `${TIP}px` } as React.CSSProperties
  const flag = (i: number) => (i === hi ? "" : undefined)

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="spc-main" style={cols}>
        {caption && (
          <p className="spc-cap">
            {caption}
            {assumption && <span className="spc-assume">assumption</span>}
          </p>
        )}
        <ol className="spc-steps" aria-label={caption || "Process steps"}>
          {st.map((s, i) => {
            const detail = [
              s.owner ? `owner ${s.owner}` : "",
              s.metric ? `${s.metric}${s.metricLabel ? ` ${s.metricLabel}` : ""}` : "",
              s.duration ? `${s.duration}${durationLabel ? ` ${durationLabel}` : ""}` : "",
              s.pain ? `pain point: ${s.pain}` : "",
              i === hi ? bottleneckLabel : "",
            ]
              .filter(Boolean)
              .join(", ")
            return (
              <li key={i} className="spc-step" data-hi={flag(i)} style={{ "--i": i } as React.CSSProperties}>
                <Chevron w={cw} first={i === 0} />
                <span className="spc-top" aria-hidden="true">
                  <span className="spc-num">{String(i + 1).padStart(2, "0")}</span>
                  {i === hi && bottleneckLabel && <span className="spc-flag">{bottleneckLabel}</span>}
                </span>
                <span className="spc-name">
                  {s.name}
                  <span className="spc-sr">, {detail}</span>
                </span>
                {s.owner && (
                  <span className="spc-owner" aria-hidden="true">
                    {s.owner}
                  </span>
                )}
              </li>
            )
          })}
        </ol>

        {hasStats && (
          <div className="spc-stats" aria-hidden="true">
            {st.map((s, i) => (
              <div key={i} className="spc-stat" data-hi={flag(i)} style={{ "--i": i } as React.CSSProperties}>
                <span className="spc-metric">{s.metric ?? ""}</span>
                <small>{s.metric ? s.metricLabel : ""}</small>
                {s.duration && (
                  <span className="spc-dur">
                    <b>{s.duration}</b>
                    {durationLabel}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {hasPains && (
          <div className="spc-painrow" aria-hidden="true">
            {painLabel && <p className="spc-pain-h">{painLabel}</p>}
            <div className="spc-pains">
              {st.map((s, i) => (
                <p key={i} className="spc-pain" data-hi={flag(i)} style={{ "--i": i } as React.CSSProperties}>
                  {s.pain ?? ""}
                </p>
              ))}
            </div>
          </div>
        )}

        {callout && (
          <div className="spc-call" style={{ "--i": n } as React.CSSProperties}>
            {hi >= 0 && <i className="spc-notch" aria-hidden="true" style={{ left: hi * (cw + GAP) + cw / 2 - TIP / 2 }} />}
            {calloutTitle && <span className="spc-call-t">{calloutTitle}</span>}
            <p className="spc-call-x" style={calloutTitle ? undefined : { gridColumn: "1 / -1" }}>
              <Mark text={callout} mark={calloutKey} />
            </p>
          </div>
        )}
      </div>
    </Slide>
  )
}

export default SlideProcess
