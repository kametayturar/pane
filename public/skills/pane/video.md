# Video – the playbook for product and explainer films

Distilled from the owner's own films: the Pane launch film (36 s, type-led, real pieces in motion), the Mindgraph
launch film (four versions, each rebuilt after his notes) and a narrated consulting explainer (a product mock-up
walked through with a voice and subtitles). Every rule below was paid for by a version he rejected. For sound,
read [sound.md](https://paneui.vercel.app/skills/pane/sound.md); this file only says where sound hits.

## Setup: Remotion, one scene per file

- A Remotion project per film in a durable folder (not a scratchpad): `src/theme.ts` (colours, fonts, `FPS = 60`,
  `BEAT = 30`, the one easing), `src/ui.tsx` (primitives: `Ground`, `Slam`, `Mark`, `Card`, `Cursor`, `Whip`,
  `Callout`), `src/timeline.ts` (scene order and lengths, the single source of truth), `src/Root.tsx`.
- **Each scene is its own file in `src/scenes/` and its own composition**, so it can be rendered alone. The full
  film is a `Series` of hard-cut scenes; each scene owns its entrance and exit. Where a transition spans two
  scenes, the outgoing scene ends on the full field and the next begins on it.
- Write `SCRIPT.md` before any code: per scene, frame range, exact on-screen words, beats in frames. A reader of
  the script alone must be able to build every scene. New version, new `SCRIPT-vN.md` or `TIMING-vN.md` that
  starts with the owner's note it answers, word for word. Keep old versions renderable.
- Build two exemplar scenes yourself to set the bar, then hand the rest out one scene per worker; each worker edits
  only its scene file and checks its own stills.
- Fonts come from local packages (`@fontsource…`) or `public/fonts`, loaded before render; never a web font fetch.
  The display face with a width axis: `npm i @fontsource-variable/mona-sans`, then `import "@fontsource-variable/mona-sans/wdth.css"`
  (the default import has no width axis); the family is `"Mona Sans Variable"`, weight 200–900, `wdth` 75–125. The
  alternative is `@fontsource-variable/roboto-flex` with `import "@fontsource-variable/roboto-flex/wdth.css"`
  (`"Roboto Flex Variable"`, `wdth` 25–151, a plainer face). Pass the family to `KineticType` as `font` and set
  `stretch="width"`.

## The grid: 60 fps, 120 bpm

- 1920×1080 (or a 2560×1440 master with a 1080p copy), 60 fps. 120 bpm means **one beat = 30 frames**. Every cut,
  every slam and every scene boundary lands on a multiple of 30, or 15 for a half-beat. Music is written to the
  same grid, so picture and sound agree without nudging.
- Moves are fast, holds are long. Slams land in 6–12 frames, whips take 10–14, a cursor glide 20–30. The time
  saved goes into holds, never into more content.
- Springs with no float: a "slam" spring (damping 16–18, stiffness about 260, mass 0.6) for type and cards, a long
  expo settle `cubic-bezier(.22,1,.36,1)` only for the held lines and the end card.

## Reading rules (binding)

- Anything with words stays landed and still (a slow push is allowed) for **at least 72 frames (1.2 s)**; a sentence
  of six or more words gets **96 frames**. A narrated or teaching film holds each line 2.5 s or more.
- At most one new thing to read per 45 frames. One idea on screen at a time; if two things compete, remove one.
- Never a cursor move and a callout entering in the same 20 frames.
- The end card holds perfectly still for at least 1.5 s (Mindgraph used the last 90 frames) so the address can
  be read.

## One recurring object

Pick one object from the product's own mark and make it do the work across the film: the glass pane in the Pane
film wipes ink to paper, becomes the cut between clips, sweeps across to change the look, and finally drops into
its tile as the logo. In Mindgraph the gold dot is one idea: it lands as a full stop, becomes a node, and at the
end jumps down to finish the answer. The logo is then the last beat of the story, not a sticker. Use the object's
colour at most once per shot.

## Type is the main visual

- Big lines, sentence case, real sizes: 100–330 px for lines, labels no smaller than 22–26 px. One display face
  (a variable sans with a width axis, or a mono for a quieter film), one text face inside product UI.
- Words arrive one by one with a short stagger, or slam per beat; a width-axis font can land condensed and stretch
  wide as it settles. Never type out the logo letter by letter: pop the mark and reveal the word with a 10-frame mask.
- Two or three full-bleed grounds that alternate (ink, paper, the brand colour) so the film reads as bold in a
  thumbnail. One accent, used for one word per line at most.
- Open on the viewer's pain in the first two seconds, product on screen by second three. A callback ending (the
  opening question answered) beats a slogan.

## The product: a still app, a cursor, lifted callouts

The owner's note on drifting screenshots: "instead of kinda weirdly moving around, find a better way to show it".
So:

- **The app does not move.** One window, as large as the safe area allows (about 1560 px wide), stays still for the
  whole product part. No push, pan or drift on a screenshot, ever.
- **A cursor uses it.** A drawn arrow (about 28 px, ink with a white edge and a soft shadow) glides on an eased,
  slightly curved path, pauses 6 frames, clicks (4-frame press, small ring at the tip). Every screen change is
  caused by a click or typing, and the next real capture hard-cuts in on the click frame.
- **Callouts lift real pixels.** When a detail matters, crop that region from the same 2× capture and scale it up
  from its own position to about 1.8–2.2× as a white card with the film's shadow; dim the window to 55%; one short
  caption above (about 44 px). Hold, drop back, then the next click. Never redraw the UI as a fake.
- Capture consecutive real states at 2× (CSS 1440×900 → 2880×1800) with a script, and record the coordinates of
  every control the cursor touches in the script so scenes are buildable without guessing.
- For clips of live pieces (the Pane film): the card is never smaller than 60% of frame height, the name of the
  piece is huge beside it, and the clip starts at the second where its action is visible.
- Data on screen is real or plainly labelled sample data with invented numbers; never an "illustrative" chart.

## Transitions are shapes

No cross-fades (one allowed, into the final card). Cut on the beat, or move a shape: a tile grows to fill the
frame, a dot or ring grows until its inside is the next ground, a staircase wipe (12 steps, 10 frames), the
recurring object sweeping across, or a whip (horizontal slide with directional motion blur on the moving layer
only, never on resting text). Every shot keeps a slow push (scale 1 → 1.04) or drift while it holds, except the
product window and the final still.

## Legibility on phones

Most viewers watch muted on a phone. Safe margin 96 px; nothing important in the bottom 90 px (players put their
progress bar there). Minimum 22 px labels at 1080p, product text 40 px or a callout. Check a 640-px-wide contact
sheet: if a frame does not read there, it does not read on a phone. Three-second end card with the address.

## Music and effects

