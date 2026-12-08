"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideRoadmapPhase = {
  /** "Days 1–90", "FY28–FY29". */
  period: string
  /** "Pilot". */
  name: string
  /** Up to three short lines. */
  items?: string[]
}

export type SlideRoadmapPart = {
  label: string
  /** Display value, e.g. "$0.10B". */
  value: string
  /** Share of the total, any unit; used for the bar widths. */
  amount: number
}

export type SlideRoadmapProps = {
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

  /** Three or four phases, in order. */
  phases?: SlideRoadmapPhase[]

  /* investment card (empty total hides it) */
  investmentTitle?: string
  /** The big numeral, e.g. "$0.24B". */
  investmentTotal?: string
  /** One line under the total. */
  investmentNote?: string
  investmentParts?: SlideRoadmapPart[]
  /** Shows "assumption" by the investment title. */
  assumption?: boolean

  /* decisions block (empty hides it) */
  decisionsTitle?: string
  /** Up to four, numbered in order. */
  decisions?: string[]
  /** A phrase per decision drawn in the accent (same index). */
  decisionKeys?: string[]

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_ROADMAP = {
  section: "D",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "A 90-day pilot of two compact stores comes before the roll-out, and the board decides two things today",
  titleKey: "two things today",
  takeaway: "Every wave waits for the last one's payback, so the board funds results rather than plans.",
  takeawayKey: "funds results",
  source: "Source: Northwind plan model; team analysis. Invented example.",
  page: 6,
  phases: [
    { period: "Days 1–90", name: "Pilot", items: ["Compact stores in Boise and Richmond", "App relaunch with saved rooms", "Trade desk, first three hires"] },
    { period: "FY27", name: "Refit", items: ["First 20 big-box refits", "Data platform live"] },
    { period: "FY28–FY29", name: "Expand", items: ["23 compact stores", "40 more refits", "Trade desk at full strength"] },
    { period: "FY30–FY31", name: "Scale", items: ["Last 20 compact stores", "Trade desk in every region"] },
  ],
  investmentTitle: "Investment over five years",
  investmentTotal: "$0.24B",
  investmentNote: "about 3% of revenue over the period",
  investmentParts: [
    { label: "Store refits", value: "$0.10B", amount: 0.1 },
    { label: "App and data", value: "$0.06B", amount: 0.06 },
    { label: "Compact stores", value: "$0.05B", amount: 0.05 },
    { label: "Trade desk", value: "$0.03B", amount: 0.03 },
  ],
  assumption: true,
  decisionsTitle: "Decisions for the board today",
  decisions: [
    "Fund the 90-day pilot in Boise and Richmond",
    "Approve the margin and discount guardrails",
  ],
  decisionKeys: ["90-day pilot", "guardrails"],
} satisfies SlideRoadmapProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.srm-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .srm-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .srm-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .srm-fit { --sl-tint: #20242a }
html[data-style="glass"] .srm-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.srm {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--srm-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.srm *, .srm *::before, .srm *::after { box-sizing: border-box }
:where(.srm) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.srm-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.srm-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.srm-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.srm-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.srm-key { color: var(--sl-accent) }
.srm-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.srm-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.srm-take .srm-key { font-weight: 700 }
.srm-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.srm-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.srm-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }

.srm-card { border-radius: var(--sl-r); box-shadow: inset 0 0 0 1.5px var(--sl-g3); padding: 30px 36px 28px;
  display: flex; flex-direction: column; min-height: 0; min-width: 0 }
.srm-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 16px;
  border-bottom: 1.5px solid var(--sl-g3); margin-bottom: 8px }
.srm-card-title { font-size: 24px; font-weight: 650; line-height: 1.25 }
.srm-plot { position: relative; flex: 1; min-height: 0 }
.srm-plot svg { position: absolute; inset: 0; overflow: visible }
.srm-lab { position: absolute; line-height: 1.2; white-space: nowrap }
.srm-mark { outline: none; cursor: default }
.srm-mark:focus-visible .srm-ring { stroke: var(--sl-accent); stroke-width: 4px }
.srm-ring { fill: none; stroke: none }

.srm-grow { transform-box: fill-box; transform-origin: 50% 100% }
.srm[data-build="wait"] .srm-grow { transform: scaleY(0) }
.srm[data-build="wait"] :is(.srm-fade, .srm-lab) { opacity: 0 }
.srm[data-build="wait"] .srm-draw { stroke-dashoffset: 1 }
.srm[data-build="play"] .srm-grow { animation: srm-grow .8s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms) }
.srm[data-build="play"] :is(.srm-fade, .srm-lab) { animation: srm-fade .5s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 110ms + 380ms) }
.srm[data-build="play"] .srm-draw { animation: srm-draw 1.2s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 120ms + 300ms) }
@keyframes srm-grow { from { transform: scaleY(0) } }
@keyframes srm-fade { from { opacity: 0 } }
@keyframes srm-draw { from { stroke-dashoffset: 1 } }
@media (prefers-reduced-motion: reduce) { .srm * { animation: none !important } }
.srm-body2 { grid-column: span 12; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 26px; min-height: 0 }
.srm-tl { position: relative }
.srm-phases { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 48px }
.srm-track { position: absolute; left: 28px; right: 0; top: 27px; height: 2px; background: var(--sl-g3); transform-origin: 0 50% }
.srm-phase { position: relative; display: grid; align-content: start; gap: 6px; min-width: 0 }
.srm-num { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; background: var(--sl-paper);
  box-shadow: inset 0 0 0 2px var(--sl-warm); color: var(--sl-warm); font-size: 24px; font-weight: 700; margin-bottom: 10px; position: relative }
