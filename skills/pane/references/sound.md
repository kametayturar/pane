# Sound – the playbook for interfaces and product films

Rules here come from what the owner's own films did and measured: the Pane launch film (`pane-launch-2`, every
sound synthesised) and the Mindgraph launch film (version 3: CC0 Kenney recordings layered with synthesised
whooshes, sub layers and a code-made music bed). Sound is the quickest tell of cheap, AI-made work, so the bar is
craft, not quantity. Pane's kit is the `ui-sounds` piece (`src/components/ui/ui-sounds.tsx`).

## 1. Sound in an interface

**Which actions get a sound.** Only moments where the user needs to know something happened that they cannot see,
or that happened away from their eyes:
- a message sent and a reply arriving (`send`, `receive`), a notification while they look elsewhere;
- a long task finishing (`success`) or failing (`error`), an approval recorded (`stamp`);
- a toggle or confirm in a flow where the result is off screen (`toggle-on`, `confirm`).

**Which never do.** Hover, focus, scroll, page navigation, every keystroke in ordinary text fields, every list
item appearing, streaming tokens, and anything that repeats more than about twice a second. Typing ticks (`key`)
belong only in a demo, a terminal-like surface or a film. `thinking` is the one loop, and it plays only while a
flag is true (`useUiSoundLoop("thinking", isThinking)`); never loop anything else.

**Level relative to the page.** UI sounds sit far below media on the same page: the kit peaks between about -19
and -6 dBFS at full volume (most around -12), the default volume is 0.8, and nothing can pass -1.5 dBFS because the
master bus ends in a soft-knee limiter. If a product plays video or voice, pass `useUiSound({ volume: 0.5 })` there.
Quiet outcome sounds (`error`) are soft, low and short: never an alarm, never louder than `success`.

**Mute and reduced motion.** Every page with sound shows a visible mute switch. The kit stores mute and volume in
localStorage (`pane-ui-sound`), starts muted when the user prefers reduced motion, and creates the AudioContext
only on the first pointer or key press, so nothing plays before a gesture. Muted means nothing is scheduled at
all, not volume zero. Never make sound the only signal: every sound pairs with a visible state change.

**Variation.** A repeated sound must not be identical. The kit varies pitch ±2–6% and level ±1–1.5 dB per play and
rotates four typing takes, never the same take twice in a row. For a film or recorded sounds the rule is wider: 3–6
different recordings for any repeated action, ±3–8% pitch, ±1.5 dB level, ±5–10 ms timing scatter, and one file
used at most about 4 times in 30 s.

## 2. Sound for a product film

**Bed first, on the bar grid.** Both films use 120 bpm at 60 fps, so one beat is 30 frames and a bar is 120
frames (2 s). Put scene cuts and hero actions on beats; the bed carries the rest. Mindgraph's bed was code-made
in D major: kick, rounded bass, plucked 16ths, a soft pad, a glassy hook stated when the band enters (f240), varied
at the lift (f540) and returning for the payoff, plus a lighter half-time groove under the product tour. Sync the
hero actions, not every edit: in a study of 82 product videos (1,710 cuts), 52.4% of cuts landed on a musical onset
against 50.8% by chance, so cutting on every beat buys almost nothing.

**3–5 hero hits, layered.** Each is a transient (click or snap, 0–10 ms) + a pitched body (thump or tone,
30–200 ms) + a tail (room or shimmer, 0.3–1.5 s), aligned to one frame. Add a sub under 80 Hz only for these. In
Mindgraph each slam was a soft impact tuned to D2 + a light wooden tap + a synthesised sub through the shared room;
the biggest hit (the flip to blue) stacked six layers and gentle saturation so it was loud, not just peaky. Every
other sound is small: key ticks, line taps, cut clicks.

**A breath before the biggest reveal.** Mindgraph's question lands with effects only and no music (f120); before
the payoff the music makes a dead stop on a held tone (f1830 in v3, f2040 in v4), then the biggest hit lands into
space (f1920 / f2130). Leave 0.3–1 s of real quiet before the one reveal that matters. Use it once per film.

**Whooshes peak mid-move.** A whoosh's loudest moment sits in the middle of the motion, so its file starts early:
Mindgraph kept a `LEAD` table (whip 9 frames, collapse 16, pull-back 13). Rapid runs (typing, a ten-node melody
rising on a D major pentatonic) share one bed dip instead of a dip per sound.

**Write a cue table by frame.** One row per sound: frame its key moment lands on, sound, volume, and a note naming
the on-screen event. Example rows from Mindgraph v3:

| Frame | Sound | Volume | Event |
|---|---|---|---|
| 120 | question-hit | 0.78 | the question slams in (no music yet) |
| 240 | mark-pop | 0.85 | cut to blue, band enters, mark pops |
| 336–372 | key-1…4 | 0.60 | 14 evenly spaced keys, four takes rotating |
| 380 | press | 0.75 | send pressed |
| 825 | stamp | 0.95 | "word for word" stamp |
| 1920 | flip-hit | 1.00 | the biggest hit |

Generate the cues file (`public/sfx/cues.json`: `{ bed, cues: [{ file, frame, volume }], seconds }`) from that table
in the build script, so retiming means editing one table and re-running.

**Mix with measured dips, not guesses.** Duck the bed under each effect only as far as needed for the effect to sit
about 7 dB over it (Mindgraph: target 7.5 dB, max dip 12 dB, smooth ramps). Hits in the reference set stand 12–15 dB
over what came before, so keep a peak-to-loudness ratio near 14 dB; over-limiting flattens the hits.

