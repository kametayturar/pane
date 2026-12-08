import { SlideOptions } from "@/components/blocks/slide-options"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideOptions />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. Only the recommended option changes: an accent ring and the word, nothing more.
      </p>
    </div>
  )
}

export const notes = [
  "The three options are equal hairline cards on a column grid, because they are separate objects the room compares side by side; the same criteria sit in the same rows, so the eye can read across.",
  "Ratings use the deck's 0–4 dot system: four dots, filled up to the score and hollow after it, each set labelled for screen readers (\"Revenue upside: 4 of 4\").",
  "The recommended card changes in three places only: an inset accent ring, the plain word \"Recommended\", and its dots and impact figure in the accent. There is no badge or tinted fill.",
  "Cost and impact sit at the foot of each card under an ink rule, pushed down with margin-top: auto so the figures line up across the three cards whatever the descriptions wrap to.",
  "The dark banner is the page's governing message, saying why; the cards rise in one after another on first view, and with reduced motion the page is simply there.",
]
