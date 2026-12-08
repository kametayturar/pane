"use client"

import * as React from "react"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SlideIssueTreeStatus = "supported" | "open" | "rejected"

export type SlideIssueTreeHypothesis = {
  /** One line, e.g. "Six metros fit a compact store". */
  text: string
  /** Where the team stands. Leave it out to show no status. */
  status?: SlideIssueTreeStatus
  /** Shows "assumption" after the text when it carries an illustrative number. */
  assumption?: boolean
}

export type SlideIssueTreeBranch = {
  /** The sub-question, e.g. "Where should Northwind open next?". */
  question: string
  /** Up to three. */
  hypotheses?: SlideIssueTreeHypothesis[]
}

export type SlideIssueTreeProps = {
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

  /** Small label above the key question. */
  questionLabel?: string
  /** The key question the whole deck answers. */
  question?: string
  /** Two to four sub-questions, in the order they are answered. */
  branches?: SlideIssueTreeBranch[]
  /** Index of the highlighted branch. -1 for none. */
  highlightBranch?: number
  /** The words shown beside each status shape. */
  statusLabels?: Record<SlideIssueTreeStatus, string>

  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_ISSUE_TREE = {
  section: "",
  sections: ["A Starting point", "B Growth levers", "C Channels", "D Plan"],
  title: "Four questions decide whether Northwind reaches $2.0B, and compact-store payback is the one to test",
  titleKey: "compact-store payback is the one to test",
  takeaway: "The open question that matters most, compact-store payback, is exactly what the 90-day pilot tests.",
  takeawayKey: "what the 90-day pilot tests",
  source: "Source: team hypotheses and first analysis. Status is team judgement. Invented example.",
  page: 3,
  questionLabel: "Key question",
  question: "How can Northwind grow from $1.2B to $2.0B by FY31 while holding operating margin?",
  branches: [
    {
      question: "Can the 140 big-box stores grow again?",
      hypotheses: [
        { text: "Refitted stores sell more per visit", status: "supported" },
        { text: "Longer opening hours add sales", status: "rejected" },
        { text: "Closing the weakest ten stores frees cash", status: "open" },
      ],
    },
    {
      question: "Where should Northwind open next?",
      hypotheses: [
        { text: "Six metros fit a compact store", status: "supported" },
        { text: "A compact store pays back in under 24 months", status: "open" },
        { text: "Franchise partners can open abroad", status: "rejected" },
      ],
    },
    {
      question: "How does Northwind keep customers between visits?",
      hypotheses: [
        { text: "The app can carry 25% of marketing spend", status: "supported" },
        { text: "Marketplace buyers come back on their own", status: "rejected" },
      ],
    },
    {
      question: "Who else could buy from Northwind?",
      hypotheses: [
        { text: "Hotels and offices want one supplier", status: "supported" },
        { text: "A trade desk adds $0.10B by FY31", status: "supported", assumption: true },
      ],
    },
  ],
  highlightBranch: 1,
  statusLabels: { supported: "Supported", open: "Open", rejected: "Rejected" },
} satisfies SlideIssueTreeProps

/* -------------------------------------------------------------------------- */
/*                                    CSS                                     */
/* -------------------------------------------------------------------------- */

const CSS = `
.sit-fit {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #a8742c; --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-bar: #c4c9d1; --sl-card: #f5f6f8; --sl-r: 20px; --sl-banner: #0f1419; --sl-on-banner: #fff; --sl-warm-on-ink: #d6aa68;
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 10px;
  background: var(--sl-paper); box-shadow: 0 0 0 1px color-mix(in oklab, var(--sl-ink) 9%, transparent);
  container-type: inline-size;
}
:is(.dark, [data-theme="dark"]) .sit-fit {
  --sl-ink: #f2f4f7; --sl-paper: #15181d; --sl-accent: var(--pane-accent, #4d8dff); --sl-accent-on-ink: #6aa5ff;
  --sl-warm: #d2a35e; --sl-g1: #b8bec8; --sl-g2: #868d98; --sl-g3: #2a2f37; --sl-tint: #1a2433;
  --sl-bar: #474d57; --sl-card: #1c2026; --sl-banner: #262b33; --sl-on-banner: #f2f4f7;
}
html[data-style="mono"] .sit-fit { --sl-accent: var(--sl-ink); --sl-accent-on-ink: var(--sl-on-banner); --sl-warm-on-ink: color-mix(in oklab, var(--sl-on-banner) 66%, transparent); --sl-warm: var(--sl-ink); --sl-tint: #f1f2f4; --sl-r: 6px; border-radius: 4px }
html[data-style="mono"].dark .sit-fit { --sl-tint: #20242a }
html[data-style="glass"] .sit-fit { border-radius: 18px; box-shadow: var(--pane-card, 0 0 0 1px rgb(0 0 0 / .08)) }

.sit {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--sit-s, .5)); display: flex; flex-direction: column; padding: 64px 96px 40px;
  box-sizing: border-box; color: var(--sl-ink); font: 400 27px/1.4 var(--sl-font); font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased; text-align: left;
}
.sit *, .sit *::before, .sit *::after { box-sizing: border-box }
:where(.sit) :is(h2, p, ol, ul, li) { margin: 0; padding: 0; list-style: none }
.sit-tabs { display: flex; gap: 12px; margin-bottom: 40px }
.sit-tab { height: 44px; padding: 0 22px; border-radius: 999px; display: inline-flex; align-items: center;
  font-size: 20px; font-weight: 600; color: var(--sl-g2); box-shadow: inset 0 0 0 1.5px var(--sl-g3); white-space: nowrap }
.sit-tab[aria-current] { background: var(--sl-ink); color: var(--sl-paper); box-shadow: none }
.sit-title { font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -.022em; max-width: 1640px;
  text-wrap: balance; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden }
.sit-key { color: var(--sl-accent) }
.sit-body { flex: 1; min-height: 0; margin-top: 48px; display: grid; grid-template-columns: repeat(12, 1fr); grid-template-rows: minmax(0, 1fr); gap: 32px }
.sit-take { margin-top: 36px; background: var(--sl-g3); border-radius: 14px; padding: 20px 32px; font-size: 27px;
  line-height: 1.35; font-weight: 500; color: var(--sl-ink) }
.sit-take .sit-key { font-weight: 700 }
.sit-foot { margin-top: 22px; display: flex; justify-content: space-between; gap: 48px; font-size: 18px; line-height: 1.3; color: var(--sl-g2) }
.sit-foot span:last-child { font-variant-numeric: tabular-nums; flex: none }
.sit-assume { font-size: 20px; font-weight: 500; color: var(--sl-warm); white-space: nowrap }
@media (prefers-reduced-motion: reduce) { .sit *, .sit *::before, .sit *::after { animation: none !important } }

/* The tree: every node draws its own stub (::before) and its share of the spine (::after) */
.sit-tree { grid-column: span 12; display: flex; align-items: center; min-height: 0; --sit-line: var(--sl-bar) }
.sit-root { flex: none; width: 400px; border-radius: var(--sl-r); background: var(--sl-banner); color: var(--sl-on-banner); padding: 30px 36px 34px }
.sit-root-l { display: block; font-size: 22px; font-weight: 600; color: var(--sl-warm-on-ink) }
.sit-root-t { display: block; margin-top: 12px; font-size: 34px; line-height: 1.24; font-weight: 650; letter-spacing: -.01em; text-wrap: balance }
.sit-branches { flex: 1; min-width: 0; position: relative; padding-left: 80px; display: flex; flex-direction: column; justify-content: center }
.sit-branches::before { content: ""; position: absolute; left: 0; width: 40px; top: 50%; height: 2px; margin-top: -1px; background: var(--sit-line); transform-origin: 0 50% }
.sit-branch { position: relative; display: flex; align-items: center; padding: 9px 0 }
.sit-branch::before, .sit-hyp::before { content: ""; position: absolute; top: 50%; height: 2px; margin-top: -1px; background: var(--sit-line); transform-origin: 0 50% }
.sit-branch::after, .sit-hyp::after { content: ""; position: absolute; top: 0; bottom: 0; width: 2px; background: var(--sit-line) }
.sit-branch::before { left: -40px; width: 40px }
.sit-branch::after { left: -41px }
.sit-hyp::before { left: -32px; width: 22px }
.sit-hyp::after { left: -33px }
:is(.sit-branch, .sit-hyp):first-child::after { top: 50%; margin-top: -1px }
:is(.sit-branch, .sit-hyp):last-child::after { bottom: 50%; margin-bottom: -1px }
:is(.sit-branch, .sit-hyp):only-child::after { display: none }
.sit-q { flex: none; width: 430px; border-radius: 16px; box-shadow: inset 0 0 0 1.5px var(--sl-g3); padding: 16px 24px 18px;
  font-size: 25px; line-height: 1.28; font-weight: 650; text-wrap: balance }
.sit-hyps { flex: 1; min-width: 0; position: relative; padding-left: 64px }
.sit-hyps::before { content: ""; position: absolute; left: 0; width: 32px; top: 50%; height: 2px; margin-top: -1px; background: var(--sit-line); transform-origin: 0 50% }
.sit-hyp { position: relative; display: flex; align-items: center; gap: 24px; padding: 6px 0; font-size: 23px; line-height: 1.3; color: var(--sl-g1) }
.sit-hyp-t { flex: 1; min-width: 0 }
.sit-hyp-t .sit-assume { margin-left: 12px }
.sit-hyp[data-s="rejected"] .sit-hyp-t { color: var(--sl-g2) }
.sit-st { flex: none; width: 150px; display: inline-flex; align-items: center; gap: 12px; font-size: 21px; font-weight: 500; color: var(--sl-g1) }
.sit-hyp[data-s="rejected"] .sit-st { color: var(--sl-g2) }
.sit-st svg { flex: none; overflow: visible }

.sit-branch[data-hi] { --sit-line: var(--sl-accent) }
.sit-branch[data-hi] .sit-q { background: var(--sl-tint); box-shadow: none; color: var(--sl-accent) }
.sit-branch[data-hi] .sit-hyp { color: var(--sl-ink) }
.sit-branch[data-hi] .sit-hyp[data-s="rejected"] .sit-hyp-t { color: var(--sl-g2) }

/* Build: left to right, once */
.sit[data-build="wait"] :is(.sit-root, .sit-q, .sit-hyp-t, .sit-st) { opacity: 0 }
.sit[data-build="wait"] :is(.sit-branches, .sit-branch, .sit-hyps, .sit-hyp)::before { transform: scaleX(0) }
.sit[data-build="wait"] :is(.sit-branch, .sit-hyp)::after { opacity: 0 }
.sit[data-build="play"] .sit-root { animation: sit-in .55s var(--sl-ease) backwards }
.sit[data-build="play"] :is(.sit-branches, .sit-branch)::before { animation: sit-x .45s var(--sl-ease) backwards; animation-delay: 260ms }
.sit[data-build="play"] .sit-branch::after { animation: sit-fade .45s var(--sl-ease) backwards; animation-delay: 300ms }
.sit[data-build="play"] .sit-q { animation: sit-in .5s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 80ms + 420ms) }
.sit[data-build="play"] :is(.sit-hyps, .sit-hyp)::before { animation: sit-x .4s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 80ms + 700ms) }
.sit[data-build="play"] .sit-hyp::after { animation: sit-fade .4s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 80ms + 720ms) }
.sit[data-build="play"] :is(.sit-hyp-t, .sit-st) { animation: sit-in .5s var(--sl-ease) backwards; animation-delay: calc(var(--i, 0) * 80ms + var(--j, 0) * 50ms + 820ms) }
@keyframes sit-in { from { opacity: 0; transform: translateX(-10px) } }
@keyframes sit-x { from { transform: scaleX(0) } }
@keyframes sit-fade { from { opacity: 0 } }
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
      <span className="sit-key">{mark}</span>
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

type Chrome = Omit<Pick<SlideIssueTreeProps, "section" | "sections" | "title" | "titleKey" | "takeaway" | "takeawayKey" | "source" | "page">, "takeaway"> & { takeaway?: string }

function Slide({ chrome, animate, className, children }: { chrome: Chrome; animate: boolean; className?: string; children: React.ReactNode }) {
  const fitRef = React.useRef<HTMLDivElement>(null)
  const s = useFit(fitRef)
  const phase = useBuild(fitRef, animate)
  const { section, sections = [], title = "", titleKey, takeaway, takeawayKey, source, page } = chrome
  return (
    <div ref={fitRef} className={["sit-fit", className].filter(Boolean).join(" ")} style={{ "--sit-s": s || undefined } as React.CSSProperties}>
      <style href="slide-issue-tree" precedence="default">{CSS}</style>
      <section className="sit" data-build={phase} aria-roledescription="slide" aria-label={title} style={{ visibility: s ? undefined : "hidden" }}>
        {sections.length > 0 && (
          <ol className="sit-tabs" aria-label="Sections">
            {sections.map((name) => (
              <li key={name} className="sit-tab" aria-current={isActive(name, section) ? "step" : undefined}>
                {name}
              </li>
            ))}
          </ol>
        )}
        <h2 className="sit-title">
          <Mark text={title} mark={titleKey} />
        </h2>
        <div className="sit-body">{children}</div>
        {takeaway ? (
          <p className="sit-take">
            <Mark text={takeaway} mark={takeawayKey} />
          </p>
        ) : null}
        {(source || page != null) && (
          <div className="sit-foot">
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

/** Status by shape, so it reads without colour: a filled dot, a ring, a cross. */
function StatusShape({ status }: { status: SlideIssueTreeStatus }) {
  if (status === "supported")
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="7" fill="currentColor" />
      </svg>
    )
  if (status === "open")
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2.4" />
      </svg>
    )
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Slide Issue Tree – a consulting deck page that breaks the key question into two to four sub-questions, each
 * with up to three hypotheses and where the team stands on them.
 *
 * Built on the Pane slide system: a fixed 1920×1080 canvas scaled to its container, with the shared chrome
 * (pill-tab section tracker, action title, takeaway bar, footer with source and page number).
 *
 * The key question sits on the left in the dark governing-message block; thin elbow connectors fan out to the
 * sub-questions and on to the hypotheses. The connectors are pure CSS: every node draws its own stub and its
 * share of the spine, so the tree stays exact whatever the text wraps to. Each hypothesis carries a status as a
 * small shape and a plain word (a filled dot for supported, a ring for open, a cross for rejected), never a
 * coloured pill. One branch can be highlighted: its question moves onto the pale tint and its connectors take
 * the accent. The tree builds once, left to right, the first time the slide appears.
 *
 * ```tsx
 * <SlideIssueTree
 *   question="How does Northwind reach $2.0B by FY31?"
 *   branches={[{ question: "Can the stores grow again?", hypotheses: [{ text: "Refits lift sales", status: "supported" }] }]}
 *   highlightBranch={0}
 * />
 * ```
 *
 * All words and numbers are plain data (`DEFAULT_SLIDE_ISSUE_TREE`).
 */
export function SlideIssueTree(props: SlideIssueTreeProps) {
  const d = DEFAULT_SLIDE_ISSUE_TREE
  const {
    questionLabel = d.questionLabel,
    question = d.question,
    branches = d.branches as SlideIssueTreeBranch[],
    highlightBranch = props.branches ? -1 : d.highlightBranch,
    statusLabels = d.statusLabels,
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
  const br = branches.slice(0, 4)

  return (
    <Slide chrome={chrome} animate={animate} className={className}>
      <div className="sit-tree">
        <p className="sit-root">
          {questionLabel && <span className="sit-root-l">{questionLabel}</span>}
          <span className="sit-root-t">{question}</span>
        </p>
        {br.length > 0 && (
          <ol className="sit-branches" aria-label="Sub-questions">
            {br.map((b, i) => {
              const hyps = (b.hypotheses ?? []).slice(0, 3)
              return (
                <li key={i} className="sit-branch" data-hi={i === highlightBranch ? "" : undefined} style={{ "--i": i } as React.CSSProperties}>
                  <span className="sit-q">{b.question}</span>
                  {hyps.length > 0 && (
                    <ul className="sit-hyps" aria-label={`Hypotheses for: ${b.question}`}>
                      {hyps.map((h, j) => (
                        <li key={j} className="sit-hyp" data-s={h.status} style={{ "--j": j } as React.CSSProperties}>
                          <span className="sit-hyp-t">
                            {h.text}
                            {h.assumption && <span className="sit-assume">assumption</span>}
                          </span>
                          {h.status && (
                            <span className="sit-st">
                              <StatusShape status={h.status} />
                              {statusLabels[h.status] ?? h.status}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </Slide>
  )
}

export default SlideIssueTree
