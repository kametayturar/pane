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
  /** Section labels for the pill tracker, e.g. ["A Starting point", "B Growth levers"]. */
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

export type SlideCoverGraphic = "bars" | "tiles"

export type SlideCoverProps = SlideChromeProps & {
  /** Small line above the title, in the warm colour. */
  kicker?: string
  /** The title as up to three lines (an array, or one string split at "\n"). The last line is set in the accent
   *  unless `titleKey` names another phrase. */
  title?: string | string[]
  /** Up to two plain chips under the title, e.g. the status and the month. */
  chips?: string[]
  /** A short line at the bottom left, e.g. who the deck is for or how to read the figures. */
  note?: string
  /** Hero graphic inside the rings: rising bars (growth) or a grid of tiles (a network of places). */
  graphic?: SlideCoverGraphic
  /** Build the graphic once when the slide first appears. Default true. */
  animate?: boolean
  className?: string
}

export const DEFAULT_SLIDE_COVER = {
  kicker: "Northwind Home · Five-year plan FY27–FY31",
  title: ["Northwind Home:", "from $1.2B to $2B,", "store by store"],
  chips: ["Draft for discussion", "December 2026"],
  note: "Prepared for the Northwind board. Figures marked assumption are illustrative.",
  graphic: "bars",
} satisfies SlideCoverProps

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.slcv {
  --sl-ink: #0f1419; --sl-paper: #fff; --sl-accent: var(--pane-accent, #0060e2); --sl-warm: #a8742c;
  --sl-g1: #4a5260; --sl-g2: #8a919c; --sl-g3: #e4e7eb; --sl-tint: #eef3fb;
  --sl-accent-on-ink: color-mix(in oklab, var(--sl-accent) 70%, #fff);
  --sl-warm-on-ink: color-mix(in oklab, var(--sl-warm) 82%, #fff);
  --sl-ease: cubic-bezier(.22, 1, .36, 1);
  --sl-font: var(--pane-font, -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, ui-sans-serif, system-ui, sans-serif);
  position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; container-type: inline-size;
  background: var(--sl-ink); color: #fff; text-align: left;
}
html[data-style="mono"] .slcv { --sl-accent: var(--sl-ink); --sl-warm: var(--sl-ink); --sl-accent-on-ink: #fff; --sl-warm-on-ink: rgb(255 255 255 / .72) }
.slcv *, .slcv *::before, .slcv *::after { box-sizing: border-box }
:where(.slcv) h1, :where(.slcv) p, :where(.slcv) ul, :where(.slcv) li { margin: 0; padding: 0; list-style: none }

/* The fixed 1920×1080 canvas, scaled to the container width */
.slcv-canvas {
  position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0;
  transform: scale(var(--slcv-s, .25));
  font: 400 26px/1.4 var(--sl-font); letter-spacing: -.005em; -webkit-font-smoothing: antialiased;
}

.slcv-copy { position: absolute; left: 96px; top: 0; bottom: 0; width: 980px; display: flex; flex-direction: column; justify-content: center; gap: 0 }
.slcv-kicker { font-size: 26px; font-weight: 600; color: var(--sl-warm-on-ink); letter-spacing: 0 }
.slcv-title { margin-top: 36px; font-size: 92px; line-height: 1.04; font-weight: 700; letter-spacing: -.03em; color: #fff }
.slcv-title span { display: block; white-space: nowrap }
.slcv-title:not([data-key]) span:last-child, .slcv-key { color: var(--sl-accent-on-ink) }
.slcv-key { font: inherit }
.slcv-chips { display: flex; gap: 16px; margin-top: 56px }
.slcv-chip { display: inline-flex; align-items: center; height: 52px; padding: 0 24px; border-radius: 999px; font-size: 22px; font-weight: 500; color: rgb(255 255 255 / .82); box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / .28) }
.slcv-note { position: absolute; left: 96px; bottom: 72px; width: 900px; font-size: 22px; color: rgb(255 255 255 / .56) }

.slcv-art { position: absolute; left: 1010px; top: 90px; width: 900px; height: 900px }
.slcv-art svg { display: block; width: 100%; height: 100%; overflow: visible }
.slcv-ring { fill: none; stroke: rgb(255 255 255 / .16); stroke-width: 1.5px }
.slcv[data-arm]:not([data-built]) .slcv-ring { stroke-dasharray: 1; stroke-dashoffset: 0 }
.slcv-ring[data-i="0"] { stroke: rgb(255 255 255 / .26) }
.slcv-base { stroke: rgb(255 255 255 / .34); stroke-width: 2px }
.slcv-bar, .slcv-tile { transform-box: fill-box; transform-origin: 50% 100% }
.slcv-tile { transform-origin: 50% 50% }
.slcv-hi { fill: var(--sl-accent-on-ink) }

/* Build once: armed before the first paint, played when the slide is first seen */
.slcv[data-arm]:not([data-play]) .slcv-ring { stroke-dashoffset: 1 }
.slcv[data-arm]:not([data-play]) .slcv-bar { transform: scaleY(0) }
.slcv[data-arm]:not([data-play]) .slcv-tile { opacity: 0; transform: scale(.4) }
.slcv[data-arm]:not([data-play]) .slcv-dot { opacity: 0 }
.slcv[data-play] .slcv-ring { transition: stroke-dashoffset 1.2s var(--sl-ease) calc(var(--i) * 90ms) }
.slcv[data-play] .slcv-bar { transition: transform .9s var(--sl-ease) calc(380ms + var(--i) * 70ms) }
.slcv[data-play] .slcv-tile { transition: opacity .5s var(--sl-ease) calc(380ms + var(--i) * 26ms), transform .6s var(--sl-ease) calc(380ms + var(--i) * 26ms) }
.slcv[data-play] .slcv-dot { transition: opacity .4s var(--sl-ease) 1.1s }
@media (prefers-reduced-motion: reduce) { .slcv .slcv-ring, .slcv .slcv-bar, .slcv .slcv-tile, .slcv .slcv-dot { transition: none !important } }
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

/** Bars or tiles inside thin concentric rings, drawn on a 960 × 960 grid. Shared look with the closing slide. */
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

function HeroArt({ graphic }: { graphic: SlideCoverGraphic }) {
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
        <circle key={r} className="slcv-ring" data-i={i} cx={480} cy={480} r={r} pathLength={1} style={{ ["--i" as string]: i }} />
      ))}
      {graphic === "bars" ? (
        <g>
          {BARS.map((h, i) => {
            const w = 50, gap = 22, x0 = 480 - (BARS.length * (w + gap) - gap) / 2
            const hi = i === BARS.length - 1
            return (
              <rect
                key={i}
                className={cn("slcv-bar", hi && "slcv-hi")}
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
          <line className="slcv-base" x1={200} x2={760} y1={681} y2={681} />
          <circle className="slcv-dot slcv-hi" cx={696} cy={228} r={9} />
        </g>
      ) : (
        <g>
          {tiles.map((t) => (
            <rect
              key={t.i}
              className={cn("slcv-tile", t.hi && "slcv-hi")}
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
 * Slide Cover – the first page of a consulting deck.
 *
 * A dark full-bleed page on the Pane slide system: a kicker line in the warm colour, a three-line title whose last
 * line is in the accent, two plain chips (the status and the month) and, on the right, an original abstract hero
 * graphic inside thin concentric rings: rising bars or a grid of tiles. The first time the slide appears the rings
 * draw and the bars rise, once; reduced motion, `animate={false}` or a `[data-slide-still]` ancestor (deck
 * thumbnails) show the finished page.
 *
 * ```tsx
 * <SlideCover
 *   kicker="Five-year plan FY27–FY31"
 *   title={["Northwind Home:", "from $1.2B to $2B,", "store by store"]}
 *   chips={["Draft for discussion", "December 2026"]}
 *   graphic="bars"
 * />
 * ```
 *
 * The slide is drawn on a fixed 1920×1080 canvas and scaled to the width of its container with a ResizeObserver,
 * so it looks the same in a gallery tile, a deck and a screenshot. Every word is plain data
 * (`DEFAULT_SLIDE_COVER`); the shared chrome props are accepted so a deck can pass them to every slide alike.
 */
export function SlideCover({
  kicker = DEFAULT_SLIDE_COVER.kicker,
  title = DEFAULT_SLIDE_COVER.title,
  chips = DEFAULT_SLIDE_COVER.chips,
  note = DEFAULT_SLIDE_COVER.note,
  graphic = DEFAULT_SLIDE_COVER.graphic,
  titleKey,
  animate = true,
  className,
}: SlideCoverProps) {
  const ref = React.useRef<HTMLElement>(null)
  useFit(ref, "--slcv-s")
  useBuild(ref, animate)
  const lines = (Array.isArray(title) ? title : title.split("\n")).slice(0, 3)

  return (
    <section ref={ref} className={cn("slcv", className)} aria-roledescription="slide" aria-label={lines.join(" ")}>
      <style href="slide-cover" precedence="default">{CSS}</style>
      <div className="slcv-canvas">
        <div className="slcv-copy">
          {kicker ? <p className="slcv-kicker">{kicker}</p> : null}
          <h1 className="slcv-title" data-key={titleKey ? "" : undefined}>
            {lines.map((l, i) => (
              <span key={i}>
                <KeyPhrase text={l} mark={titleKey} className="slcv-key" />
              </span>
            ))}
          </h1>
          {chips.length ? (
            <ul className="slcv-chips">
              {chips.slice(0, 2).map((c) => (
                <li key={c} className="slcv-chip">{c}</li>
              ))}
            </ul>
          ) : null}
        </div>
        {note ? <p className="slcv-note">{note}</p> : null}
        <div className="slcv-art">
          <HeroArt graphic={graphic} />
        </div>
      </div>
    </section>
  )
}

export default SlideCover
