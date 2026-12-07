import { SlideMatrix } from "@/components/blocks/slide-matrix"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideMatrix />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. Tab through the dots to hear each score; labels nudge themselves clear of each other.
      </p>
    </div>
  )
}

export const notes = [
  "Dots are placed from 0–100 scores on both axes; the split line sits at `split` (default 50) and the highlighted quadrant gets the pale tint, its name in the accent.",
  "The two groups differ by shape, not only colour: solid ink for the first, a hollow ring for the second, so the matrix still reads in Mono and in greyscale print.",
  "Labels are placed greedily: each tries eight spots around its dot (right, left, above, below, then the diagonals) and takes the first that hits no dot, earlier label, quadrant name or edge; if none is free it takes the spot with the least overlap.",
  "Dots pop in once with a short stagger when the slide first appears; with reduced motion they are simply there.",
]
