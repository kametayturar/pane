import { SlideCover } from "@/components/blocks/slide-cover"

export const notes = [
  "The slide is a fixed 1920×1080 canvas. A ResizeObserver writes `container width / 1920` to a CSS variable and the canvas scales with `transform: scale(var(--slcv-s))`, so type, margins and the graphic keep their proportions in a gallery tile, a deck and a screenshot.",
  "The hero graphic is one SVG on a 960 grid: four concentric rings with `pathLength=1`, so drawing them is a `stroke-dashoffset` from 1 to 0, and seven bars (or a masked grid of tiles) that rise with `scaleY` from their own baseline (`transform-box: fill-box`).",
  "The build is armed in a layout effect before the first paint and played by an IntersectionObserver the first time the slide is seen. Reduced motion, `animate={false}` or a `[data-slide-still]` ancestor skip the arming, so the finished page is always what renders without JavaScript.",
  "On dark pages the accent and warm colours are mixed toward white (`color-mix`) so the last title line and the kicker keep their contrast on the near-black page; the Mono look turns both into ink.",
]

export default function Demo() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8">
      <div className="overflow-hidden rounded-[6px] ring-1 ring-black/10 dark:ring-white/10">
        <SlideCover />
      </div>
      <div className="overflow-hidden rounded-[6px] ring-1 ring-black/10 dark:ring-white/10">
        <SlideCover
          graphic="tiles"
          kicker="Harbor & Finch · Store network review"
          title={["Harbor & Finch:", "forty towns,", "one store format"]}
          chips={["Board pre-read", "January 2027"]}
          note="Prepared for the network committee."
        />
      </div>
    </div>
  )
}
