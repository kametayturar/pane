import { SlideScorecard } from "@/components/blocks/slide-scorecard"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideScorecard />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. Status reads by shape first; only off track takes the destructive tone.
      </p>
    </div>
  )
}

export const notes = [
  "The scorecard is a real table with column and row headers, so a screen reader reads each metric as one row: value, target, trend, status, action.",
  "Status is a shape before it is a colour: a filled dot for on track, an outlined triangle for at risk, a filled square for off track. Only off track takes the destructive tone, on its shape and its word, so the one problem on the page is the one thing that is red.",
  "Each sparkline is a small SVG path scaled to the metric's own range, with the target as a dashed hairline on the same scale, so the gap to target shows without another number.",
  "A count of each status sits beside the caption, so the committee sees the shape of the page before reading a row.",
  "Rows rise in one after another on first view; with reduced motion the table is simply there.",
]
