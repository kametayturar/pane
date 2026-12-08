"use client"

/**
 * Subtitle Track – film subtitles from SRT text, in one or two languages, timed to one clock.
 *
 * Give it SRT text (and optionally a second SRT for a second language, for example English above Simplified
 * Chinese). Each language is parsed into cues and timed on its own, so the two tracks may cut at different
 * moments. Lines are set for legibility over moving pictures: white type with a thin dark edge (no box), or a soft
 * dark plate; safe margins on every side and above the player's progress bar; at most two lines per cue, balanced.
 * `parseSrt` and `toWebVtt` are exported, so the same cues can ship as a WebVTT `<track>`.
 *
 * ## The picture and legibility
 *
 * `children` is the picture: whatever you pass (a `<video>`, an `<img>`, a scene of other pieces) fills the frame
 * under the lines. Without children the piece draws its own dim still. `look="auto"` (the default) picks the style
 * that stays legible: the edge over the built-in dark still, the plate over your own picture or a bare frame,
 * because the piece cannot see your pixels and an edge turns into hollow outlines over a light picture. Set
 * `look="edge"` only when you know the picture is dark.
 *
 * ## One clock, two homes
 *
 * Everything on screen is a pure function of one number, `time` in seconds.
 *
 * - **Browser (live):** leave `time` out. The piece runs its own clock (one requestAnimationFrame loop that stops
 *   when paused, off screen or in a hidden tab) and shows a transport: play / pause, a scrubber and the time.
 *   To follow a real `<video>`, pass `time={video.currentTime}` from its `timeupdate` / rAF instead.
 * - **Remotion (frame-accurate):** pass `time={frame / fps}`. There is no internal timer and no transport, so the
 *   same `time` always renders the same frame; render it over your scene (`background={false}`).
 *
 * ```tsx
 * <SubtitleTrack srt={englishSrt} secondary={chineseSrt} secondaryLang="zh-Hans" />
 * const vtt = toWebVtt(parseSrt(englishSrt))            // "WEBVTT\n\n1\n00:00:00.400 --> …"
 * // Remotion: <AbsoluteFill><Scene /><SubtitleTrack time={frame / fps} srt={SRT} background={false} /></AbsoluteFill>
 * ```
 *
 * Reduced motion does not autoplay; cues still cut in and out (a 5-frame fade is dropped).
 */

import * as React from "react"
import { Pause, Play } from "lucide-react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type SubtitleCue = {
  /** Position in the file, from 1. */
  index: number
  /** Seconds. */
  start: number
  end: number
  /** The cue's text lines, tags removed. */
  lines: string[]
}

export type SubtitleTrackProps = {
  /** SRT text for the first language. */
  srt?: string
  /** SRT text for a second language, shown under (or above) the first. */
  secondary?: string
  /** BCP 47 language of `srt`. Default "en". */
  lang?: string
  /** BCP 47 language of `secondary`. Default "zh-Hans". */
  secondaryLang?: string
  /** Which language sits on top. Default "primary". */
  top?: "primary" | "secondary"
  /**
   * How the lines stay legible. "edge": white type with a thin dark edge, for dark pictures. "plate": a soft dark slab
   * behind each line, legible on any picture. "auto" (default): the edge over the built-in still, the plate over
   * `children` or `background={false}`.
   */
  look?: "auto" | "edge" | "plate"
  /** Older switch for the same choice: `true` is `look="plate"`, `false` is `look="edge"`. Wins over `look` when set. */
  plate?: boolean
  /** Where the lines sit. Default "bottom". */
  position?: "bottom" | "top"
  /** Frame proportion. Default "16 / 9". */
  aspect?: string
  /** Draws the built-in still frame behind the lines. `false` renders the lines on a transparent frame. Default true. */
  background?: boolean
  /** Scales the type, 1 = about 1/20 of the frame height. Default 1. */
  scale?: number

  /** Controlled time in seconds (`frame / fps` in Remotion, `video.currentTime` over a video). */
  time?: number
  /** Live loop length in seconds. Default: last cue end + 0.8 s. */
  duration?: number
  autoPlay?: boolean
  loop?: boolean
  controls?: boolean
  /**
   * The picture under the lines: a `<video>`, an `<img>` or a scene (for example a `KineticType` driven by the same
   * `time`). It fills the frame (`<video>` and `<img>` are set to cover). Leave it out for the built-in dim still.
   */
  children?: React.ReactNode
  className?: string
}

