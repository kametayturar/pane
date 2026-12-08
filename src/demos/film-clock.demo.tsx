import * as React from "react"

import { FilmClock } from "@/components/ui/film-clock"
import { KineticType, type KineticLine } from "@/components/ui/kinetic-type"
import { SubtitleTrack } from "@/components/ui/subtitle-track"

/** `?t=2.4` opens the scene paused on that frame: used for frame-accurate screenshots. */
function useQueryTime() {
  return React.useMemo(() => {
    if (typeof location === "undefined") return undefined
    const v = new URLSearchParams(location.search).get("t")
    return v === null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v)
  }, [])
}

const MONA = "https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,200..900&display=swap"

// One scene on the 120 bpm / 60 fps grid: the pain on beat 1, the answer on beat 3; both hold to the end.
const LINES: KineticLine[] = [
  { text: "Month-end took nine days.", at: 0.5 },
  { text: "Now it closes on day two.", at: 1.5, tone: "second", accent: "day two." },
]

// Narration for the same scene (Harbor & Finch is invented). Each cue starts on its first word and holds 1.4 s or more.
const SRT = `1
00:00:00,300 --> 00:00:02,700
At Harbor & Finch, closing the books took nine working days.

2
00:00:02,900 --> 00:00:05,400
An agent now matches the bank lines overnight, so the team signs off on day two.
`

const CSS = `
.fcd-ground { position: absolute; inset: 0; display: flex; align-items: center; padding: 0 8% 6%; background: #fbfaf7 }
.dark .fcd-ground { background: #101216 }
html[data-style="mono"] .fcd-ground { background: #fff }
html[data-style="mono"].dark .fcd-ground { background: #000 }
.fcd-ground > .knt { width: 100% }
`

export default function Demo() {
  const t = useQueryTime()
  return (
    <div className="mx-auto flex w-full flex-col gap-4" style={{ maxWidth: 1120 }}>
      <link rel="stylesheet" href={MONA} precedence="default" />
      <style href="fcd" precedence="default">
        {CSS}
      </style>
      <div className="flex flex-wrap items-baseline justify-between gap-3 px-1">
        <h3 className="m-0 text-[14px] font-medium text-neutral-900 dark:text-neutral-100">Two film pieces, one clock</h3>
        <span className="text-[12.5px] text-neutral-500 dark:text-neutral-400">Space plays, arrows step a frame, Shift steps a beat</span>
      </div>
      <FilmClock duration={6} fps={60} autoPlay={t === undefined} still={t ?? 4.2} label="Harbor & Finch, scene 1">
        {(time) => (
          <SubtitleTrack time={time} srt={SRT} secondary="" scale={0.86}>
            <div className="fcd-ground">
              <KineticType
                time={time}
                lines={LINES}
                beat={0.5}
                font={`"Mona Sans", Inter, ui-sans-serif, system-ui, sans-serif`}
                maxSize={112}
                label="Month-end took nine days. Now it closes on day two."
              />
            </div>
          </SubtitleTrack>
        )}
      </FilmClock>
    </div>
  )
}

export const notes = [
  "One clock, many pieces: `useFilmClock({ duration, fps })` owns the only requestAnimationFrame loop and hands out `time`, snapped to whole frames. Every film piece takes it as its controlled `time` prop, so the type and the subtitles can never drift apart, and none of them runs a clock or a transport of its own.",
  "The loop runs only while it must: when playing, while the stage (the element passed as `stage`) is on screen per an IntersectionObserver, and while the tab is visible. Reduced motion never autoplays and shows the `still` frame, chosen so both lines have landed and a subtitle is up.",
  "The transport is frame-accurate: the scrubber steps by `1 / fps`, ← and → move one frame, Shift moves one beat (`beat × fps` frames), Home and End jump to the ends, Space or K plays and pauses. Any seek pauses, so the frame you land on stays put.",
  "In Remotion the same tree renders frame by frame: pass `time={frame / fps}` to `useFilmClock` (or straight to each piece) and the clock is controlled, with no loop and a read-only transport.",
]
