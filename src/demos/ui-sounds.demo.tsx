import * as React from "react"

import { UiSounds, useUiSound, useUiSoundLoop } from "@/components/ui/ui-sounds"

export const notes = [
  "Every sound is a recipe of two to eight layers in `UI_SOUND_RECIPES`: a short noise transient through a band-pass filter, a pitched body (oscillators with harmonic or inharmonic glass partials, sometimes gliding), and a send to one shared room. The room is a ConvolverNode fed by a generated stereo impulse response (0.42 s RT60, highs dying three times faster than lows, eight early reflections), so every sound feels recorded in the same place.",
  "No sound clicks: each layer's gain starts at zero and rises along a sin² curve (setValueCurveAtTime) over 1.5 ms or more, then decays exponentially with setTargetAtTime. Each play draws a small random variation (pitch ±2–6%, level ±1–1.5 dB) and the typing key rotates four takes, never the same one twice in a row.",
  "The master bus ends in a WaveShaper with a soft-knee curve: linear to -6 dBFS, then a tanh shoulder that never passes -1.5 dBFS, so overlapping sounds bend instead of clipping. The same graph runs in an OfflineAudioContext for `renderUiSound`; the tile waveforms are drawn from that rendered buffer with the variation you just heard, and `renderUiSoundWav` encodes it as a 48 kHz 24-bit WAV for a film.",
  "Mute and volume live in a small external store read with useSyncExternalStore and persisted to localStorage, so every board and hook on the page agrees. Sound starts muted when the user prefers reduced motion, and the AudioContext is only created on the first pointer or key press. Tiles use a roving tabindex: arrows move by position on screen, Enter or Space plays, and Tab reaches the active tile's download.",
]

/** A small composer wired to the kit, to show the hook in a real flow. */
function Composer() {
  const { play } = useUiSound()
  const [text, setText] = React.useState("")
  const [thinking, setThinking] = React.useState(false)
  const [answer, setAnswer] = React.useState<string | null>(null)
  useUiSoundLoop("thinking", thinking)

  const send = () => {
    if (!text.trim() || thinking) return
    play("send")
    setAnswer(null)
    setThinking(true)
    window.setTimeout(() => {
      setThinking(false)
      setAnswer("Northwind's refund rate fell from 4.1% to 3.2% after the new returns page.")
      play("receive")
    }, 2600)
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_0_0_.5px_rgb(0_0_0/.06),0_1px_2px_rgb(0_0_0/.05)] dark:bg-[#1c1c1e] dark:shadow-[0_0_0_.5px_rgb(255_255_255/.1)]">
      <p className="m-0 min-h-10 text-[13px] leading-5 text-neutral-500 dark:text-neutral-400" aria-live="polite">
        {thinking ? "Thinking…" : answer ?? "Type a question and press Enter: keys tick, send whooshes, a pulse runs while it thinks."}
      </p>
      <div className="flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            play("key", { volume: 0.7 })
          }}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about refunds"
          aria-label="Question"
          className="h-9 min-w-0 flex-1 rounded-lg bg-neutral-100 px-3 text-[13px] text-neutral-900 outline-none placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-[#0060e2] dark:bg-white/5 dark:text-neutral-100"
        />
        <button
          type="button"
          onClick={send}
          className="h-9 rounded-lg bg-neutral-900 px-3 text-[13px] font-medium text-white transition-transform active:scale-[.97] dark:bg-white dark:text-neutral-900"
        >
          Send
        </button>
      </div>
    </div>
  )
}

export default function Demo() {
  return (
    <div className="mx-auto flex w-full flex-col gap-8" style={{ maxWidth: 1120 }}>
      <UiSounds />
      <section className="flex flex-col gap-3" style={{ maxWidth: 520 }}>
        <h3 className="m-0 px-1 text-[14px] font-medium text-neutral-900 dark:text-neutral-100">In a product</h3>
        <Composer />
      </section>
    </div>
  )
}