const EN = `1
00:00:00,400 --> 00:00:03,200
Every week, Northwind's team checked
1,200 invoices by hand.

2
00:00:03,400 --> 00:00:06,300
Now an agent reads them first and flags
only the ones that need a person.

3
00:00:06,500 --> 00:00:09,200
Each flag links to the line it came from,
so nobody has to take it on trust.

4
00:00:09,400 --> 00:00:12,000
The team now spends Monday
on the forty that matter.
`

const ZH = `1
00:00:00,400 --> 00:00:03,200
过去每周，Northwind 的团队要手工核对 1,200 张发票。

2
00:00:03,400 --> 00:00:06,300
现在由智能体先读一遍，只标出需要人工处理的发票。

3
00:00:06,500 --> 00:00:09,200
每个标记都链接到它出自的那一行，谁都不必凭空相信。

4
00:00:09,400 --> 00:00:12,000
如今，团队周一只需处理真正要紧的那四十张。
`

export const DEFAULT_SUBTITLE_TRACK = {
  srt: EN,
  secondary: ZH,
  lang: "en",
  secondaryLang: "zh-Hans",
  top: "primary" as const,
  look: "auto" as const,
  position: "bottom" as const,
}

/* -------------------------------------------------------------------------- */
/*                               SRT and WebVTT                               */
/* -------------------------------------------------------------------------- */

const TIME = /(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})/

function parseTime(s: string) {
  const m = TIME.exec(s)
  if (!m) return NaN
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4].padEnd(3, "0")) / 1000
}

/**
 * Parses SRT text into cues. Tolerates a BOM, CRLF line ends, missing or wrong index lines, `.` or `,` before the
 * milliseconds and cue settings after the times. Formatting tags (`<i>`, `{\an8}`) are removed. Cues come back sorted
 * by start time; a cue with an end before its start is dropped.
 */
export function parseSrt(text: string): SubtitleCue[] {
  const blocks = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n").split(/\n{2,}/)
  const cues: SubtitleCue[] = []
  for (const block of blocks) {
    const rows = block.split("\n").map((r) => r.trimEnd())
    const at = rows.findIndex((r) => r.includes("-->"))
    if (at < 0) continue
    const [a, b] = rows[at].split("-->")
    const start = parseTime(a)
    const end = parseTime(b)
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue
    const lines = rows
      .slice(at + 1)
      .map((r) => r.replace(/<[^>]+>/g, "").replace(/\{\\[^}]*\}/g, "").trim())
      .filter(Boolean)
    if (!lines.length) continue
    cues.push({ index: cues.length + 1, start, end, lines })
  }
  return cues.sort((x, y) => x.start - y.start).map((c, i) => ({ ...c, index: i + 1 }))
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0")

