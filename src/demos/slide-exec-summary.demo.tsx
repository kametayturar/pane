import { SlideExecSummary } from "@/components/blocks/slide-exec-summary"

export const notes = [
  "An executive summary is the deck in one page, built top-down: the action title states the answer, the dark banner gives the governing thought, and Situation, Complication and Question explain why the question matters. The numerals and the key lines prove it and point to the pages behind each claim.",
  "Key phrases are plain data: `{ text, accent }` names a phrase inside the sentence, and the slide wraps that phrase in a `<b>` set in the accent (lightened on the dark banner with `color-mix` so it keeps contrast). Nothing is parsed from markup.",
  "The page is a flex column on a 1920×1080 canvas: the tracker, title, banner and cards keep their natural height, the numerals row takes what is left, and the takeaway bar and footer sit at the bottom. A ResizeObserver scales the canvas to its container.",
  "Every illustrative figure carries the word \"assumption\" under its label, so a reader never mistakes a model number for a reported one.",
]

export default function Demo() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8">
      <div className="overflow-hidden rounded-[6px] ring-1 ring-black/10 dark:ring-white/10">
        <SlideExecSummary />
      </div>
    </div>
  )
}
