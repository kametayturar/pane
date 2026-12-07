import { SlideAgenda } from "@/components/blocks/slide-agenda"

export const notes = [
  "The agenda is two zones on a 1920×1080 canvas: a dark third that carries the one word, and a timeline on the right whose rows are a grid of a 64px circle and a soft card. The canvas scales to its container with a ResizeObserver, so the page reads the same in a deck and in a tile.",
  "The line behind the circles is a pseudo-element whose top and bottom are measured once in a layout effect from the first and last row centres, so it always starts at A and stops at the Q&A dot however tall the cards grow.",
  "`active` turns the same page into a section divider: the chosen circle takes the accent and its card keeps its tint, while the other rows lose their fill and step back to the secondary grey. One component, one look, used four more times in a deck.",
]

export default function Demo() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8">
      <div className="overflow-hidden rounded-[6px] ring-1 ring-black/10 dark:ring-white/10">
        <SlideAgenda />
      </div>
      <div className="overflow-hidden rounded-[6px] ring-1 ring-black/10 dark:ring-white/10">
        <SlideAgenda active="B" page={5} />
      </div>
    </div>
  )
}
