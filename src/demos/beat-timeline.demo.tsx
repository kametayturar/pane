import * as React from "react"

import { BeatTimeline } from "@/components/ui/beat-timeline"

/** `?t=11.5` puts the playhead at that time (controlled): used for frame-accurate screenshots. */
function useQueryTime() {
  return React.useMemo(() => {
    if (typeof location === "undefined") return undefined
    const v = new URLSearchParams(location.search).get("t")
    return v === null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v)
  }, [])
}

export default function Demo() {
  const t = useQueryTime()
  return (
    <div className="mx-auto w-full" style={{ maxWidth: 1120 }}>
      <BeatTimeline time={t} defaultFrame={720} />
    </div>
  )
}

export const notes = [
  "Everything is in frames on a 120 bpm, 60 fps grid: one beat is 30 frames and one bar 120, so a cut or a slam that lands on a multiple of 30 sits on a tick. The ruler numbers bars; the background grid draws one hairline per bar with a repeating gradient sized to the bar's share of the track, so it costs one element however long the film is.",
  "The track is a `role=\"slider\"`: drag anywhere on it (pointer capture), click a cue, or use the keys: arrows move one frame, Shift + arrows snap to the previous or next beat, Page Up / Page Down to the bar, Home / End to the ends, Space plays. The readout gives frame, seconds, bar.beat and scene.",
  "While it plays, cues sound through the UI Sounds kit (`useUiSound`), each at its own volume. A whoosh is triggered half its length early, so its loudest moment lands on its frame, which is how the film playbook times them; its marker is drawn as the same ramp.",
  "The cue table copies as Markdown in the playbook's columns (frame, time, scene, sound, volume, cue) or as the `cues.json` a Remotion build reads (`{ bed, cues: [{ file, frame, volume }], seconds }`). Pass `time` to drive the playhead from outside; then no clock runs and no sound plays.",
]