.srm-phase:first-child .srm-num { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.srm-chev { position: absolute; top: 15px; color: var(--sl-g2); background: var(--sl-paper); padding: 0 6px }
.srm-period { font-size: 22px; font-weight: 600; color: var(--sl-warm) }
.srm-name { font-size: 34px; line-height: 1.15; font-weight: 700; letter-spacing: -.01em }
.srm-items { display: grid; gap: 2px; margin-top: 4px }
.srm-items li { font-size: 23px; line-height: 1.35; color: var(--sl-g1); padding-left: 22px; position: relative }
.srm-items li::before { content: ""; position: absolute; left: 2px; top: .62em; width: 8px; height: 8px; border-radius: 50%; background: var(--sl-g2) }
.srm-low { display: grid; grid-template-columns: repeat(12, 1fr); gap: 32px; min-height: 0 }
.srm-inv { grid-column: span 5; border-radius: var(--sl-r); box-shadow: inset 0 0 0 1.5px var(--sl-g3); padding: 22px 34px 24px; display: flex; flex-direction: column; min-height: 0 }
.srm-inv-head { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; font-size: 22px; font-weight: 650 }
.srm-total { display: flex; align-items: baseline; gap: 18px; margin-top: 0; margin-bottom: 10px }
.srm-total b { font-size: 66px; line-height: 1; font-weight: 750; letter-spacing: -.03em; color: var(--sl-accent) }
.srm-total span { font-size: 22px; color: var(--sl-g2) }
.srm-bar { display: flex; flex: none; gap: 4px; height: 14px; margin-top: auto; margin-bottom: 14px }
.srm-seg { border-radius: 3px; transform-origin: 0 50% }
.srm-seg, .srm-sw { background: color-mix(in oklab, var(--sl-ink) var(--srm-tone, 100%), var(--sl-paper)) }
.srm-parts { display: grid; grid-template-columns: 1fr 1fr; column-gap: 32px; row-gap: 2px }
.srm-part { display: flex; align-items: baseline; gap: 10px; font-size: 20px; line-height: 1.3; color: var(--sl-g1); min-width: 0; white-space: nowrap }
.srm-sw { flex: none; width: 12px; height: 12px; border-radius: 3px; align-self: center }
.srm-part span { overflow: hidden; text-overflow: ellipsis }
.srm-part b { margin-left: auto; font-size: 21px; color: var(--sl-ink); font-weight: 700 }
.srm-dec { grid-column: span 7; border-radius: var(--sl-r); background: var(--sl-banner); color: var(--sl-on-banner); padding: 26px 40px; display: flex; flex-direction: column; min-height: 0 }
.srm-dec-title { font-size: 22px; font-weight: 600; color: var(--sl-warm-on-ink) }
.srm-dec ol { display: grid; gap: 12px; margin-top: 16px }
.srm-dec li { display: grid; grid-template-columns: 44px 1fr; align-items: baseline; font-size: 27px; line-height: 1.3; font-weight: 500 }
.srm-dec li span:first-child { font-size: 30px; font-weight: 750; color: var(--sl-accent-on-ink) }
.srm-dec .srm-key { color: var(--sl-accent-on-ink); font-weight: 650 }
.srm[data-build="wait"] .srm-track { transform: scaleX(0) }
.srm[data-build="wait"] :is(.srm-phase, .srm-seg) { opacity: 0 }
.srm[data-build="play"] .srm-track { animation: srm-x 1.1s var(--sl-ease) backwards }
.srm[data-build="play"] .srm-phase { animation: srm-rise .6s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 220ms + 100ms) }
.srm[data-build="play"] .srm-seg { animation: srm-x .8s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 90ms + 500ms) }
@keyframes srm-x { from { transform: scaleX(0) } }
@keyframes srm-rise { from { opacity: 0; transform: translateY(8px) } }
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
      <span className="srm-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideRoadmapProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["srm-fit", className].filter(Boolean).join(" ")} style={{ "--srm-s": s || undefined } as React.CSSProperties}>
      <style href="slide-roadmap" precedence="default">{CSS}</style>
      <section className="srm" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="srm-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="srm-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="srm-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="srm-body">{children}</div>
        {takeaway ? (
          <p className="srm-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="srm-foot">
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

function KeyText({ text, mark }: { text: string; mark?: string }) {
  const i = mark ? text.indexOf(mark) : -1
  if (!mark || i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <span className="srm-key">{mark}</span>
      {text.slice(i + mark.length)}
    </>
  )
}

/** Ink strength per investment part: the first is solid, the rest step down so each segment has its own swatch. */
const TONES = ["100%", "58%", "36%", "20%"]

function Chevron() {
  return (
    <svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true">
      <path d="M7 4l9 9-9 9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Slide Roadmap – a consulting deck page with three or four phases on a horizontal timeline, an investment card
 * (the total and its parts) and a dark block with the decisions needed now.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * Phases are numbered circles joined by a hairline with a thin chevron between each pair, because they are a
 * real sequence; under each circle sit the period (small, warm), the phase name and up to three lines of what
 * happens. The investment card leads with the total as the page's one big numeral and splits it in a thin
 * stacked bar with direct labels. The decisions block is the dark governing-message banner, numbered because
 * the decisions are taken in order. The timeline draws once, left to right, the first time the slide appears.
 *
 * ```tsx
 * <SlideRoadmap
 *   phases={[{ period: "Days 1–90", name: "Pilot", items: ["Two compact stores"] }]}
 *   decisions={["Fund the 90-day pilot"]}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_ROADMAP`).
 */
export function SlideRoadmap(props: SlideRoadmapProps) {
  const d = DEFAULT_SLIDE_ROADMAP
  const {
    phases = d.phases,
    investmentTitle = d.investmentTitle,
    investmentTotal = d.investmentTotal,
    investmentNote = d.investmentNote,
    investmentParts = d.investmentParts,
    assumption = d.assumption,
    decisionsTitle = d.decisionsTitle,
    decisions = d.decisions,
    decisionKeys = props.decisions ? [] : d.decisionKeys,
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
  const ph = phases.slice(0, 4)
  const parts = investmentParts.slice(0, 4)
  const sum = parts.reduce((a, p) => a + Math.max(0, p.amount), 0) || 1
  const dec = decisions.slice(0, 4)
  const showInv = Boolean(investmentTotal)
  const showDec = dec.length > 0

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="srm-body2">
        <div className="srm-tl">
        <span className="srm-track" aria-hidden="true" style={{ right: `calc((100% - ${(ph.length - 1) * 48}px) / ${ph.length} - 28px)` }} />
        <ol className="srm-phases" aria-label="Phases">
          {ph.map((p, i) => (
            <li key={i} className="srm-phase" style={{ "--i": i } as React.CSSProperties}>
              <span className="srm-num" aria-hidden="true">{i + 1}</span>
              {i < ph.length - 1 && (
                <span className="srm-chev" style={{ right: -36 }} aria-hidden="true">
                  <Chevron />
                </span>
              )}
              <span className="srm-period">{p.period}</span>
              <span className="srm-name">{p.name}</span>
              {p.items && p.items.length > 0 && (
                <ul className="srm-items">
                  {p.items.slice(0, 3).map((it, k) => (
                    <li key={k}>{it}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
        </div>
        {(showInv || showDec) && (
          <div className="srm-low">
            {showInv && (
              <div className="srm-inv" style={showDec ? undefined : { gridColumn: "span 12" }}>
                <div className="srm-inv-head">
                  <span>{investmentTitle}</span>
                  {assumption && <span className="srm-assume">assumption</span>}
                </div>
                <div className="srm-total">
                  <b>{investmentTotal}</b>
                  {investmentNote && <span>{investmentNote}</span>}
                </div>
                {parts.length > 0 && (
                  <>
                    <div className="srm-bar" role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")}>
                      {parts.map((p, i) => (
                        <span key={i} className="srm-seg" style={{ flex: `${Math.max(0, p.amount) / sum} 1 0`, "--i": i, "--srm-tone": TONES[i] } as React.CSSProperties} />
                      ))}
                    </div>
                    <div className="srm-parts" aria-hidden="true">
                      {parts.map((p, i) => (
                        <span key={i} className="srm-part">
                          <i className="srm-sw" style={{ "--srm-tone": TONES[i] } as React.CSSProperties} />
                          <span>{p.label}</span>
                          <b>{p.value}</b>
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
            {showDec && (
              <div className="srm-dec" style={showInv ? undefined : { gridColumn: "span 12" }}>
                <span className="srm-dec-title">{decisionsTitle}</span>
                <ol>
                  {dec.map((t, i) => (
                    <li key={i}>
                      <span>{i + 1}</span>
                      <span>
                        <KeyText text={t} mark={decisionKeys[i]} />
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </Slide>
  )
}

export default SlideRoadmap
