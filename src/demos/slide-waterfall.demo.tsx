import { SlideWaterfall } from "@/components/blocks/slide-waterfall"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideWaterfall />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. Tab through the bars to hear each lever; the bridge builds once when the slide appears.
      </p>
    </div>
  )
}

export const notes = [
  "The page is drawn on a fixed 1920×1080 canvas. A ResizeObserver measures the container and a CSS transform scales the canvas, so the slide looks identical in a gallery tile, a full-screen deck and a screenshot, and every chart can use plain pixel geometry.",
  "Each bar floats between the running total before and after its lever; totals start at zero so the bridge stays honest. The biggest lever is the only one in the accent and carries the one callout.",
  "Labels are HTML placed over the SVG in the same pixel space, so category names can wrap to two lines. Scenario end labels are spread apart with a one-pass push-down so they never overlap.",
  "The build runs once: an IntersectionObserver flips the slide from 'wait' to 'play', bars scale up from their base and lines draw through stroke-dashoffset on a pathLength of 1. With reduced motion the observer never arms and the chart is simply there.",
]