Read [sound.md](https://paneui.vercel.app/skills/pane/sound.md) for levels, layering and the cue table. From the films: the music shares the 120 bpm
grid; hits land on story beats (the question, the reveal, the pull-back, the end card); a dead stop with one held
tone before the payoff makes the payoff land; one soft click per cursor click, a soft lift per callout and a
quieter settle when it drops; silence in the last 0.4 s. Loudness follows the one table in sound.md: -14 LUFS
integrated (accept -15.5 to -14), true peak at or below -2 dBTP.

## Subtitles and voice

- A film without voice must read muted: the lines on screen are the story, so no caption bar.
- A narrated film burns in subtitles, timed from the narration's word timings: a cue starts on its first word,
  holds at least 1.4 s (or 0.3 s past its last word) and never overlaps the next. Write `.srt` files per language
  as well. Voice sits around -17 LUFS with soft ticks on clicks and no music under it when the words carry the
  meaning.
- Every claim the voice makes is visible in the frame at the same moment (outline the number, count it up).

## Render and measure

- Render stills of every beat while building (`npx remotion still <Composition> out/s-030.png --frame=30`, one per
  beat; for a film-kit piece on a web page, set its `time` prop and take a headless screenshot), tile them into a
  contact sheet, and read them before rendering the film. Fix until each frame would pass as a frame of a professional film.
- Render: h264, CRF 14–16, `yuv420p`, AAC 256 k, `+faststart`. Render the master, scale the 1080p copy with
  lanczos.
- After rendering, sample one frame per second into labelled sheets and look at all of them; measure the audio
  (integrated LUFS, true peak, a waveform and spectrogram image). Report the numbers, not "sounds good".

## The owner's notes, as rules

- "Cut to the middle right away … it's going quite slow … it has no pain point": open on the pain, product by
  second three, twice the pace of a first instinct.
- "Typing for Mindgraph is not good": never type the logo; pop the mark, mask-reveal the name.
- "So fast I can't even see some of the things": keep fast moves, but give every line the reading holds above.
- "Do more of the product too, take some time there": the real product gets the longest part of the film.
- "Instead of kinda weirdly moving around, find a better way to show it": still window, cursor, lifted callouts.
- "Use some of the AI things plus more towards the drawing; not simple ones but hard ones": show the most
  impressive real pieces, moving, not the simplest.
- The first Pane film, a slideshow of clips in a white panel, was too flat: type-led, grounds that flip on the beat, one recurring object.
- Never: gradients on objects, glows, sparkles, emoji, decorative icons, caption bars in a silent film, coloured
  pills, brand logos of others, invented metrics, self-praise lines.

## The Pane film kit

Five pieces in `src/components/ui/` carry the techniques above into a web page and into any Remotion project.
Each film piece is driven by one number, `time` in seconds, so the same component plays in two homes:

- **Browser, one piece alone:** leave `time` out. The piece runs its own clock (one requestAnimationFrame loop that
  stops when paused, off screen or in a hidden tab) and shows play / pause and a scrubber.
- **Browser, several pieces in one scene** (type under subtitles, a cursor scene with captions): one clock for all
  of them, or each runs its own loop and they drift. `useFilmClock({ duration, fps })` from `film-clock` returns
  `time` snapped to frames; pass `clock.time` to every piece, hand it the stage's ref as `stage` and render
  `<FilmTransport clock={clock} />` once (play / pause, frame-accurate scrub, Space, arrows a frame, Shift + arrows a
  beat). `<FilmClock duration={5}>{(time) => …}</FilmClock>` is the same with the stage and transport laid out.
- **Remotion:** pass `time={frame / fps}`. No timer runs and nothing depends on wall-clock time, so a frame
  renders the same way every time (checked by rendering the same `time` twice and comparing DOM and pixels).

| Piece | What it does | Main props |
|---|---|---|
| `KineticType` | Lines slam in on the beat: each rises out of its mask in 9 frames and settles in 24, condensed to wide on the `wdth` axis (letter-spacing without one). One accent word, a quieter second tone, optional drop-out. | `lines [{ text, at, accent, tone }]`, `beat`, `start`, `out`, `align`, `stretch`, `size` |
| `CursorCallout` | The still window: a drawn cursor glides, rests 6 frames and presses; a callout lifts a crop of the same image to about 2×, dims the page to 55% and writes a caption above it. | `src`, `imageWidth/Height`, `cursor [{ at, x, y, click }]`, `callouts [{ from, to, rect, caption }]` (image px) |
| `SubtitleTrack` | Burnt-in subtitles from SRT in one or two languages (English over Simplified Chinese), safe margins, two lines at most. `children` is the picture under the lines (a `<video>`, an `<img>`, a scene of other pieces); without it the piece draws a dim still. `look="auto"` (default) keeps the lines legible: a thin edge over its own dark still, a soft plate over your picture. Exports `parseSrt` and `toWebVtt`. | `srt`, `secondary`, `top`, `look` (`auto`, `edge`, `plate`), `background`, `children` |
| `FilmClock` | One clock for a scene of several pieces: `useFilmClock` hands every piece the same frame; `FilmTransport` plays, pauses and scrubs frame by frame; pauses off screen and in hidden tabs; reduced motion shows the `still` frame. | `useFilmClock({ duration, fps, beat, still, time, stage })`, `<FilmTransport clock />`, `<FilmClock>{(time) => …}</FilmClock>` |
| `BeatTimeline` | The planning sheet: a 120 bpm / 60 fps grid with scenes and cues, a draggable playhead, cue sounds from UI Sounds while it plays, and the cue table copied as Markdown or `cues.json`. | `scenes`, `cues [{ frame, kind, label, sound, volume }]`, `bpm`, `fps` |

In Remotion, set what a browser would measure (`stretch="width"` or `"tracking"`, an explicit `size`), load
fonts before render, and pass `staticFile()` URLs:

```tsx
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion"
import { KineticType } from "./pane/kinetic-type"
import { CursorCallout } from "./pane/cursor-callout"

export function Product() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const time = frame / fps // the only input; scrub the timeline and every frame is exact
  return (
    <AbsoluteFill style={{ padding: 96, background: "#f6f6f7" }}>
      <KineticType time={time} lines={[{ text: "Every answer, checked.", accent: "checked." }]} stretch="width" size={150} />
      <CursorCallout time={time - 1.5} src={staticFile("img/runs@2x.png")} imageWidth={2880} imageHeight={1800}
        cursor={[{ at: 0, x: 2200, y: 1400 }, { at: 0.5, x: 940, y: 662, click: true }]}
        callouts={[{ from: 1, to: 3, rect: [2136, 552, 656, 336], caption: "Every answer shows its source" }]} />
    </AbsoluteFill>
  )
}
```

A scene on a web page, two pieces on one clock:

```tsx
import { FilmTransport, useFilmClock } from "./pane/film-clock"

export function Scene() {
  const stage = React.useRef<HTMLDivElement>(null) // the clock runs only while this is on screen
  const clock = useFilmClock({ duration: 6, fps: 60, still: 4.2, stage }) // still: the frame reduced motion shows
  return (
    <>
      <div ref={stage}>
        <SubtitleTrack time={clock.time} srt={SRT} secondary="">
          <div className="ground"><KineticType time={clock.time} lines={LINES} stretch="width" font='"Mona Sans Variable", sans-serif' /></div>
        </SubtitleTrack>
      </div>
      <FilmTransport clock={clock} />
    </>
  )
}
```

Plan the film in `BeatTimeline` first, copy its cue table into `SCRIPT.md` and its `cues.json` into the build
script, then write scenes whose `time` values are those frames divided by 60.
