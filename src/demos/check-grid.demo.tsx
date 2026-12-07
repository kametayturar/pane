import { CheckGrid, DEFAULT_CHECK_GRID } from "@/components/ui/check-grid"

export default function Demo() {
  return (
    <div className="mx-auto flex w-full flex-col gap-4" style={{ maxWidth: 960 }}>
      {/* A verification report's checks: one square per check, grouped by area, details on click */}
      <div className="flex flex-col gap-1 px-1">
        <h3 className="m-0 text-[15px] font-medium text-neutral-900 dark:text-neutral-100">Checks</h3>
        <p className="m-0 max-w-[62ch] text-[13px] leading-5 text-neutral-500 dark:text-neutral-400">
          Harbor &amp; Finch billing, round three, on staging. Point at a square for its name; open it for how it was run and what was seen.
        </p>
      </div>
      <CheckGrid groups={DEFAULT_CHECK_GRID} />
    </div>
  )
}

export const notes = [
  "State is carried by shape first: passed is a solid square, passed in automated tests only is cut diagonally in half, not tested is a hollow outline, and failed is a hollow square with an X, the only mark in the destructive colour. In Mono the destructive colour becomes ink, and every state still reads.",
  "The sentence on top is worked out from the states (passed plus automated-only, out of all), the bar is one flex segment per state sized by its count, and the legend names each shape with its count, so the bar never needs a hover to be read.",
  "The squares are a roving tabindex: one Tab stop for the whole grid, Left and Right move along the list, Up and Down move to the same position in the next or previous group, Home and End stay in a row (with Ctrl, the whole grid), and Enter or Space opens the check. A focused or pointed-at square shows a one-line tip above it; every square's accessible name already says its check and state.",
  "Opening a check shows a real modal dialog portalled to `<body>`: what was checked, how, the observed value, evidence as code, screenshots that open full screen, and an optional Learn note. The rest of the page goes inert, Tab wraps inside, Escape or a press outside closes it, and focus returns to the square.",
]
