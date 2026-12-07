import { SlideTable } from "@/components/blocks/slide-table"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideTable />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. A real table with column headers; rating dots read as “Margin: 3 of 4”.
      </p>
    </div>
  )
}

export const notes = [
  "The table is a native <table> with a caption, column headers and a row header per row, so a screen reader announces each cell with its column and channel.",
  "Column widths come from relative weights in the data and are written into a <colgroup> with table-layout: fixed, so long text wraps inside its column instead of pushing the others around.",
  "Ratings are four small circles: filled up to the score, hollow after it, wrapped in role=img with a label such as 'Margin: 3 of 4'. In the highlighted row they switch to the accent.",
  "Rows are separated by hairlines only, and the highlighted row sits on the pale tint with rounded ends; the hairline above it is removed so the tint reads as one band.",
  "The guardrail strip is a row of figures with a hairline on top, not boxes; it fades in after the rows rise in once.",
]
