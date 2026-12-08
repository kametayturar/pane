"use client"

/**
 * Kinetic Type – lines of display type that slam in on a beat, the way a launch film sets its words.
 *
 * Each line rises out of its own mask on its start time and settles; while it settles it stretches from
 * condensed to its final width along the font's `wdth` axis, or, when the font has no width axis, it opens up
 * through letter-spacing instead. One word can carry the accent and a line can be set in the second tone (the
 * quieter ink), so a pair reads "statement / consequence". Lines can drop back into their masks at `out`.
 *
 * ## One clock, two homes
 *
 * Everything on screen is a pure function of one number, `time` in seconds.
 *
 * - **Browser (live):** leave `time` out. The piece runs its own clock (one requestAnimationFrame loop that stops
 *   when paused, off screen or in a hidden tab) and shows a small transport: play / pause, a scrubber and the
 *   time. `controls={false}` hides it.
 * - **Remotion (frame-accurate):** pass `time={frame / fps}` from `useCurrentFrame()`. Then there is no internal
 *   timer, no transport and no state that depends on wall-clock time, so the same `time` always renders the same
 *   frame. Set `stretch` explicitly in Remotion ("width" for a variable font with a `wdth` axis, otherwise
 *   "tracking"): "auto" measures the font once after mount.
 *
 * ```tsx
 * <KineticType lines={[{ text: "Fast moves," }, { text: "long holds.", tone: "second", accent: "holds." }]} />
 *
 * // Remotion
 * const frame = useCurrentFrame(); const { fps } = useVideoConfig()
 * <KineticType time={frame / fps} lines={LINES} beat={0.5} stretch="width" size={220} />
 * ```
 *
 * Reduced motion shows the final state (every line landed) and does not autoplay.
 */

