import { SlideBeforeAfter } from "@/components/blocks/slide-before-after"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideBeforeAfter />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. Today reads grey, the plan reads ink, and one row carries the page.
      </p>
    </div>
  )
}

export const notes = [
  "Each row is one grid with five columns (dimension, today, arrow, future, change) shared with the header, so every column lines up without a table layout; the rows split the free height evenly, so four or six rows fill the same page.",
  "The today column is set in the secondary grey and the future column in ink, so the eye moves from the past to the plan; the arrow between them is a 2px stroke in currentColor that turns to the accent on the highlighted row.",
  "The change column is right-aligned and bold, so the deltas (\"−4 days\", \"2 → 1 systems\") read down as one list; leave every `delta` out and the column disappears.",
  "At most one row is highlighted: a pale tint behind it, its dimension, arrow and delta in the accent. There is no badge or coloured pill.",
  "The grid carries table roles (row header per row, column headers once) for screen readers. On first view the rows rise in one after another and the future text and deltas settle in after them; with reduced motion the page is simply there.",
]