/** Seconds as a WebVTT timestamp, `00:01:02.345`. */
export function formatVttTime(s: number) {
  const ms = Math.round(Math.max(0, s) * 1000)
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)}.${pad(ms % 1000, 3)}`
}

/** Cues as a WebVTT file. `lang` is written as a note so the file says what it holds. */
export function toWebVtt(cues: SubtitleCue[], opts: { lang?: string } = {}) {
  const head = opts.lang ? `WEBVTT\n\nNOTE language: ${opts.lang}\n` : "WEBVTT\n"
  const body = cues.map((c) => `${c.index}\n${formatVttTime(c.start)} --> ${formatVttTime(c.end)}\n${c.lines.join("\n").replace(/-->/g, "→")}`)
  return `${head}\n${body.join("\n\n")}\n`
}

/** The cue on screen at `t`, or null. */
export function cueAt(cues: SubtitleCue[], t: number) {
  for (const c of cues) if (t >= c.start && t < c.end) return c
  return null
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.sbt {
  --sbt-ink: #000;
  --sbt-surface: #fff;
  --sbt-accent: var(--pane-accent, #0060e2);
  --sbt-t1: color-mix(in oklab, var(--sbt-ink) 88%, transparent);
  --sbt-t2: color-mix(in oklab, var(--sbt-ink) 61%, transparent);
  --sbt-t3: color-mix(in oklab, var(--sbt-ink) 45%, transparent);
  --sbt-fill: color-mix(in oklab, var(--sbt-ink) 6%, transparent);
  --sbt-line: color-mix(in oklab, var(--sbt-ink) 8%, transparent);
  --sbt-shadow: 0 0 0 .5px rgb(0 0 0 / .08), 0 1px 2px rgb(0 0 0 / .06), 0 16px 40px -18px rgb(0 0 0 / .24);
  --sbt-ease: cubic-bezier(.22, 1, .36, 1);
  --sbt-radius: 14px;
  --sbt-face: var(--sbt-font, var(--pane-font, Inter, InterVariable, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif));
  --sbt-cjk: "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif;
  font: 13px/20px Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  color: var(--sbt-t1); -webkit-font-smoothing: antialiased; text-align: left;
  display: flex; flex-direction: column; gap: 14px; min-width: 0;
}
:is(.dark, [data-theme="dark"]) .sbt {
  --sbt-ink: #fff; --sbt-surface: #1c1c1e; --sbt-accent: var(--pane-accent, #4d8dff);
  --sbt-line: color-mix(in oklab, var(--sbt-ink) 11%, transparent);
  --sbt-shadow: 0 0 0 .5px rgb(255 255 255 / .1), 0 1px 2px rgb(0 0 0 / .4), 0 16px 40px -18px rgb(0 0 0 / .7);
}
html[data-style="mono"] .sbt { --sbt-ink: #000; --sbt-accent: #000; --sbt-radius: 4px; --sbt-shadow: 0 0 0 1px rgb(0 0 0 / .16);
  --sbt-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; --sbt-ease: cubic-bezier(.2, .9, .1, 1) }
html[data-style="mono"].dark .sbt { --sbt-ink: #fff; --sbt-accent: #fff; --sbt-shadow: 0 0 0 1px rgb(255 255 255 / .18) }
html[data-style="glass"] .sbt {
  --sbt-ink: var(--pane-ink); --sbt-accent: var(--pane-accent); --sbt-ease: var(--pane-ease);
  --sbt-t1: var(--pane-t1); --sbt-t2: var(--pane-t2); --sbt-t3: var(--pane-t3);
  --sbt-line: color-mix(in oklab, var(--pane-ink) 12%, transparent); --sbt-radius: 22px; --sbt-shadow: var(--pane-card);
}

.sbt *, .sbt *::before, .sbt *::after { box-sizing: border-box }
:where(.sbt) button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; -webkit-tap-highlight-color: transparent }
:where(.sbt) p { margin: 0 }

/* The frame: subtitles are measured against it, so its width drives the type size (container units). */
.sbt-frame { position: relative; width: 100%; overflow: hidden; border-radius: var(--sbt-radius); box-shadow: var(--sbt-shadow);
  container-type: size; background: #0e0f12; isolation: isolate }
.sbt-frame[data-bare] { background: transparent; box-shadow: none; border-radius: 0 }
.sbt-picture { position: absolute; inset: 0; z-index: 0 }
.sbt-picture > :is(video, img) { width: 100%; height: 100%; object-fit: cover; display: block }

/* Safe area: 5% at the sides; 9% at the bottom keeps the lines above a player's progress bar (96 / 1080). */
.sbt-safe { position: absolute; inset: 6% 6% 9.5%; z-index: 1; display: flex; flex-direction: column; justify-content: flex-end;
  align-items: center; text-align: center; gap: .3em; pointer-events: none;
  font-size: calc(5.2cqh * var(--sbt-scale, 1)); }
.sbt[data-position="top"] .sbt-safe { justify-content: flex-start }
.sbt-cue { max-width: 84cqw; font-family: var(--sbt-face); font-weight: 600; line-height: 1.24; letter-spacing: -.005em;
  color: #fff; text-wrap: balance; overflow-wrap: anywhere;
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden;
  padding: .06em .2em; /* room for the edge inside the clamp */
  font-size: max(13px, 1em);
  -webkit-text-stroke: .11em rgb(0 0 0 / .62); paint-order: stroke fill;
  text-shadow: 0 .03em .12em rgb(0 0 0 / .55) }
.sbt-cue:lang(zh), .sbt-cue:lang(ja), .sbt-cue:lang(ko) { font-family: var(--sbt-cjk); font-weight: 500; letter-spacing: .02em }
.sbt-cue[data-second] { font-size: max(12px, .86em); color: rgb(255 255 255 / .92) }
.sbt-cue[data-second]:lang(zh) { font-size: max(12.5px, .9em) }
/* Plate: a soft dark slab behind each line, no edge */
.sbt[data-plate] .sbt-cue { -webkit-text-stroke: 0; text-shadow: none; overflow: visible; display: block; padding: 0 }
.sbt[data-plate] .sbt-cue > span { background: rgb(12 12 14 / .62); padding: .08em .42em; border-radius: .28em;
  -webkit-box-decoration-break: clone; box-decoration-break: clone; line-height: 1.5 }
.sbt-cue-empty { visibility: hidden }

/* Built-in still: a dim product frame under a slow push, so the lines have a picture to sit on */
.sbt-still { position: absolute; inset: 0; transform-origin: 50% 46% }
.sbt-still svg { width: 100%; height: 100%; display: block }

/* Transport (live mode only) */
.sbt-bar { display: flex; align-items: center; gap: 10px; min-width: 0 }
.sbt-play { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--sbt-t2); flex: none;
  transition: background-color .16s var(--sbt-ease), color .16s var(--sbt-ease) }
.sbt-play:hover { background: var(--sbt-fill); color: var(--sbt-t1) }
.sbt-play:focus-visible, .sbt-range:focus-visible { outline: 2px solid var(--sbt-accent); outline-offset: 2px }
.sbt-play svg { width: 14px; height: 14px }
.sbt-range { flex: 1; min-width: 0; height: 20px; margin: 0; background: transparent; appearance: none; -webkit-appearance: none; cursor: pointer; border-radius: 4px }
.sbt-range::-webkit-slider-runnable-track { height: 2px; border-radius: 2px;
  background: linear-gradient(to right, var(--sbt-t2) var(--sbt-p), var(--sbt-line) var(--sbt-p)) }
.sbt-range::-moz-range-track { height: 2px; border-radius: 2px; background: var(--sbt-line) }
.sbt-range::-moz-range-progress { height: 2px; background: var(--sbt-t2) }
.sbt-range::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; margin-top: -5px; border-radius: 50%;
  background: #fff; box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2) }
.sbt-range::-moz-range-thumb { width: 12px; height: 12px; border: 0; border-radius: 50%; background: #fff; box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 1px 3px rgb(0 0 0 / .2) }
.sbt-clock { font: 12px/16px "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace; color: var(--sbt-t3); font-variant-numeric: tabular-nums; flex: none }
/* pane:looks – generated by scripts/build-styles.py, do not edit */
html[data-style="mono"] .sbt { --sbt-ink: #000; --sbt-surface: #fff; --sbt-accent: #111; --sbt-shadow: 0 0 0 1px rgb(0 0 0 / .14); --sbt-ease: cubic-bezier(.2, .9, .1, 1); --sbt-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="mono"].dark .sbt { --sbt-ink: #fff; --sbt-surface: #0a0a0a; --sbt-accent: #f2f2f2; --sbt-shadow: 0 0 0 1px rgb(255 255 255 / .16); --sbt-ease: cubic-bezier(.2, .9, .1, 1); --sbt-font: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace }
html[data-style="glass"] .sbt { --sbt-ink: var(--pane-ink); --sbt-surface: var(--pane-solid); --sbt-accent: var(--pane-accent); --sbt-shadow: var(--pane-shadow); --sbt-ease: var(--pane-ease); --sbt-font: var(--pane-font) }
html[data-style="glass"] .sbt { --sbt-t1: var(--pane-t1); --sbt-t2: var(--pane-t2); --sbt-t3: var(--pane-t3) }
/* /pane:looks */
`