import * as React from "react"
import { Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type KineticLine = {
  /** The words of the line. */
  text: string
  /** Start time in seconds. Default: `start + index × beat`. */
  at?: number
  /** One word (or phrase) of this line drawn in the accent colour. */
  accent?: string
  /** "first" is the main ink; "second" is the quieter ink for the second half of a pair. Default "first". */
  tone?: "first" | "second"
  /** Time in seconds when this line drops back into its mask. Default: the piece's `out`. */
  out?: number
}

export type KineticTypeProps = {
  lines?: KineticLine[]
  /** Seconds per beat. 0.5 = 120 bpm (30 frames at 60 fps). */
  beat?: number
  /** Start of the first line in seconds, when lines have no `at`. */
  start?: number
  /** When every line drops back into its mask (seconds). Leave out to hold. */
  out?: number
  align?: "start" | "center" | "end"
  /** "auto" uses the font's `wdth` axis when it has one and letter-spacing when not. */
  stretch?: "auto" | "width" | "tracking" | "none"
  /** Width-axis range for the settle, condensed → final. Default [75, 112]. */
  width?: [number, number]
  /** Font size in px. Default: the largest size (up to `maxSize`) at which the widest line fits the container. */
  size?: number
  /** Upper bound for the fitted size in px. Default 132. */
  maxSize?: number
  /** Font weight. Default 650. */
  weight?: number
  /** A font stack for the lines, e.g. `"Mona Sans", Inter, sans-serif`. */
  font?: string
  /** Seconds for one settle (the width / tracking move). Default 0.4 (24 frames at 60 fps). */
  settle?: number

  /** Controlled time in seconds. When set there is no internal clock (use `frame / fps` in Remotion). */
  time?: number
  /** Length of the live loop in seconds. Default: last line + 2 s hold. */
  duration?: number
  /** Live mode: start playing on mount. Default true (never under reduced motion). */
  autoPlay?: boolean
  /** Live mode: loop. Default true. */
  loop?: boolean
  /** Live mode: show the transport. Default true. */
  controls?: boolean
  /** Names the piece for screen readers. Default: the lines joined. */
  label?: string
  className?: string
}

export const DEFAULT_KINETIC_TYPE = {
  lines: [
    { text: "Your agents did the work." },
    { text: "Nobody saw it.", tone: "second" },
    { text: "Show the receipts.", accent: "receipts." },
  ] as KineticLine[],
  beat: 0.5,
  start: 0.25,
  align: "start" as const,
  stretch: "auto" as const,
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.knt {
  --knt-ink: #000;
  --knt-surface: #fff;
  --knt-accent: var(--pane-accent, #0060e2);
  --knt-t1: color-mix(in oklab, var(--knt-ink) 90%, transparent);
  --knt-t2: color-mix(in oklab, var(--knt-ink) 61%, transparent);
  --knt-t3: color-mix(in oklab, var(--knt-ink) 45%, transparent);
  --knt-t4: color-mix(in oklab, var(--knt-ink) 27%, transparent);
  --knt-fill: color-mix(in oklab, var(--knt-ink) 6%, transparent);
  --knt-line: color-mix(in oklab, var(--knt-ink) 8%, transparent);
  --knt-second: color-mix(in oklab, var(--knt-ink) 40%, transparent);
  --knt-ease: cubic-bezier(.22, 1, .36, 1);
  --knt-display: var(--knt-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif));
  --knt-track: -.035em;
  container-type: inline-size;
  font: 13px/20px Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  color: var(--knt-t1); -webkit-font-smoothing: antialiased; text-align: left;
  display: flex; flex-direction: column; gap: 20px; min-width: 0;
}
:is(.dark, [data-theme="dark"]) .knt {
  --knt-ink: #fff; --knt-surface: #1c1c1e; --knt-accent: var(--pane-accent, #4d8dff);
  --knt-second: color-mix(in oklab, var(--knt-ink) 42%, transparent);
  --knt-line: color-mix(in oklab, var(--knt-ink) 12%, transparent);
}
html[data-style="mono"] .knt {
  --knt-ink: #000; --knt-accent: #000; --knt-display: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
  --knt-track: -.06em; --knt-ease: cubic-bezier(.2, .9, .1, 1);
  --knt-line: color-mix(in oklab, var(--knt-ink) 14%, transparent);
}
html[data-style="mono"].dark .knt { --knt-ink: #fff; --knt-accent: #fff }
/* Mono has one ink: the accent word is underlined instead of coloured */
html[data-style="mono"] .knt-accent { text-decoration: underline; text-decoration-thickness: .06em; text-underline-offset: .1em }
html[data-style="glass"] .knt {
  --knt-ink: var(--pane-ink); --knt-accent: var(--pane-accent); --knt-ease: var(--pane-ease);
  --knt-t1: var(--pane-t1); --knt-t2: var(--pane-t2); --knt-t3: var(--pane-t3); --knt-t4: var(--pane-t4);
  --knt-second: color-mix(in oklab, var(--pane-ink) 52%, transparent);
  --knt-line: color-mix(in oklab, var(--pane-ink) 14%, transparent);
}

.knt *, .knt *::before, .knt *::after { box-sizing: border-box }
:where(.knt) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; -webkit-tap-highlight-color: transparent }
.knt-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }

.knt-stage { display: flex; flex-direction: column; min-width: 0 }
.knt[data-align="center"] .knt-stage { align-items: center; text-align: center }
.knt[data-align="end"] .knt-stage { align-items: flex-end; text-align: right }

/* The mask box is padded so descenders and the accent tail are never clipped; the negative margin gives the
   space back so the line box is exactly 0.98em. */
.knt-line {
  font-family: var(--knt-display); font-size: var(--knt-size, clamp(28px, 7cqw, 120px));
  font-weight: var(--knt-weight, 650); line-height: 0; max-width: 100%;
}
.knt-mask { display: inline-block; vertical-align: top; overflow: hidden; max-width: calc(100% + .18em);
  padding: .14em .12em .24em .06em; margin: -.14em -.12em -.24em -.06em }
.knt-words { display: block; line-height: .98; white-space: nowrap; color: var(--knt-t1);
  letter-spacing: var(--knt-track); will-change: transform }
.knt-line[data-tone="second"] .knt-words { color: var(--knt-second) }
.knt-accent { color: var(--knt-accent) }
.knt[data-wrap] .knt-words { white-space: normal; text-wrap: balance }

/* Transport (live mode only) */
.knt-bar { display: flex; align-items: center; gap: 10px; min-width: 0 }
.knt-play { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--knt-t2); flex: none;
  transition: background-color .16s var(--knt-ease), color .16s var(--knt-ease) }
.knt-play:hover { background: var(--knt-fill); color: var(--knt-t1) }
.knt-play:focus-visible, .knt-range:focus-visible { outline: 2px solid var(--knt-accent); outline-offset: 2px }
.knt-play svg { width: 14px; height: 14px }
.knt-range { flex: 1; min-width: 0; height: 20px; margin: 0; background: transparent; appearance: none; -webkit-appearance: none; cursor: pointer; border-radius: 4px }
.knt-range::-webkit-slider-runnable-track { height: 2px; border-radius: 2px;
  background: linear-gradient(to right, var(--knt-t2) var(--knt-p), var(--knt-line) var(--knt-p)) }
