"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

/** Props every Pane slide accepts, so a deck can hand the same chrome to all of them. */
export type SlideChromeProps = {
  /** Active section, by its label or its letter ("B"). */
  section?: string
  /** Section labels for the pill tracker. */
  sections?: string[]
  /** One-sentence takeaway; `accent` names a phrase inside `text` to set in the accent. */
  takeaway?: string | { text: string; accent?: string }
  /** Source line for the footer. */
  source?: string
  /** Page number for the footer. */
  page?: number | string
  /** A phrase inside a plain-string `takeaway` to set in the accent (same as `{ text, accent }`). */
  takeawayKey?: string
  /** A phrase inside the title to set in the accent. */
  titleKey?: string
  /** Build once when the slide first appears. Default true. */
  animate?: boolean
}

export type SlideClosingGraphic = "bars" | "tiles"

export type SlideClosingProps = SlideChromeProps & {
  /** Small line at the top, in the warm colour. */
  kicker?: string
  /** The large first line. */
  title?: string
  /** The second line, in the accent. */
  subtitle?: string
  /** Optional contact line under the title. */
  contact?: string
  /** The cover's hero graphic, cropped at the right edge. */
  graphic?: SlideClosingGraphic
  /** Draw the rings once when the slide first appears. Default true. */
  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_CLOSING = {
  kicker: "Northwind Home · Five-year plan FY27–FY31",
  title: "Thank you",
  subtitle: "Questions",
  contact: "Northwind strategy team · strategy@northwind.example",
  graphic: "bars",
} satisfies SlideClosingProps

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.slcl {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-warm: #a8742c;
  --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-accent-on-ink: color-mix(in oklab, var(--sl-accent) 70%, #fff);
  --sl-warm-on-ink: color-mix(in oklab, var(--sl-warm) 82%, #fff);
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; container-type: inline-size;
  background: var(--sl-ink); color: #fff; text-align: left;
}
html[data-style="mono"] .slcl { --sl-accent: var(--sl-ink); --sl-warm: var(--sl-ink); --sl-accent-on-ink: #fff; --sl-warm-on-ink: rgb(255 255 255 / .72) }
.slcl *, .slcl *::before, .slcl *::after { box-sizing: border-box }
:where(.slcl) h2, :where(.slcl) p { margin: 0; padding: 0 }

.slcl-canvas {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--slcl-s, .25));
  font: 400 26px/1.4 var(--sl-font); letter-spacing: -.005em; -webkit-font-smoothing: antialiased;
}
.slcl-kicker { position: absolute; left: 96px; top: 80px; font-size: 26px; font-weight: 600; color: var(--sl-warm-on-ink) }
.slcl-copy { position: absolute; left: 96px; top: 0; bottom: 0; width: 1100px; display: flex; flex-direction: column; justify-content: center }
.slcl-title { font-size: 168px; line-height: 1; font-weight: 700; letter-spacing: -.04em; color: #fff }
.slcl-title span { display: block; white-space: nowrap }
.slcl-title span + span { margin-top: 12px; color: var(--sl-accent-on-ink) }
.slcl-key { font: inherit; color: var(--sl-accent-on-ink) }
.slcl-contact { margin-top: 64px; font-size: 28px; color: rgb(255 255 255 / .64) }
.slcl-page { position: absolute; right: 96px; bottom: 56px; font-size: 20px; color: rgb(255 255 255 / .4); font-variant-numeric: tabular-nums }

/* The cover's graphic, larger and cut by the right edge */
.slcl-art { position: absolute; left: 1080px; top: -40px; width: 1160px; height: 1160px }
.slcl-art svg { display: block; width: 100%; height: 100%; overflow: visible }
.slcl-ring { fill: none; stroke: rgb(255 255 255 / .16); stroke-width: 1.5px }
.slcl[data-arm]:not([data-built]) .slcl-ring { stroke-dasharray: 1; stroke-dashoffset: 0 }
.slcl-ring[data-i="0"] { stroke: rgb(255 255 255 / .26) }
.slcl-base { stroke: rgb(255 255 255 / .34); stroke-width: 2px }
.slcl-bar, .slcl-tile { transform-box: fill-box; transform-origin: 50% 100% }
.slcl-tile { transform-origin: 50% 50% }
.slcl-hi { fill: var(--sl-accent-on-ink) }

.slcl[data-arm]:not([data-play]) .slcl-ring { stroke-dashoffset: 1 }
.slcl[data-arm]:not([data-play]) .slcl-bar { transform: scaleY(0) }
.slcl[data-arm]:not([data-play]) .slcl-tile { opacity: 0; transform: scale(.4) }
.slcl[data-arm]:not([data-play]) .slcl-dot { opacity: 0 }
.slcl[data-play] .slcl-ring { transition: stroke-dashoffset 1.2s var(--sl-ease) calc(var(--i) * 90ms) }
.slcl[data-play] .slcl-bar { transition: transform .9s var(--sl-ease) calc(380ms + var(--i) * 70ms) }
.slcl[data-play] .slcl-tile { transition: opacity .5s var(--sl-ease) calc(380ms + var(--i) * 26ms), transform .6s var(--sl-ease) calc(380ms + var(--i) * 26ms) }
.slcl[data-play] .slcl-dot { transition: opacity .4s var(--sl-ease) 1.1s }
@media (prefers-reduced-motion: reduce) { .slcl .slcl-ring, .slcl .slcl-bar, .slcl .slcl-tile, .slcl .slcl-dot { transition: none !important } }
`

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const REDUCED = "(prefers-reduced-motion: reduce)"

/** Writes the canvas scale (container width / 1920) to a CSS variable; no React re-render. */
function useFit(ref: React.RefObject<HTMLElement | null>, name: string) {
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const set = () => el.style.setProperty(name, String(el.clientWidth / 1920))
    set()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, name])
}

/** Arms the build before the first paint and plays it the first time the slide is on screen. */
function useBuild(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    if (window.matchMedia?.(REDUCED).matches || el.closest("[data-slide-still]")) return
    if (typeof IntersectionObserver === "undefined") return
    el.setAttribute("data-arm", "")
    let done = 0
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        void el.getBoundingClientRect()
        el.setAttribute("data-play", "")
        // Once drawn, drop the dash pattern: pathLength dashes can break into dots at small scales.
        done = window.setTimeout(() => el.setAttribute("data-built", ""), 1800)
      },
      { threshold: 0.25 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(done)
      el.removeAttribute("data-arm")
      el.removeAttribute("data-play")
      el.removeAttribute("data-built")
    }
  }, [ref, enabled])
}

/* -------------------------------------------------------------------------- */
/*                                 Hero graphic                               */
/* -------------------------------------------------------------------------- */

const RINGS = [150, 250, 350, 446]
const BARS = [96, 132, 168, 214, 262, 330, 418]

/** Bars or tiles inside thin concentric rings, drawn on a 960 × 960 grid. The same drawing as the cover, cropped here at the right edge. */
/** Sets `mark`, a phrase inside `text`, in the accent. */
function KeyPhrase({ text, mark, className }: { text: string; mark?: string; className: string }) {
  const i = mark ? text.indexOf(mark) : -1
  if (!mark || i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <b className={className}>{mark}</b>
      {text.slice(i + mark.length)}
    </>
  )
}

function HeroArt({ graphic }: { graphic: SlideClosingGraphic }) {
  const tiles = React.useMemo(() => {
    const out: { x: number; y: number; a: number; hi: boolean; i: number }[] = []
    const n = 8, size = 54, gap = 12, start = 480 - (n * (size + gap) - gap) / 2
    let i = 0
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const x = start + c * (size + gap), y = start + r * (size + gap)
        const cx = x + size / 2 - 480, cy = y + size / 2 - 480
        if (Math.hypot(cx, cy) > 300) continue
        const v = (c + (n - 1 - r)) / (2 * n - 2)
        const hi = (r === 1 && c >= 4 && c <= 5) || (r === 2 && c === 5) || (r === 2 && c === 6)
        out.push({ x, y, a: 0.06 + v * 0.3, hi, i: i++ })
      }
    return out
  }, [])

  return (
    <svg viewBox="0 0 960 960" aria-hidden="true">
      {RINGS.map((r, i) => (
        <circle key={r} className="slcl-ring" data-i={i} cx={480} cy={480} r={r} pathLength={1} style={{ ["--i" as string]: i }} />
      ))}
      {graphic === "bars" ? (
        <g>
          {BARS.map((h, i) => {
            const w = 50, gap = 22, x0 = 480 - (BARS.length * (w + gap) - gap) / 2
            const hi = i === BARS.length - 1
            return (
              <rect
                key={i}
                className={cn("slcl-bar", hi && "slcl-hi")}
                x={x0 + i * (w + gap)}
                y={680 - h}
                width={w}
                height={h}
                rx={3}
                fill={hi ? undefined : `rgb(255 255 255 / ${(0.12 + i * 0.035).toFixed(3)})`}
                style={{ ["--i" as string]: i }}
              />
            )
          })}
          <line className="slcl-base" x1={200} x2={760} y1={681} y2={681} />
          <circle className="slcl-dot slcl-hi" cx={696} cy={228} r={9} />
        </g>
      ) : (
        <g>
          {tiles.map((t) => (
            <rect
              key={t.i}
              className={cn("slcl-tile", t.hi && "slcl-hi")}
              x={t.x}
              y={t.y}
              width={54}
              height={54}
              rx={6}
              fill={t.hi ? undefined : `rgb(255 255 255 / ${t.a.toFixed(3)})`}
              style={{ ["--i" as string]: t.i }}
            />
          ))}
        </g>
      )}
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

/**
 * Slide Closing – the last page of a consulting deck.
 *
 * A dark full-bleed page on the Pane slide system: "Thank you" and "Questions" in large type, an optional contact
 * line, and the cover's hero graphic (rising bars or tiles inside thin concentric rings) cropped at the right edge
 * so the talk ends where it began. The rings draw once when the slide first appears; reduced motion,
 * `animate={false}` or a `[data-slide-still]` ancestor show the finished page.
 *
 * ```tsx
 * <SlideClosing title="Thank you" subtitle="Questions" contact="Northwind strategy team · strategy@northwind.example" />
 * ```
 *
 * Drawn on a fixed 1920×1080 canvas scaled to its container's width, so it matches every other Pane slide. Every
 * word is plain data (`DEFAULT_SLIDE_CLOSING`); the shared chrome props are accepted and `page` is shown quietly.
 */
export function SlideClosing({
  kicker = DEFAULT_SLIDE_CLOSING.kicker,
  title = DEFAULT_SLIDE_CLOSING.title,
  subtitle = DEFAULT_SLIDE_CLOSING.subtitle,
  contact = DEFAULT_SLIDE_CLOSING.contact,
  graphic = DEFAULT_SLIDE_CLOSING.graphic,
  page,
  titleKey,
  animate = true,
  className,
}: SlideClosingProps) {
  const ref = React.useRef<HTMLElement>(null)
  useFit(ref, "--slcl-s")
  useBuild(ref, animate)

  return (
    <section ref={ref} className={cn("slcl", className)} aria-roledescription="slide" aria-label={[title, subtitle].filter(Boolean).join(". ")}>
      <style href="slide-closing" precedence="default">{CSS}</style>
      <div className="slcl-canvas">
        <div className="slcl-art">
          <HeroArt graphic={graphic} />
        </div>
        {kicker ? <p className="slcl-kicker">{kicker}</p> : null}
        <div className="slcl-copy">
          <h2 className="slcl-title">
            <span>
              <KeyPhrase text={title} mark={titleKey} className="slcl-key" />
            </span>
            {subtitle ? <span>{subtitle}</span> : null}
          </h2>
          {contact ? <p className="slcl-contact">{contact}</p> : null}
        </div>
        {page != null && page !== "" ? <p className="slcl-page">{page}</p> : null}
      </div>
    </section>
  )
}

export default SlideClosing
