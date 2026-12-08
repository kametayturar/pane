import { SlideProcess } from "@/components/blocks/slide-process"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideProcess />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. One step is the bottleneck: the accent outline, the word, and a callout that points at it.
      </p>
    </div>
  )
}

export const notes = [
  "Each chevron is one SVG polygon the exact width of its column (the canvas is a fixed 1920px, so the width is known), stretched to the row's height with preserveAspectRatio=\"none\"; because the width is exact, the tip keeps its 34px depth, and vector-effect keeps the outline a true 3px.",
  "The first step is flat on the left and every later one is notched, so the chain reads as one flow; the metrics, durations and pain points sit in grids with the same columns and padding, so they line up under their chevrons.",
  "The bottleneck changes in four places only: a pale tint with an accent outline, the plain word \"Bottleneck\", its name and numbers in the accent, and an accent rule over its pain point.",
  "The dark callout under the chain says why; a small rotated square on its top edge is placed at the bottleneck's centre, so the callout points at the step it explains.",
  "Each step carries a screen-reader line (owner, metric, duration, pain point, bottleneck). On first view the steps rise in one after another, left to right, and the callout after them; with reduced motion the page is simply there.",
]