.knt-range::-moz-range-track { height: 2px; border-radius: 2px; background: var(--knt-line) }
.knt-range::-moz-range-progress { height: 2px; background: var(--knt-t2) }
.knt-range::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; margin-top: -5px; border-radius: 50%;
  background: var(--knt-surface); box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2) }
.knt-range::-moz-range-thumb { width: 12px; height: 12px; border: 0; border-radius: 50%; background: var(--knt-surface); box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2) }
.knt-clock { font: 12px/16px "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; color: var(--knt-t3); font-variant-numeric: tabular-nums; flex: none }
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .knt { --knt-ink: #000; --knt-surface: #fff; --knt-accent: #111; --knt-ease: cubic-bezier(.2, .9, .1, 1); --knt-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .knt { --knt-ink: #fff; --knt-surface: #0a0a0a; --knt-accent: #f2f2f2; --knt-ease: cubic-bezier(.2, .9, .1, 1); --knt-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .knt { --knt-ink: var(--pane-ink); --knt-surface: var(--pane-solid); --knt-accent: var(--pane-accent); --knt-ease: var(--pane-ease); --knt-font: var(--pane-font) }
html[data-style="glass"] .knt { --knt-t1: var(--pane-t1); --knt-t2: var(--pane-t2); --knt-t3: var(--pane-t3); --knt-t4: var(--pane-t4) }
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                Motion maths                                */
/* -------------------------------------------------------------------------- */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** A critically damped "slam": lands fast with no float. Reaches ~99% at `dur` seconds. */
function slam(t: number, dur: number) {
  if (t <= 0) return 0
  const w = 6.6 / dur
  return Math.min(1, 1 - (1 + w * t) * Math.exp(-w * t))
}

const easeIn = (p: number) => clamp01(p) ** 3

/** Where every line starts, in seconds. */
function lineStarts(lines: KineticLine[], start: number, beat: number) {
  return lines.map((l, i) => l.at ?? start + i * beat)
}

/* -------------------------------------------------------------------------- */
/*                                   Clock                                    */
/* -------------------------------------------------------------------------- */

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia?.("(prefers-reduced-motion: reduce)")
      m?.addEventListener("change", cb)
      return () => m?.removeEventListener("change", cb)
    },
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
    () => false,
  )
}

