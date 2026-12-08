import * as React from "react"

import { KineticType, type KineticLine } from "@/components/ui/kinetic-type"
import { SegmentedControl } from "@/components/ui/segmented-control"

/** `?t=1.2` renders every piece at that time (controlled, no clock): used for frame-accurate screenshots. */
function useQueryTime() {
  return React.useMemo(() => {
    if (typeof location === "undefined") return undefined
    const v = new URLSearchParams(location.search).get("t")
    return v === null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v)
  }, [])
}

const MONA = "https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,200..900&display=swap"

const PAIR: KineticLine[] = [
  { text: "Read it once.", at: 0.25 },
  { text: "Keep it for good.", at: 0.75, tone: "second", accent: "for good." },
]

export default function Demo() {
  const t = useQueryTime()
  const [face, setFace] = React.useState<"inter" | "mona">("mona")
  const font = face === "mona" ? `"Mona Sans", Inter, ui-sans-serif, system-ui, sans-serif` : undefined

  return (
    <div className="mx-auto flex w-full flex-col gap-12" style={{ maxWidth: 1120 }}>
      {/* A width-axis face for the demo only; the piece falls back to letter-spacing without one. */}
      <link rel="stylesheet" href={MONA} precedence="default" />

      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <h3 className="m-0 text-[14px] font-medium text-neutral-900 dark:text-neutral-100">Three lines on a 120 bpm beat</h3>
          <SegmentedControl
            aria-label="Typeface"
            size="sm"
            variant="tray"
            value={face}
            onChange={(v) => setFace(v as "inter" | "mona")}
            options={[
              { value: "mona", label: "Width axis" },
              { value: "inter", label: "Letter-spacing" },
            ]}
          />
        </div>
        <KineticType key={face} font={font} stretch={face === "mona" ? "auto" : "tracking"} time={t} />
      </section>

      <section className="flex flex-col gap-5">
        <h3 className="m-0 px-1 text-[14px] font-medium text-neutral-900 dark:text-neutral-100">A centred pair with a second tone</h3>
        <KineticType lines={PAIR} align="center" font={font} stretch={face === "mona" ? "auto" : "tracking"} maxSize={72} out={3.4} duration={4} time={t} />
      </section>
    </div>
  )
}

export const notes = [
  "Every frame is a pure function of `time`: each line works out its own local time (`time - at`), and from it a rise out of the mask (a critically damped spring that lands in 9 frames with no float) and a settle (24 frames). Leave `time` out and one requestAnimationFrame loop drives it, pausing off screen and in hidden tabs; pass `time={frame / fps}` in Remotion and there is no timer at all, so a frame renders the same way every time.",
  "The mask is the Slam trick from the launch films: an inline-block with `overflow: hidden`, padded by .14em / .24em so descenders and the accent's tail are never clipped, with the same negative margin so the line box stays exactly one line. The words start 1.04em down inside it and are hidden with `visibility` until their start time.",
  "With a variable font that has a `wdth` axis (Mona Sans here) the line lands condensed at 75 and stretches to 112 while it settles. `stretch=\"auto\"` measures a probe at wdth 75 and 125 once the fonts have loaded and uses the axis only if the widths differ; otherwise the same settle runs on letter-spacing, from 0.07em tighter to the line's own tracking.",
  "One accent word per line through `accent`, the quieter ink for the second half of a pair through `tone: \"second\"`, and an optional `out` time when lines drop back into their masks. Under reduced motion nothing autoplays and the still frame is every line landed.",
]