/* -------------------------------------------------------------------------- */
/*                                   Clock                                    */
/* -------------------------------------------------------------------------- */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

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

function useLiveClock(opts: { enabled: boolean; duration: number; autoPlay: boolean; loop: boolean; still: number; root: React.RefObject<HTMLElement | null> }) {
  const reduced = usePrefersReducedMotion()
  const [t, setT] = React.useState(() => (opts.autoPlay ? 0 : opts.still))
  const [playing, setPlaying] = React.useState(false)
  const [visible, setVisible] = React.useState(true)
  const tRef = React.useRef(t)
  tRef.current = t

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
      if (!document.hidden) {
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
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [opts.enabled, playing, visible, opts.duration, opts.loop])

  const seek = React.useCallback((v: number) => {
    tRef.current = v
    setT(v)
  }, [])
  return { t, playing, setPlaying, seek, reduced }
}

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** A dim product frame (a window with rows) drawn on a 1600 × 900 stage. */
function Still({ t, length }: { t: number; length: number }) {
  const push = 1 + 0.04 * clamp01(t / Math.max(1, length))
  const id = `sbt-dots-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <div className="sbt-still" style={{ transform: `scale(${push.toFixed(5)})` }} aria-hidden>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="14" cy="14" r="1.3" fill="rgb(255 255 255 / .07)" />
          </pattern>
        </defs>
        <rect width="1600" height="900" fill="#0e0f12" />
        <rect width="1600" height="900" fill={`url(#${id})`} />
        <g transform="translate(260 110)">
          <rect width="1080" height="640" rx="22" fill="#17181c" stroke="rgb(255 255 255 / .08)" />
          <rect x="0" y="0" width="1080" height="52" rx="22" fill="#1b1c21" />
          <rect x="0" y="40" width="1080" height="12" fill="#1b1c21" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={28 + i * 20} cy={26} r={6} fill="rgb(255 255 255 / .12)" />
          ))}
          <rect x="0" y="52" width="210" height="588" fill="#141519" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="28" y={88 + i * 40} width={[120, 96, 132, 84, 110][i]} height="12" rx="6" fill={`rgb(255 255 255 / ${i === 1 ? 0.3 : 0.12})`} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(246 ${96 + i * 74})`}>
              <rect width={[300, 240, 330, 270, 220, 290][i]} height="14" rx="7" fill="rgb(255 255 255 / .2)" />
              <rect y="26" width={[180, 140, 210, 160, 120, 190][i]} height="10" rx="5" fill="rgb(255 255 255 / .09)" />
              <rect x="560" width="90" height="14" rx="7" fill={`rgb(255 255 255 / ${i === 1 ? 0.34 : 0.1})`} />
              <rect y="56" width="796" height="1" fill="rgb(255 255 255 / .06)" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}

function CueLine({ cue, t, lang, second, fade }: { cue: SubtitleCue | null; t: number; lang: string; second?: boolean; fade: boolean }) {
  if (!cue) return null
  // A 5-frame fade at both ends (dropped under reduced motion: subtitles then cut, as most players do).
  const o = fade ? Math.min(clamp01((t - cue.start) / (5 / 60)), clamp01((cue.end - t) / (5 / 60))) : 1
  // More than two lines in the file: join them and let the line balancer wrap to two.
  const text = cue.lines.length > 2 ? [cue.lines.join(" ")] : cue.lines
  return (
    <p className="sbt-cue" lang={lang} data-second={second ? "" : undefined} style={{ opacity: o.toFixed(3) }}>
      {text.map((l, i) => (
        <React.Fragment key={i}>
          <span>{l}</span>
          {i < text.length - 1 && <br />}
        </React.Fragment>
      ))}
    </p>
  )
}

/**
 * Subtitle Track: burnt-in film subtitles from SRT text in one or two languages, safe margins, two lines at most.
 * `children` is the picture under the lines (a video, an image, a scene); `look="auto"` keeps them legible on it (a
 * thin edge over the built-in dark still, a soft plate over your own picture). Leave `time` out to play live, pass
 * `time={video.currentTime}` to follow a video, or `time={frame / fps}` in Remotion (or from `useFilmClock` when
 * several film pieces share one clock). `parseSrt` and `toWebVtt` turn the same cues into a WebVTT track.
 *
 * ```tsx
 * <SubtitleTrack srt={englishSrt} secondary={chineseSrt} secondaryLang="zh-Hans" />
 * <SubtitleTrack time={clock.time} srt={SRT} secondary=""><video src="/scene.mp4" muted /></SubtitleTrack>
 * ```
 */
export function SubtitleTrack({
  srt = DEFAULT_SUBTITLE_TRACK.srt,
  secondary = DEFAULT_SUBTITLE_TRACK.secondary,
  lang = DEFAULT_SUBTITLE_TRACK.lang,
  secondaryLang = DEFAULT_SUBTITLE_TRACK.secondaryLang,
  top = DEFAULT_SUBTITLE_TRACK.top,
  look = DEFAULT_SUBTITLE_TRACK.look,
  plate,
  position = DEFAULT_SUBTITLE_TRACK.position,
  aspect = "16 / 9",
  background = true,
  scale = 1,
  time,
  duration,
  autoPlay = true,
  loop = true,
  controls = true,
  children,
  className,
}: SubtitleTrackProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const first = React.useMemo(() => parseSrt(srt), [srt])
  const second = React.useMemo(() => (secondary ? parseSrt(secondary) : []), [secondary])
  const controlled = time !== undefined
  const lastEnd = Math.max(0, ...first.map((c) => c.end), ...second.map((c) => c.end))
  const length = duration ?? lastEnd + 0.8
  const still = first[0] ? (first[0].start + first[0].end) / 2 : 0
  const clock = useLiveClock({ enabled: !controlled, duration: length, autoPlay, loop, still, root })
  const t = controlled ? time : clock.t
  const fade = controlled || !clock.reduced
  // The edge only reads on a dark picture; the piece knows its own still is dark and cannot see yours.
  const ownStill = !children && background
  const style = plate !== undefined ? (plate ? "plate" : "edge") : look === "auto" ? (ownStill ? "edge" : "plate") : look

  const a = <CueLine key="a" cue={cueAt(first, t)} t={t} lang={lang} fade={fade} />
  const b = secondary ? <CueLine key="b" cue={cueAt(second, t)} t={t} lang={secondaryLang} second fade={fade} /> : null
  const ordered = top === "primary" ? [a, b] : [b, a]

  return (
    <div ref={root} className={cn("sbt", className)} data-plate={style === "plate" ? "" : undefined} data-position={position} style={{ "--sbt-scale": scale } as React.CSSProperties}>
      <div className="sbt-frame" data-bare={!background && !children ? "" : undefined} style={{ aspectRatio: aspect }}>
        <div className="sbt-picture">{children ?? (background ? <Still t={t} length={length} /> : null)}</div>
        <div className="sbt-safe" role="region" aria-label="Subtitles" aria-live={controlled ? "off" : "polite"}>
          {ordered}
        </div>
      </div>
      {!controlled && controls && (
        <div className="sbt-bar">
          <button
            type="button"
            className="sbt-play"
            aria-label={clock.playing ? "Pause subtitles" : "Play subtitles"}
            onClick={() => {
              if (!clock.playing && clock.t >= length - 1e-3) clock.seek(0)
              clock.setPlaying(!clock.playing)
            }}
          >
            {clock.playing ? <Pause aria-hidden strokeWidth={1.75} /> : <Play aria-hidden strokeWidth={1.75} />}
          </button>
          <input
            className="sbt-range"
            type="range"
            min={0}
            max={length}
            step={1 / 60}
            value={Math.min(clock.t, length)}
            aria-label="Time in the subtitle track"
            aria-valuetext={`${clock.t.toFixed(2)} seconds of ${length.toFixed(2)}`}
            style={{ "--sbt-p": `${(Math.min(clock.t, length) / length) * 100}%` } as React.CSSProperties}
            onChange={(e) => {
              clock.setPlaying(false)
              clock.seek(Number(e.currentTarget.value))
            }}
          />
          <span className="sbt-clock" aria-hidden>
            {formatVttTime(clock.t).slice(3, 11)}
          </span>
        </div>
      )}
      <style href="sbt" precedence="default">
        {CSS}
      </style>
    </div>
  )
}

export default SubtitleTrack
