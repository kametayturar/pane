import { SlideClosing } from "@/components/blocks/slide-closing"

export const notes = [
  "The closing page reuses the cover's drawing: the same SVG on a 960 grid, enlarged and placed so its centre sits near the right edge, where the slide's `overflow: hidden` crops it. A talk that opens and closes on the same figure feels finished.",
  "Like every Pane slide it is a 1920×1080 canvas scaled by a ResizeObserver, so the 168px title is 168px on the canvas and simply smaller in a tile.",
  "The rings draw once, armed before the first paint and played when the slide is first seen; reduced motion or a `[data-slide-still]` ancestor shows the finished page.",
]

export default function Demo() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8">
      <div className="overflow-hidden rounded-[6px] ring-1 ring-black/10 dark:ring-white/10">
        <SlideClosing page={12} />
      </div>
      <div className="overflow-hidden rounded-[6px] ring-1 ring-black/10 dark:ring-white/10">
        <SlideClosing graphic="tiles" kicker="Harbor & Finch · Store network review" title="Thank you" subtitle="Over to you" contact="" />
      </div>
    </div>
  )
}
