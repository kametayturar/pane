import { SlideWorkplan } from "@/components/blocks/slide-workplan"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideWorkplan />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. The critical path is the one accent line through the plan; bars grow in once.
      </p>
    </div>
  )
}

export const notes = [
  "Each workstream is a row on a two-column grid (name, lane); bars are absolutely placed in the lane by percentage, from column units, so halves and quarters of a column work and the chart never needs measuring.",
  "Critical bars take the accent; one SVG under the rows joins each critical bar's end to the next one's start with an elbow. The SVG stretches to the rows with preserveAspectRatio=\"none\", and vector-effect keeps the stroke a true 3px.",
  "Milestones are rotated squares with a paper-coloured ring, so they sit cleanly on a bar's end; a label goes to the right of the diamond unless the chart runs out, then to the left.",
  "Only the group boundaries (quarters) are drawn as gridlines; the today line is ink and runs through the header with its label on a paper chip.",
  "Each row also carries a screen-reader line (span, owner, critical path, milestones). On first view the bars grow in from the left row by row, then the diamonds, the path and the today line; with reduced motion the plan is simply there.",
]
