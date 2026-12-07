import { DEFAULT_REPORT_TILES, ReportTiles } from "@/components/ui/report-tiles"

export default function Demo() {
  return (
    <div className="mx-auto flex w-full flex-col gap-10" style={{ maxWidth: 1120 }}>
      {/* 1 · A handoff page's "What changed": one tile per area, details on click */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 px-1">
          <h3 className="m-0 text-[15px] font-medium text-neutral-900 dark:text-neutral-100">What changed</h3>
          <p className="m-0 max-w-[62ch] text-[13px] leading-5 text-neutral-500 dark:text-neutral-400">
            Harbor &amp; Finch billing, round three. One tile per area; open one for the problem, its cause, the change, how it was checked and the lesson.
          </p>
        </div>
        <ReportTiles tiles={DEFAULT_REPORT_TILES} />
      </section>

      {/* 2 · A narrow column: the same tiles drop to two, then one */}
      <section className="flex flex-col gap-4" style={{ maxWidth: 520 }}>
        <h3 className="m-0 px-1 text-[15px] font-medium text-neutral-900 dark:text-neutral-100">In a narrow column</h3>
        <ReportTiles tiles={DEFAULT_REPORT_TILES.slice(0, 2)} label="Two areas" minTileWidth={220} />
      </section>
    </div>
  )
}

export const notes = [
  "Each tile is one real button with `aria-haspopup=\"dialog\"`. Its strip shows before and after side by side, either as a short value in large type with a note under it, or as a tiny screenshot; the before side is a step quieter so the eye lands on the result. Columns come from `repeat(auto-fill, minmax(min(100%, var(--rpt-min)), 1fr))` inside a container, so the grid follows the space it is given rather than the window.",
  "The detail is a real modal dialog portalled to `<body>`: every other child of the body goes `inert`, the page stops scrolling (the scrollbar's width is given back as padding), focus moves to the card and returns to the tile on close, Tab wraps inside, and Escape or a press on the scrim closes it. It is 480px wide, scrolls inside, and has one hairline and one soft shadow.",
  "Screenshots in the dialog are normal-size thumbnails. Each opens a full-screen viewer with its caption; the viewer takes Escape first (it marks the key handled), so one press closes only the viewer and focus goes back to the thumbnail.",
  "The dialog's Learn part sits under a hairline: why this kind of bug happens in general, and the lesson beyond this codebase. Field names can be renamed with `labels` for pages written in other words.",
]