/** Live clock: one rAF loop while playing and visible. Returns nothing time-based when `time` is controlled. */
function useLiveClock(opts: { enabled: boolean; duration: number; autoPlay: boolean; loop: boolean; still: number; root: React.RefObject<HTMLElement | null> }) {
  const reduced = usePrefersReducedMotion()
  const [t, setT] = React.useState(() => (opts.autoPlay ? 0 : opts.still))
  const [playing, setPlaying] = React.useState(false)
  const [visible, setVisible] = React.useState(true)
  const tRef = React.useRef(t)
  tRef.current = t

  // Autoplay once mounted (never under reduced motion, which shows the still frame instead).
  React.useEffect(() => {
    if (!opts.enabled) return
    if (reduced) {
      setPlaying(false)
      setT(opts.still)
    } else if (opts.autoPlay) setPlaying(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.enabled, reduced])

  React.useEffect(() => {
    const el = opts.root.current
    if (!opts.enabled || !el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [opts.enabled, opts.root])

  React.useEffect(() => {
    if (!opts.enabled || !playing || !visible) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (document.hidden) {
        raf = requestAnimationFrame(tick)
        return
      }
      let next = tRef.current + dt
      if (next >= opts.duration) {
        if (opts.loop) next = next % opts.duration
        else {
          next = opts.duration
          setPlaying(false)
        }
      }
      tRef.current = next
      setT(next)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [opts.enabled, playing, visible, opts.duration, opts.loop])

  const seek = React.useCallback((v: number) => {
    tRef.current = v
    setT(v)
  }, [])
  return { t, playing, setPlaying, seek }
}

function Transport({ t, duration, playing, onPlay, onSeek, label }: { t: number; duration: number; playing: boolean; onPlay: () => void; onSeek: (v: number) => void; label: string }) {
  return (
    <div className="knt-bar">
      <button type="button" className="knt-play" onClick={onPlay} aria-label={playing ? `Pause ${label}` : `Play ${label}`}>
        {playing ? <Pause aria-hidden strokeWidth={1.75} /> : <Play aria-hidden strokeWidth={1.75} />}
      </button>
      <input
        className="knt-range"
        type="range"
        min={0}
        max={duration}
        step={1 / 60}
        value={Math.min(t, duration)}
        aria-label={`Time in ${label}`}
        aria-valuetext={`${t.toFixed(2)} seconds of ${duration.toFixed(2)}`}
        style={{ "--knt-p": `${(Math.min(t, duration) / duration) * 100}%` } as React.CSSProperties}
        onChange={(e) => onSeek(Number(e.currentTarget.value))}
      />
      <span className="knt-clock" aria-hidden>
        {t.toFixed(2)} s
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                            Width-axis detection                            */
/* -------------------------------------------------------------------------- */

const axisCache = new Map<string, boolean>()

/** True when the font has a working `wdth` axis: the same text measures differently at 75 and 125. */
function useHasWidthAxis(root: React.RefObject<HTMLElement | null>, enabled: boolean, weight: number, font?: string) {
  const [has, setHas] = React.useState<boolean | null>(null)
  React.useLayoutEffect(() => {
    if (!enabled || !root.current) return
    const probeStyle = getComputedStyle(root.current.querySelector(".knt-line") ?? root.current)
    const family = probeStyle.fontFamily
    const key = `${family}|${weight}|${font ?? ""}`
    let alive = true
    const measure = () => {
      if (!alive) return
      if (axisCache.has(key)) return setHas(axisCache.get(key)!)
      const probe = document.createElement("span")
      probe.textContent = "Wide condensed"
      Object.assign(probe.style, { position: "absolute", visibility: "hidden", whiteSpace: "nowrap", fontFamily: family, fontSize: "100px", fontWeight: String(weight) })
      document.body.appendChild(probe)
      probe.style.fontVariationSettings = `"wdth" 75`
      const a = probe.getBoundingClientRect().width
      probe.style.fontVariationSettings = `"wdth" 125`
      const b = probe.getBoundingClientRect().width
      probe.remove()
      const ok = Math.abs(b - a) / Math.max(1, a) > 0.04
      axisCache.set(key, ok)
      setHas(ok)
    }
    measure()
    // Fonts may arrive later: measure again once they have loaded.
    document.fonts?.ready.then(() => {
      axisCache.delete(key)
      measure()
    })
    return () => {
      alive = false
    }
  }, [enabled, root, weight, font])
  return has
}


/* -------------------------------------------------------------------------- */
/*                                  Fit size                                  */
/* -------------------------------------------------------------------------- */

/**
 * The largest font size at which the widest line, in its settled state, fits the container. Measured on hidden
 * probes at 100px, again when fonts load and when the container resizes. Below `min` the lines wrap instead.
 */
function useFitSize(root: React.RefObject<HTMLElement | null>, enabled: boolean, texts: string[], settled: React.CSSProperties, max: number, min = 30) {
  const [fit, setFit] = React.useState<{ size: number; wrap: boolean } | null>(null)
  const key = texts.join("\n") + JSON.stringify(settled)
  React.useLayoutEffect(() => {
    const el = root.current
    if (!enabled || !el) return
    let alive = true
    const measure = () => {
      if (!alive) return
      const line = el.querySelector(".knt-line") as HTMLElement | null
      if (!line) return
      const cs = getComputedStyle(line)
      const width = el.clientWidth
      let widest = 0
      for (const text of texts) {
        const probe = document.createElement("span")
        probe.textContent = text
        Object.assign(probe.style, { position: "absolute", visibility: "hidden", whiteSpace: "nowrap", fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, fontSize: "100px" }, settled)
        if (!settled.letterSpacing) probe.style.letterSpacing = getComputedStyle(el).getPropertyValue("--knt-track") || "-.035em"
        document.body.appendChild(probe)
        widest = Math.max(widest, probe.getBoundingClientRect().width)
        probe.remove()
      }
      if (!widest || !width) return
      // Leave room for the mask's side padding.
      const size = Math.floor(((width * 0.97) / widest) * 100)
      setFit(size < min ? { size: min, wrap: true } : { size: Math.min(max, size), wrap: false })
    }
    measure()
    document.fonts?.ready.then(measure)
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      alive = false
      ro.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, root, key, max, min])
  return fit
}

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

function renderWords(text: string, accent?: string) {
  if (!accent) return text
  const i = text.indexOf(accent)
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <span className="knt-accent">{accent}</span>
      {text.slice(i + accent.length)}
    </>
  )
}

/**
 * Kinetic Type: lines of display type that slam in on a beat, rising out of a mask and opening from condensed to
 * wide. Everything on screen is a function of `time` (seconds): leave it out to play live with a transport, or pass
 * `time={frame / fps}` in Remotion for frame-accurate renders (then set `stretch` explicitly).
 *
 * ```tsx
 * <KineticType lines={[{ text: "Fast moves," }, { text: "long holds.", tone: "second", accent: "holds." }]} />
 * ```
 */
export function KineticType({
  lines = DEFAULT_KINETIC_TYPE.lines,
  beat = DEFAULT_KINETIC_TYPE.beat,
  start = DEFAULT_KINETIC_TYPE.start,
  out,
  align = DEFAULT_KINETIC_TYPE.align,
  stretch = DEFAULT_KINETIC_TYPE.stretch,
  width = [75, 112],
  size,
  maxSize = 132,
  weight = 650,
  font,
  settle = 0.4,
  time,
  duration,
  autoPlay = true,
  loop = true,
  controls = true,
  label,
  className,
}: KineticTypeProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const controlled = time !== undefined
  const starts = lineStarts(lines, start, beat)
  const lastLand = Math.max(0, ...starts) + settle
  const length = duration ?? lastLand + 2
  // The still frame: every line landed (and not yet dropped back).
  const still = Math.min(length, lastLand + 0.05)
  const clock = useLiveClock({ enabled: !controlled, duration: length, autoPlay, loop, still, root })
  const t = controlled ? time : clock.t

  const detected = useHasWidthAxis(root, stretch === "auto", weight, font)
  const mode = stretch === "auto" ? (detected ? "width" : "tracking") : stretch
  const name = label ?? lines.map((l) => l.text).join(" ")
  const settled: React.CSSProperties =
    mode === "width" ? { fontVariationSettings: `"wdth" ${width[1]}` } : {}
  const fit = useFitSize(root, size === undefined, lines.map((l) => l.text), settled, maxSize)
  const fontSize = size ?? fit?.size

  return (
    <div
      ref={root}
      className={cn("knt", className)}
      data-align={align}
      data-stretch={mode}
      data-wrap={fit?.wrap && size === undefined ? "" : undefined}
      style={{ ...(font ? { "--knt-font": font } : null), ...(fontSize ? { "--knt-size": `${fontSize}px` } : null), "--knt-weight": weight } as React.CSSProperties}
    >
      <div className="knt-stage" role="img" aria-label={name}>
        {lines.map((line, i) => {
          const u = t - starts[i]
          // Rise out of the mask: 9 frames at 60 fps, a stiff slam.
          const up = slam(u, 0.15)
          const settleP = slam(u, settle)
          const dropAt = line.out ?? out
          const drop = dropAt === undefined ? 0 : easeIn((t - dropAt) / (8 / 60)) * 1.1
          const y = (1 - up) * 1.04 + drop
          const style: React.CSSProperties = {
            transform: `translate3d(0, ${y.toFixed(4)}em, 0)`,
            visibility: u < 0 ? "hidden" : "visible",
          }
          if (mode === "width") {
            const w = width[0] + (width[1] - width[0]) * settleP
            style.fontVariationSettings = `"wdth" ${w.toFixed(2)}`
          } else if (mode === "tracking") {
            // Lands tight and opens to the line's own tracking.
            style.letterSpacing = `calc(var(--knt-track) + ${((settleP - 1) * 0.07).toFixed(4)}em)`
          }
          return (
            <div key={i} className="knt-line" data-tone={line.tone ?? "first"} aria-hidden>
              <span className="knt-mask">
                <span className="knt-words" style={style}>
                  {renderWords(line.text, line.accent)}
                </span>
              </span>
            </div>
          )
        })}
      </div>
      {!controlled && controls && (
        <Transport
          t={clock.t}
          duration={length}
          playing={clock.playing}
          label="kinetic type"
          onPlay={() => {
            if (!clock.playing && clock.t >= length - 1e-3) clock.seek(0)
            clock.setPlaying(!clock.playing)
          }}
          onSeek={(v) => {
            clock.setPlaying(false)
            clock.seek(v)
          }}
        />
      )}
      <style href="knt" precedence="default">
        {CSS}
      </style>
    </div>
  )
}

export default KineticType