**Measure; you cannot listen.** Render the full mix to WAV and run
`ffmpeg -hide_banner -nostats -i mix.wav -filter_complex ebur128=peak=true -f null -`. This table is the one source
for loudness in the playbook (video.md and the playbook page point here):

| Measure | Target | Why |
| --- | --- | --- |
| Integrated loudness, full mix | -14 LUFS (accept -15.5 to -14) | What streaming and social players normalise to; quieter mixes get turned up, louder ones down |
| True peak | at or below -2 dBTP | Leaves room for the AAC encode, which can overshoot the source peak by about 1 dB |
| Loudness range (LRA) | 3–6 LU | A steady film; hits come from the peak-to-loudness ratio, not from quiet passages |
| Peak-to-loudness ratio (PLR) | about 14 dB | Keeps hits punchy; a lower PLR means the limiter flattened them |
| Music bed alone | about -16.5 LUFS | So the mixed-in effects lift the total to the target |
| Voice, when there is one | about -17 LUFS, no music under it while the words carry the meaning | Speech stays intelligible |
| Clipped samples, DC offset | none, near zero | |

What the owner's films measured with that command: Pane launch -15.5 LUFS, LRA 5.2, -1.5 dBTP, PLR 14.0, bed alone
-16.3; Mindgraph v1–v2 -14.2 LUFS, -1.8 dBTP (bed alone -16.5); Mindgraph v3–v4 -14.4 LUFS, LRA 3.1 and 2.6,
-2.3 dBTP. The table follows the latest film (Mindgraph v4). Also print each cue's peak in its first
100 ms and a waveform and spectrogram PNG, and look at them.

**Wire it in Remotion with no logic.** Levels and dips are baked into the files; the film only places them:
`<Html5Audio src={staticFile(bed)} />` from frame 0, and each cue as `<Sequence from={frame}
durationInFrames={ceil(seconds × 60) + 1}><Html5Audio src={staticFile(file)} volume={volume} /></Sequence>`. If the
manifest is missing the film renders silent, so stills work before the sound exists.

## 3. Recorded packs or synthesis

- **Synthesis** (code, Web Audio or numpy): whooshes, risers, sub layers, tonal blips, the music bed, and every UI
  sound in a product (no files to ship, variation for free). Mindgraph synthesised all whooshes because no pack file
  was actually air moving.
- **CC0 recorded packs (Kenney: Impact Sounds, Interface Sounds, UI SFX Set)**: physical bodies that synthesis
  fakes badly – wood, soft impacts, glass, paper scratch. Tune each to the film's key before layering (Mindgraph
  measured each file's pitch and tuned slams to D2, glass taps to D6–A6), trim from the onset, and keep packs away
  from hero moments unless layered: game-UI packs are lossy and recognisable.
- **Credit them anyway.** CC0 needs no attribution, but write a `CREDITS.md` next to the build script listing every
  pack file, its pack, licence and the cues that use it, generated by the script; say which sounds are synthesised.
- For anything better, use lossless WAV sources, never preview MP3s: the free Sonniss #GameAudioGDC bundles
  (sonniss.com/gameaudiogdc: royalty-free, commercial use, no attribution, but no redistributing the sounds as sounds
  and no AI training) and Freesound (freesound.org: a licence per sound; filter to CC0 for commercial work, since CC BY
  needs a credit and CC BY-NC rules out client ads). Read each licence on the page you download from.

## 4. Using `ui-sounds`

In an app (install the piece, then):

```tsx
import { useUiSound, useUiSoundLoop } from "@/components/ui/ui-sounds"
const { play, muted, setMuted } = useUiSound()          // persisted, muted under reduced motion
<button onClick={() => { send(); play("send") }}>Send</button>
useEffect(() => { if (reply) play("receive") }, [reply])
useUiSoundLoop("thinking", isThinking)                   // pulse only while the flag is on
<Switch checked={!muted} onChange={(on) => setMuted(!on)} label="Sound" />
```

`play(name, { volume, pitch, pan })` returns `{ stop, variation, length }`. Sounds: tap, toggle-on, toggle-off,
select, key, pop, send, receive, notification, thinking, confirm, success, error, stamp, whoosh-short, whoosh-long,
rise, land, startup. To change one, edit its layers in `UI_SOUND_RECIPES` (plain data: noise or tone layers with
attack/hold/decay, glide, partials, pan and a room send), then re-measure.

For a Remotion film, export the same sounds as files once (in the browser, or a puppeteer script that imports the
module from the dev server):

```ts
import { renderUiSoundWav, UI_SOUND_NAMES } from "@/components/ui/ui-sounds"
for (const name of UI_SOUND_NAMES) save(`public/sfx/${name}.wav`, await renderUiSoundWav(name))
// 48 kHz, 24-bit stereo, peak normalised to -1.5 dBFS like the films' effect files; no random variation
// takes for repeats: renderUiSoundWav("key", { variation: { pitch: 1.03, gainDb: -1, take: 2 } })
```

Then write the cue table by frame, place the files with the Remotion pattern above (volume per cue), render, and
measure the mix with ffmpeg ebur128 before handing it over. The board's per-tile "Download .wav" does the same for
one sound.

**Checks the kit passes** (offline render of every sound): peak at most -6.4 dBFS and never past -1.5 dBFS even at
6× volume; DC under 1e-6; first sample zero and a sin² attack (no corner, so no click); two renders of the same
sound differ (variation) while two renders with `variation: false` match; muted schedules no audio nodes.
