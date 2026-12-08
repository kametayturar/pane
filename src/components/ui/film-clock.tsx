"use client"

/**
 * Film Clock – one clock and one transport for several film pieces on a page.
 *
 * Every film piece (`KineticType`, `CursorCallout`, `SubtitleTrack`) is a pure function of one number, `time` in
 * seconds. Alone, a piece runs its own clock. Put two together (lines of type under subtitles, a cursor scene with
 * captions) and each would run its own loop and drift; this piece gives them one.
 *
 * - `useFilmClock({ duration, fps })` returns the clock: `time` (snapped to whole frames), `frame`, `playing`,
 *   `play / pause / toggle / seek / step`. Give it `stage`, a ref to the element that must be on screen for it to
 *   run. One requestAnimationFrame loop while playing; it stops when paused, scrolled off screen or in a hidden tab. Reduced
 *   motion does not autoplay and shows the `still` frame. Pass `time` (Remotion's `frame / fps`) and the clock is
 *   controlled: no loop runs and the same frame always renders the same way.
 * - `<FilmTransport clock={clock} />` is the control: play / pause, a frame-accurate scrubber and the timecode.
 *   Keys inside it: Space or K plays and pauses, ← and → step one frame, Shift + arrow steps one beat, Home and End
 *   jump to the ends.
 * - `<FilmClock duration={5}>{(time) => …}</FilmClock>` is both in one: a 16:9 stage that renders its children
 *   with the time, and the transport under it. With no children it shows the running timecode.
 *
 * ```tsx
 * const stage = React.useRef<HTMLDivElement>(null)
 * const clock = useFilmClock({ duration: 5, fps: 60, stage })
 * <div ref={stage}>
 *   <SubtitleTrack time={clock.time} srt={SRT} secondary="">
 *     <KineticType time={clock.time} lines={LINES} />
 *   </SubtitleTrack>
 * </div>
 * <FilmTransport clock={clock} />
 * ```
 */

