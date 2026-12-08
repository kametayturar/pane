import * as React from "react"
import { Check, Copy } from "lucide-react"

import { SegmentedControl } from "@/components/ui/segmented-control"
import { DEFAULT_SUBTITLE_TRACK, SubtitleTrack, parseSrt, toWebVtt } from "@/components/ui/subtitle-track"

/** `?t=4.2` renders the piece at that time (controlled, no clock): used for frame-accurate screenshots. */
function useQueryTime() {
  return React.useMemo(() => {
    if (typeof location === "undefined") return undefined
    const v = new URLSearchParams(location.search).get("t")
    return v === null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v)
  }, [])
}

type Mode = "both" | "en" | "zh-top"
type Look = "auto" | "edge" | "plate"
type Picture = "still" | "light"

/** `?look=edge&picture=light` opens the demo in that state (used for the before/after screenshots). */
function useQuery<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  return React.useMemo(() => {
    if (typeof location === "undefined") return fallback
    const v = new URLSearchParams(location.search).get(key) as T | null
    return v && allowed.includes(v) ? v : fallback
  }, [key, allowed, fallback])
}
const LOOKS = ["auto", "edge", "plate"] as const
const PICTURES = ["still", "light"] as const

/** A light product screen, the kind of picture that turns an edge into hollow outlines. Invented content. */
function LightScreen() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block" }} aria-hidden>
      <rect width="1600" height="900" fill="#f4f4f1" />
      <g transform="translate(200 90)">
        <rect width="1200" height="720" rx="20" fill="#fff" stroke="rgb(0 0 0 / .08)" />
        <rect x="0" y="0" width="240" height="720" rx="20" fill="#fafaf8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x="32" y={60 + i * 44} width={[132, 104, 148, 90, 120][i]} height="14" rx="7" fill={`rgb(0 0 0 / ${i === 1 ? 0.5 : 0.14})`} />
        ))}
        <rect x="290" y="60" width="380" height="30" rx="8" fill="rgb(0 0 0 / .78)" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i} transform={`translate(290 ${140 + i * 76})`}>
            <rect width={[340, 280, 380, 300, 250, 330, 290][i]} height="16" rx="8" fill="rgb(0 0 0 / .2)" />
            <rect y="28" width={[200, 160, 240, 180, 140, 210, 170][i]} height="12" rx="6" fill="rgb(0 0 0 / .09)" />
            <rect x="740" width="120" height="16" rx="8" fill={i === 2 ? "#0060e2" : "rgb(0 0 0 / .12)"} />
            <rect y="58" width="860" height="1" fill="rgb(0 0 0 / .07)" />
          </g>
        ))}
      </g>
    </svg>
  )
}

function CopyVtt({ srt, lang, label }: { srt: string; lang: string; label: string }) {
  const [done, setDone] = React.useState(false)
  React.useEffect(() => {
    if (!done) return
    const id = window.setTimeout(() => setDone(false), 1600)
    return () => window.clearTimeout(id)
  }, [done])
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard?.writeText(toWebVtt(parseSrt(srt), { lang })).then(() => setDone(true))}
      className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[12.5px] text-neutral-600 transition-colors hover:bg-black/5 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pane-accent,#0060e2)] dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
    >
      {done ? <Check aria-hidden size={14} strokeWidth={1.75} /> : <Copy aria-hidden size={14} strokeWidth={1.75} />}
      <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  )
}

