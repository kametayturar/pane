"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideOptionsOption = {
  /** "Refit and expand". */
  name: string
  /** One line on what the option means. */
  description?: string
  /** One score 0–4 per criterion, in the same order. */
  ratings?: number[]
  /** Display value, e.g. "$0.24B". */
  cost?: string
  /** Display value, e.g. "$2.0B". */
  impact?: string
}

export type SlideOptionsProps = {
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

  /** Short caption above the options. Empty hides it. */
  caption?: string
  /** Shows "assumption" next to the caption (all figures on the page are illustrative). */
  assumption?: boolean
  /** Three or four criteria; more dots is always better. */
  criteria?: string[]
  /** Two or three options. */
  options?: SlideOptionsOption[]
  /** Index of the recommended option. -1 for none. */
  recommended?: number
  recommendedLabel?: string
  costLabel?: string
  impactLabel?: string

  /* dark banner (empty text hides it) */
  bannerTitle?: string
  banner?: string
  /** A phrase in the banner drawn in the accent. */
  bannerKey?: string

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_OPTIONS = {
  section: "D",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Of three ways to grow, only refitting and expanding reaches $2.0B by FY31 while holding margin",
  titleKey: "only refitting and expanding",
  takeaway: "",
  takeawayKey: "",
  source: "Source: Northwind plan model; team analysis. Ratings are team judgement. Invented example.",
  page: 10,
  caption: "Three ways to grow, rated against what the board asked for",
  assumption: true,
  criteria: ["Revenue upside", "Margin held", "Speed to first results", "Ease of execution"],
  options: [
    {
      name: "Defend the core",
      description: "Refit the big-box stores and stop there: no new formats, no new channels.",
      ratings: [1, 3, 3, 4],
      cost: "$0.10B",
      impact: "$1.7B",
    },
    {
      name: "Refit and expand",
      description: "Refit the stores, open compact stores in six metros, grow the app and a trade desk.",
      ratings: [4, 3, 3, 2],
      cost: "$0.24B",
      impact: "$2.0B",
    },
    {
      name: "Go online-first",
      description: "Move spend from stores to the app and marketplaces, and close the weakest 30 stores.",
      ratings: [2, 1, 4, 3],
      cost: "$0.09B",
      impact: "$1.8B",
    },
  ],
  recommended: 1,
  recommendedLabel: "Recommended",
  costLabel: "Investment, five years",
  impactLabel: "Revenue in FY31",
  bannerTitle: "Why refit and expand",
  banner: "It is the only option that reaches $2.0B at today's margin, and the 90-day pilot caps the downside at two stores.",
  bannerKey: "caps the downside at two stores",
} satisfies SlideOptionsProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.sop-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .sop-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .sop-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .sop-fit { --sl-tint: #20242a }
html[data-style="glass"] .sop-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.sop {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--sop-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.sop *, .sop *::before, .sop *::after { box-sizing: border-box }
:where(.sop) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.sop-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.sop-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.sop-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.sop-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.sop-key { color: var(--sl-accent) }
.sop-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.sop-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.sop-take .sop-key { font-weight: 700 }
.sop-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.sop-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.sop-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }
@media (prefers-reduced-motion: reduce) { .sop *, .sop *::before, .sop *::after { animation: none !important } }

.sop-main { grid-column: span 12; display: flex; flex-direction: column; min-height: 0 }
.sop-cap { display: flex; align-items: baseline; gap: 14px; font-size: 24px; font-weight: 650; line-height: 1.25; margin-bottom: 18px }
.sop-cards { flex: 1; min-height: 0; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 32px }
.sop-card { position: relative; border-radius: var(--sl-r); box-shadow: inset 0 0 0 1.5px var(--sl-g3); padding: 24px 34px 22px;
  display: flex; flex-direction: column; min-height: 0; min-width: 0 }
.sop-card[data-rec] { box-shadow: inset 0 0 0 2.5px var(--sl-accent) }
.sop-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px }
.sop-letter { font-size: 26px; font-weight: 700; color: var(--sl-warm); margin-right: 16px; letter-spacing: 0 }
.sop-rec { font-size: 21px; font-weight: 650; color: var(--sl-accent) }
.sop-name { margin: 0; font-size: 36px; line-height: 1.15; font-weight: 700; letter-spacing: -.012em }
.sop-desc { margin-top: 8px; font-size: 22px; line-height: 1.36; color: var(--sl-g1); min-height: 2.72em }
.sop-crit { margin-top: 14px; display: grid }
.sop-crit li { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 7px 0; border-top: 1.5px solid var(--sl-g3); font-size: 21px; line-height: 1.3; color: var(--sl-g1) }
.sop-dots { display: inline-flex; gap: 8px; flex: none }
.sop-dot { width: 18px; height: 18px; border-radius: 50%; box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--sl-g2) 45%, var(--sl-paper)) }
.sop-dot[data-on] { background: var(--sl-ink); box-shadow: none }
.sop-card[data-rec] .sop-dot[data-on] { background: var(--sl-accent) }
.sop-card[data-rec] .sop-dot:not([data-on]) { box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--sl-accent) 30%, var(--sl-g3)) }
.sop-figs { margin-top: auto; padding-top: 12px; border-top: 2px solid var(--sl-ink); display: grid; grid-template-columns: 1fr 1fr; gap: 24px }
.sop-fig { display: grid; min-width: 0 }
.sop-fig b { font-size: 46px; line-height: 1.05; font-weight: 750; letter-spacing: -.025em; color: var(--sl-ink) }
.sop-card[data-rec] .sop-fig:last-child b { color: var(--sl-accent) }
.sop-fig span { margin-top: 4px; font-size: 19px; line-height: 1.3; color: var(--sl-g2) }
.sop-banner { flex: none; margin-top: 28px; border-radius: var(--sl-r); background: var(--sl-banner); color: var(--sl-on-banner); padding: 24px 40px 26px;
  display: grid; grid-template-columns: 300px 1fr; gap: 32px; align-items: baseline }