import * as React from "react"
import { Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type FilmClockOptions = {
  /** Length of the scene in seconds. */
  duration: number
  /** Frames per second; time snaps to whole frames. Default 60. */
  fps?: number
  /** Seconds per beat, the Shift + arrow step. Default 0.5 (120 bpm). */
  beat?: number
  /** Start playing when on screen. Default true (never under reduced motion). */
  autoPlay?: boolean
  /** Start over at the end. Default true. */
  loop?: boolean
  /** The frame (in seconds) shown under reduced motion and before playing. Default: three quarters in. */
  still?: number
  /** Controlled time in seconds (`frame / fps` in Remotion). Then no loop runs and the controls do nothing. */
  time?: number
  /** The stage: the clock runs only while this element is on screen. */
  stage?: React.RefObject<HTMLElement | null>
}

export type FilmClock = {
  /** Seconds, snapped to whole frames. Pass this as `time` to every film piece. */
  time: number
  frame: number
  duration: number
  fps: number
  beat: number
  playing: boolean
  /** True when `time` was passed in (Remotion); the transport is then read-only. */
  controlled: boolean
  /** The user prefers reduced motion. */
  reduced: boolean
  play: () => void
  pause: () => void
  toggle: () => void
  /** Jumps to a time in seconds (snapped to a frame) and pauses. */
  seek: (seconds: number) => void
  /** Moves by whole frames and pauses. */
  step: (frames: number) => void
}

export type FilmTransportProps = {
  clock: FilmClock
  /** Names the scrubber for screen readers. Default "Scene time". */
  label?: string
  className?: string
}

export type FilmClockProps = Omit<FilmClockOptions, "duration" | "stage"> & {
  /** Length of the scene in seconds. Default 5. */
  duration?: number
  /** The scene: a function of the time in seconds (snapped to frames), or plain nodes. */
  children?: React.ReactNode | ((time: number) => React.ReactNode)
  /** Stage proportion. Default "16 / 9". */
  aspect?: string
  /** Show the transport. Default true. */
  controls?: boolean
  /** Names the stage for screen readers. Default "Scene". */
  label?: string
  className?: string
}

export const DEFAULT_FILM_CLOCK = {
  duration: 5,
  fps: 60,
  beat: 0.5,
  aspect: "16 / 9",
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.fck {
  --fck-ink: #000;
  --fck-surface: #fff;
  --fck-accent: var(--pane-accent, #0060e2);
  --fck-t1: color-mix(in oklab, var(--fck-ink) 88%, transparent);
  --fck-t2: color-mix(in oklab, var(--fck-ink) 61%, transparent);
  --fck-t3: color-mix(in oklab, var(--fck-ink) 45%, transparent);
  --fck-fill: color-mix(in oklab, var(--fck-ink) 6%, transparent);
  --fck-line: color-mix(in oklab, var(--fck-ink) 10%, transparent);
  --fck-ground: #f6f6f4;
  --fck-shadow: 0 0 0 .5px rgb(0 0 0 / .08), 0 1px 2px rgb(0 0 0 / .06), 0 16px 40px -18px rgb(0 0 0 / .24);
  --fck-thumb: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2);
  --fck-ease: cubic-bezier(.22, 1, .36, 1);
  --fck-radius: 14px;
  font: 13px/20px var(--fck-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif));
  color: var(--fck-t1); -webkit-font-smoothing: antialiased; text-align: left;
  display: flex; flex-direction: column; gap: 12px; min-width: 0;
}
:is(.dark, [data-theme="dark"]) .fck {
  --fck-ink: #fff; --fck-surface: #1c1c1e; --fck-accent: var(--pane-accent, #4d8dff); --fck-ground: #121316;
  --fck-line: color-mix(in oklab, var(--fck-ink) 14%, transparent);
  --fck-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px rgb(0 0 0 / .4), 0 16px 40px -18px rgb(0 0 0 / .7);
  --fck-thumb: 0 0 0 .5px rgb(0 0 0 / .4), 0 1px 3px rgb(0 0 0 / .5);
}
/* Mono: ink on paper, a 1px hairline, square corners, a monospaced face */
html[data-style="mono"] .fck { --fck-ink: #000; --fck-surface: #fff; --fck-accent: #000; --fck-ground: #fff; --fck-radius: 4px;
  --fck-shadow: 0 0 0 1px rgb(0 0 0 / .16); --fck-thumb: 0 0 0 1px #000;
  --fck-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; --fck-ease: cubic-bezier(.2, .9, .1, 1) }
html[data-style="mono"].dark .fck { --fck-ink: #fff; --fck-surface: #0a0a0a; --fck-accent: #fff; --fck-ground: #000;
  --fck-shadow: 0 0 0 1px rgb(255 255 255 / .18); --fck-thumb: 0 0 0 1px #fff }
/* Glass: the stage is a picture, so it keeps its own ground and takes the glass rim and depth; the transport reads the glass inks */
html[data-style="glass"] .fck {
  --fck-ink: var(--pane-ink); --fck-accent: var(--pane-accent); --fck-ease: var(--pane-ease); --fck-font: var(--pane-font);
  --fck-t1: var(--pane-t1); --fck-t2: var(--pane-t2); --fck-t3: var(--pane-t3);
  --fck-line: color-mix(in oklab, var(--pane-ink) 18%, transparent); --fck-radius: 22px; --fck-shadow: var(--pane-card);
}

.fck *, .fck *::before, .fck *::after { box-sizing: border-box }
:where(.fck) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; -webkit-tap-highlight-color: transparent }

.fck-stage { position: relative; width: 100%; overflow: hidden; border-radius: var(--fck-radius); box-shadow: var(--fck-shadow);
  background: var(--fck-ground); container-type: size; isolation: isolate }
.fck-stage > * { position: absolute; inset: 0 }

/* The slate shown with no children: the running timecode, large and quiet */
.fck-slate { display: grid; place-items: center; align-content: center; gap: 1.4cqh; color: var(--fck-t1) }
.fck-slate-frame { font: 600 22cqh/1 "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: -.04em; font-variant-numeric: tabular-nums }
.fck-slate-sub { font-size: max(12px, 3.4cqh); color: var(--fck-t3); font-variant-numeric: tabular-nums }

/* Transport */
.fck-bar { display: flex; align-items: center; gap: 10px; min-width: 0 }
.fck-play { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; color: var(--fck-t2); flex: none;
  transition: background-color .16s var(--fck-ease), color .16s var(--fck-ease), transform .16s var(--fck-ease) }
.fck-play:hover { background: var(--fck-fill); color: var(--fck-t1) }
.fck-play:active { transform: scale(.94) }
.fck-play:disabled { cursor: default; opacity: .5 }
.fck-play:focus-visible, .fck-range:focus-visible { outline: 2px solid var(--fck-accent); outline-offset: 2px }
.fck-play svg { width: 15px; height: 15px }
.fck-range { flex: 1; min-width: 0; height: 24px; margin: 0; background: transparent; appearance: none; -webkit-appearance: none; cursor: pointer; border-radius: 4px }
.fck-range:disabled { cursor: default }
.fck-range::-webkit-slider-runnable-track { height: 2px; border-radius: 2px;
  background: linear-gradient(to right, var(--fck-t2) var(--fck-p), var(--fck-line) var(--fck-p)) }
.fck-range::-moz-range-track { height: 2px; border-radius: 2px; background: var(--fck-line) }
.fck-range::-moz-range-progress { height: 2px; background: var(--fck-t2) }
.fck-range::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; margin-top: -5px; border-radius: 50%;
  background: var(--fck-surface); box-shadow: var(--fck-thumb) }
.fck-range::-moz-range-thumb { width: 12px; height: 12px; border: 0; border-radius: 50%; background: var(--fck-surface); box-shadow: var(--fck-thumb) }
.fck-clock { font: 12px/16px "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; color: var(--fck-t3); font-variant-numeric: tabular-nums; flex: none; min-width: 9.5em; text-align: right }
@container (max-width: 420px) { .fck-clock-frame { display: none } .fck-clock { min-width: 0 } }
.fck-bar { container-type: inline-size }
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .fck { --fck-ink: #000; --fck-surface: #fff; --fck-accent: #111; --fck-shadow: 0 0 0 1px rgb(0 0 0 / .14); --fck-ease: cubic-bezier(.2, .9, .1, 1); --fck-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .fck { --fck-ink: #fff; --fck-surface: #0a0a0a; --fck-accent: #f2f2f2; --fck-shadow: 0 0 0 1px rgb(255 255 255 / .16); --fck-ease: cubic-bezier(.2, .9, .1, 1); --fck-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .fck { --fck-ink: var(--pane-ink); --fck-surface: var(--pane-solid); --fck-accent: var(--pane-accent); --fck-shadow: var(--pane-shadow); --fck-ease: var(--pane-ease); --fck-font: var(--pane-font) }
html[data-style="glass"] .fck { --fck-t1: var(--pane-t1); --fck-t2: var(--pane-t2); --fck-t3: var(--pane-t3) }
/* /pane:looks */
`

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

/** Seconds as `0:01.25`. */
export function formatFilmTime(s: number) {
  const v = Math.max(0, s)
  return `${Math.floor(v / 60)}:${(v % 60).toFixed(2).padStart(5, "0")}`
}

/**
 * One clock for every film piece on a page. Pass `clock.time` as `time` to each piece, give it the stage's ref as
 * `stage` and render `<FilmTransport clock={clock} />` once.
 */
export function useFilmClock({ duration, fps = 60, beat = 0.5, autoPlay = true, loop = true, still, time, stage }: FilmClockOptions): FilmClock {
  const reduced = usePrefersReducedMotion()
  const controlled = time !== undefined
  const len = Math.max(1 / fps, duration)
  const snap = React.useCallback((s: number) => Math.min(len, Math.max(0, Math.round(s * fps) / fps)), [fps, len])
  const stillAt = snap(still ?? len * 0.75)

  const [raw, setRaw] = React.useState(() => (autoPlay ? 0 : stillAt))
  const [playing, setPlaying] = React.useState(false)
  const [onScreen, setOnScreen] = React.useState(true)
  const [shown, setShown] = React.useState(true)
  const rawRef = React.useRef(raw)
  rawRef.current = raw

  // Autoplay once, unless reduced motion asks for the still frame.
  React.useEffect(() => {
    if (controlled) return
    if (reduced) {
      setPlaying(false)
      setRaw(stillAt)
    } else if (autoPlay) setPlaying(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled, reduced])

  React.useEffect(() => {
    const el = stage?.current
    if (controlled || !el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [controlled, stage])

  React.useEffect(() => {
    if (controlled) return
    const sync = () => setShown(!document.hidden)
    document.addEventListener("visibilitychange", sync)
    return () => document.removeEventListener("visibilitychange", sync)
  }, [controlled])

  // The one loop: runs only while playing, on screen and in a visible tab.
  React.useEffect(() => {
    if (controlled || !playing || !onScreen || !shown) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      let next = rawRef.current + dt
      if (next >= len) {
        if (loop) next %= len
        else {
          next = len
          setPlaying(false)
        }
      }
      rawRef.current = next
      setRaw(next)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [controlled, playing, onScreen, shown, len, loop])

  const seek = React.useCallback(
    (s: number) => {
      setPlaying(false)
      const v = snap(s)
      rawRef.current = v
      setRaw(v)
    },
    [snap],
  )
  const step = React.useCallback((frames: number) => seek(snap(rawRef.current) + frames / fps), [seek, snap, fps])
  const play = React.useCallback(() => {
    if (rawRef.current >= len - 1e-3) {
      rawRef.current = 0
      setRaw(0)
    }
    setPlaying(true)
  }, [len])
  const pause = React.useCallback(() => setPlaying(false), [])

  const t = controlled ? Math.max(0, time) : snap(Math.min(raw, len))
  return {
    time: t,
    frame: Math.round(t * fps),
    duration: len,
    fps,
    beat,
    playing: !controlled && playing,
    controlled,
    reduced,
    play,
    pause,
    toggle: () => (playing ? pause() : play()),
    seek,
    step,
  }
}

/* -------------------------------------------------------------------------- */
/*                                 Transport                                  */
/* -------------------------------------------------------------------------- */

function Styles() {
  return (
    <style href="fck" precedence="default">
      {CSS}
    </style>
  )
}

/** The control for a film clock: play / pause, a frame-accurate scrubber and the timecode, with keys. */
export function FilmTransport({ clock, label = "Scene time", className }: FilmTransportProps) {
  const { time, frame, duration, fps, beat, playing, controlled } = clock
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (controlled) return
    const back = e.key === "ArrowLeft" || e.key === "ArrowDown"
    if (e.key === " " || e.key === "k" || e.key === "K") {
      if (e.key === " " && (e.target as HTMLElement).tagName === "BUTTON") return // the button's own click toggles
      e.preventDefault()
      clock.toggle()
    } else if (back || e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault()
      const n = e.shiftKey ? Math.round(beat * fps) : 1
      clock.step(back ? -n : n)
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault()
      clock.seek(e.key === "Home" ? 0 : duration)
    }
  }
  const p = `${(time / duration) * 100}%`
  return (
    <div className={cn("fck", className)}>
      <div className="fck-bar" role="group" aria-label="Transport" onKeyDown={onKeyDown}>
        <button type="button" className="fck-play" disabled={controlled} aria-label={playing ? "Pause" : "Play"} aria-keyshortcuts="Space K" onClick={clock.toggle}>
          {playing ? <Pause aria-hidden strokeWidth={1.75} /> : <Play aria-hidden strokeWidth={1.75} />}
        </button>
        <input
          className="fck-range"
          type="range"
          min={0}
          max={duration}
          step={1 / fps}
          value={time}
          disabled={controlled}
          aria-label={label}
          aria-valuetext={`${time.toFixed(2)} seconds, frame ${frame} of ${Math.round(duration * fps)}`}
          aria-keyshortcuts="ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight Home End"
          style={{ "--fck-p": p } as React.CSSProperties}
          onChange={(e) => clock.seek(Number(e.currentTarget.value))}
        />
        <span className="fck-clock" aria-hidden>
          {formatFilmTime(time)}
          <span className="fck-clock-frame"> · f {String(frame).padStart(3, "0")}</span>
        </span>
      </div>
      <Styles />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Film Clock                                 */
/* -------------------------------------------------------------------------- */

function Slate({ clock }: { clock: FilmClock }) {
  return (
    <div className="fck-slate" aria-hidden>
      <span className="fck-slate-frame">{String(clock.frame).padStart(3, "0")}</span>
      <span className="fck-slate-sub">
        {formatFilmTime(clock.time)} of {formatFilmTime(clock.duration)} · {clock.fps} fps
      </span>
    </div>
  )
}

/**
 * Film Clock: a stage and a transport sharing one clock. Children are a function of the time, so every film piece
 * inside gets the same frame: `{(time) => <SubtitleTrack time={time} …><KineticType time={time} … /></SubtitleTrack>}`.
 * For a layout of your own, use `useFilmClock` and `FilmTransport` directly.
 */
export function FilmClock({
  duration = DEFAULT_FILM_CLOCK.duration,
  fps = DEFAULT_FILM_CLOCK.fps,
  beat = DEFAULT_FILM_CLOCK.beat,
  aspect = DEFAULT_FILM_CLOCK.aspect,
  autoPlay,
  loop,
  still,
  time,
  controls = true,
  label = "Scene",
  children,
  className,
}: FilmClockProps) {
  const stage = React.useRef<HTMLDivElement>(null)
  const clock = useFilmClock({ duration, fps, beat, autoPlay, loop, still, time, stage })
  const scene = typeof children === "function" ? children(clock.time) : (children ?? <Slate clock={clock} />)
  return (
    <div className={cn("fck", className)}>
      <div ref={stage} className="fck-stage" role="group" aria-label={label} style={{ aspectRatio: aspect }}>
        {scene}
      </div>
      {controls && <FilmTransport clock={clock} />}
      <Styles />
    </div>
  )
}

export default FilmClock