export default function Demo() {
  const t = useQueryTime()
  const [mode, setMode] = React.useState<Mode>("both")
  const [look, setLook] = React.useState<Look>(useQuery("look", LOOKS, "auto"))
  const [picture, setPicture] = React.useState<Picture>(useQuery("picture", PICTURES, "still"))
  const [en, setEn] = React.useState(DEFAULT_SUBTITLE_TRACK.srt)
  const zh = DEFAULT_SUBTITLE_TRACK.secondary
  const cues = React.useMemo(() => parseSrt(en), [en])
  const vtt = React.useMemo(() => toWebVtt(cues, { lang: "en" }), [cues])

  return (
    <div className="mx-auto flex w-full flex-col gap-8" style={{ maxWidth: 1120 }}>
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <h3 className="m-0 text-[14px] font-medium text-neutral-900 dark:text-neutral-100">Northwind explainer · English and Simplified Chinese</h3>
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              aria-label="Languages"
              size="sm"
              variant="tray"
              value={mode}
              onChange={(v) => setMode(v as Mode)}
              options={[
                { value: "both", label: "EN + 中文" },
                { value: "zh-top", label: "中文 + EN" },
                { value: "en", label: "EN" },
              ]}
            />
            <SegmentedControl
              aria-label="Picture"
              size="sm"
              variant="tray"
              value={picture}
              onChange={(v) => setPicture(v as Picture)}
              options={[
                { value: "still", label: "Dark still" },
                { value: "light", label: "Light screen" },
              ]}
            />
            <SegmentedControl
              aria-label="Look"
              size="sm"
              variant="tray"
              value={look}
              onChange={(v) => setLook(v as Look)}
              options={[
                { value: "auto", label: "Auto" },
                { value: "edge", label: "Edge" },
                { value: "plate", label: "Plate" },
              ]}
            />
          </div>
        </div>
        <SubtitleTrack srt={en} secondary={mode === "en" ? undefined : zh} top={mode === "zh-top" ? "secondary" : "primary"} look={look} time={t}>
          {picture === "light" ? <LightScreen /> : undefined}
        </SubtitleTrack>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <label htmlFor="sbt-srt" className="text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300">
              English SRT, edit to retime
            </label>
            <span className="text-[12px] text-neutral-500 dark:text-neutral-400">{cues.length} cues</span>
          </div>
          <textarea
            id="sbt-srt"
            value={en}
            onChange={(e) => setEn(e.currentTarget.value)}
            spellCheck={false}
            rows={14}
            className="w-full resize-y rounded-xl bg-black/[.035] p-3 font-mono text-[12px] leading-5 text-neutral-800 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pane-accent,#0060e2)] dark:bg-white/[.06] dark:text-neutral-200"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300">WebVTT export</span>
            <div className="flex items-center">
              <CopyVtt srt={en} lang="en" label="Copy English" />
              <CopyVtt srt={zh} lang="zh-Hans" label="Copy 中文" />
            </div>
          </div>
          <pre className="m-0 max-h-[302px] overflow-auto rounded-xl bg-black/[.035] p-3 font-mono text-[12px] leading-5 whitespace-pre-wrap text-neutral-600 dark:bg-white/[.06] dark:text-neutral-300">
            {vtt}
          </pre>
        </div>
      </section>
    </div>
  )
}

export const notes = [
  "The parser is forgiving: it strips a BOM, normalises CRLF, finds each block's `-->` line instead of trusting the index line, accepts `,` or `.` before the milliseconds, removes `<i>` and `{\\an8}` tags, drops cues that end before they start and sorts the rest. `toWebVtt` writes the same cues as `WEBVTT` with `HH:MM:SS.mmm` times, ready for a `<track>` element.",
  "Each language is its own track timed on its own, so English and Chinese may cut at different moments. On screen the cue is a pure function of `time`, with a 5-frame fade at each end (dropped under reduced motion, when cues cut as most players do), so `time={frame / fps}` burns them into a Remotion render frame for frame.",
  "Two looks: the edge (white type with a thin dark edge drawn by `-webkit-text-stroke` under the fill, `paint-order: stroke fill`, and one soft shadow) and the plate (a dark slab per line, `box-decoration-break: clone`). The edge reads only on dark pictures; over a light screen it turns into hollow outlines. So `look=\"auto\"`, the default, uses the edge over the built-in dark still and the plate over anything you pass as `children`, since the piece cannot see your pixels. Chinese uses a CJK face at a slightly larger relative size.",
  "Sizes and margins come from the frame, not the page: the frame is a size container, the type is 5.2% of its height (about 1/20, as broadcast subtitles are), the sides keep 6% and the bottom 9.5% so lines clear a player's progress bar. Each cue is balanced and clamped to two lines; a cue written on three lines is joined and re-wrapped.",
]