.sop-banner-t { font-size: 22px; font-weight: 600; color: var(--sl-warm-on-ink) }
.sop-banner-x { font-size: 29px; line-height: 1.32; font-weight: 500; text-wrap: pretty }
.sop-banner .sop-key { color: var(--sl-accent-on-ink); font-weight: 650 }

.sop[data-build="wait"] :is(.sop-card, .sop-banner) { opacity: 0 }
.sop[data-build="play"] .sop-card { animation: sop-rise .6s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 120ms + 120ms) }
.sop[data-build="play"] .sop-banner { animation: sop-rise .6s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 120ms + 200ms) }
@keyframes sop-rise { from { opacity: 0; transform: translateY(10px) } }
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
      <span className="sop-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideOptionsProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["sop-fit", className].filter(Boolean).join(" ")} style={{ "--sop-s": s || undefined } as React.CSSProperties}>
      <style href="slide-options" precedence="default">{CSS}</style>
      <section className="sop" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="sop-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="sop-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="sop-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="sop-body">{children}</div>
        {takeaway ? (
          <p className="sop-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="sop-foot">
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

function Rating({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(4, Math.round(value)))
  return (
    <span className="sop-dots" role="img" aria-label={`${label}: ${v} of 4`}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="sop-dot" data-on={i < v ? "" : undefined} />
      ))}
    </span>
  )
}

/**
 * Slide Options – a consulting deck page that sets three strategic options side by side: a name, one line on
 * what it means, three or four criteria rated with the 0–4 dot system, and its cost and impact figures. The
 * recommended option is marked by an accent hairline and the word "Recommended"; a dark banner says why.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * The options are equal hairline cards because they are separate objects to compare; only the recommended one
 * changes: an accent ring, the plain word "Recommended", its rating dots and its impact figure in the accent.
 * Ratings are four dots, filled up to the score, with an accessible label ("Revenue upside: 4 of 4"). The
 * banner is the page's governing message. Cards rise in once, one after another, the first time the slide
 * appears.
 *
 * ```tsx
 * <SlideOptions
 *   criteria={["Revenue upside", "Margin held"]}
 *   options={[{ name: "Refit and expand", description: "…", ratings: [4, 3], cost: "$0.24B", impact: "$2.0B" }]}
 *   recommended={0}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_OPTIONS`).
 */
export function SlideOptions(props: SlideOptionsProps) {
  const d = DEFAULT_SLIDE_OPTIONS
  const {
    caption = d.caption,
    assumption = d.assumption,
    criteria = d.criteria,
    options = d.options,
    recommended = props.options ? -1 : d.recommended,
    recommendedLabel = d.recommendedLabel,
    costLabel = d.costLabel,
    impactLabel = d.impactLabel,
    bannerTitle = d.bannerTitle,
    banner = d.banner,
    bannerKey = props.banner ? undefined : d.bannerKey,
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
  const opts = options.slice(0, 3)
  const crit = criteria.slice(0, 4)

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="sop-main">
        {caption && (
          <p className="sop-cap">
            {caption}
            {assumption && <span className="sop-assume">assumption</span>}
          </p>
        )}
        <ol className="sop-cards" aria-label="Options">
          {opts.map((o, i) => {
            const rec = i === recommended
            return (
              <li key={i} className="sop-card" data-rec={rec ? "" : undefined} style={{ "--i": i } as React.CSSProperties}>
                <div className="sop-head">
                  <h3 className="sop-name">
                    <span className="sop-letter">{String.fromCharCode(65 + i)}</span>
                    {o.name}
                  </h3>
                  {rec && recommendedLabel && <span className="sop-rec">{recommendedLabel}</span>}
                </div>
                {o.description && <p className="sop-desc">{o.description}</p>}
                {crit.length > 0 && (
                  <ul className="sop-crit">
                    {crit.map((c, k) => (
                      <li key={k}>
                        <span>{c}</span>
                        <Rating value={o.ratings?.[k] ?? 0} label={c} />
                      </li>
                    ))}
                  </ul>
                )}
                {(o.cost || o.impact) && (
                  <div className="sop-figs">
                    <div className="sop-fig">
                      <b>{o.cost ?? "–"}</b>
                      <span>{costLabel}</span>
                    </div>
                    <div className="sop-fig">
                      <b>{o.impact ?? "–"}</b>
                      <span>{impactLabel}</span>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        {banner && (
          <div className="sop-banner" style={{ "--i": opts.length } as React.CSSProperties}>
            {bannerTitle && <span className="sop-banner-t">{bannerTitle}</span>}
            <p className="sop-banner-x" style={bannerTitle ? undefined : { gridColumn: "1 / -1" }}>
              <Mark text={banner} mark={bannerKey} />
            </p>
          </div>
        )}
      </div>
    </Slide>
  )
}

export default SlideOptions
