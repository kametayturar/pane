import * as React from "react"

import { CursorCallout, DEFAULT_CURSOR_CALLOUT } from "@/components/ui/cursor-callout"

/** `?t=2.4` renders the piece at that time (controlled, no clock): used for frame-accurate screenshots. */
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
    <div className="mx-auto flex w-full flex-col gap-6" style={{ maxWidth: 1120 }}>
      <CursorCallout time={t} />
      <dl className="m-0 grid gap-x-8 gap-y-1 px-1 text-[12.5px] leading-5 text-neutral-500 sm:grid-cols-2 dark:text-neutral-400">
        <div>
          <dt className="inline text-neutral-800 dark:text-neutral-200">Cursor keyframes </dt>
          <dd className="m-0 inline font-mono text-[12px]">
            {DEFAULT_CURSOR_CALLOUT.cursor.map((k) => `${k.at}s → ${k.x},${k.y}${k.click ? " click" : ""}`).join(" · ")}
          </dd>
        </div>
        <div>
          <dt className="inline text-neutral-800 dark:text-neutral-200">Callouts </dt>
          <dd className="m-0 inline font-mono text-[12px]">
            {DEFAULT_CURSOR_CALLOUT.callouts.map((c) => `${c.from}–${c.to}s [${c.rect.join(", ")}]`).join(" · ")}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export const notes = [
  "The screenshot never moves. Only three things do: the cursor, the lifted card and the page's brightness, and each is computed from `time` alone, so `time={frame / fps}` in Remotion renders the same frame every time and the browser version is the same function driven by one requestAnimationFrame loop.",
  "The cursor eases between keyframes on cubic-bezier(.22, 1, .36, 1) along a slightly bowed path (an offset perpendicular to the move, largest mid-way), arrives, rests 6 frames, then presses: a 4-frame dip to 84% about its tip and a ring that grows to 48px and fades over 14 frames.",
  "A callout is a crop of the same image, not a redraw: a card with `overflow: hidden` holds a second copy of the screen, sized to 1 / rect width and offset by the rect's position, all in percentages, so it is pixel-identical at any size. Its box interpolates from the rect's own place to a target about 2× larger (kept inside the frame with room for the caption) on a no-float spring; the page dims to 55% and the caption rises in 4 frames later. It drops back over 10 frames.",
  "Positions are image pixels, so keyframes are read straight off a 2× capture. Without `src` the piece draws its own product screen as SVG on a 1440 × 900 stage, which stays sharp inside the callout. Screen readers get the image description and every caption, and the caption that is up is announced.",
]
