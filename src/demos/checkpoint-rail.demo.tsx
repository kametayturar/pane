import * as React from "react"

import { CheckpointRail } from "@/components/ui/checkpoint-rail"

export default function Demo() {
  const [log, setLog] = React.useState("Select a checkpoint, then restore or fork")
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-2">
      <CheckpointRail
        key={run}
        onSelect={(c) => setLog(`Selected ${c.time}`)}
        onRestore={(c, gone) => setLog(`Restored to ${c.time}, discarded ${gone.map((g) => g.time).join(", ")}`)}
        onFork={(c) => setLog(`Forked from ${c.time}`)}
      />
      <p className="flex items-center gap-3 px-1 text-[12px] text-neutral-500 dark:text-neutral-400" aria-live="polite">
        <span>{log}</span>
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="rounded-md px-1.5 py-0.5 underline-offset-2 hover:text-neutral-900 hover:underline dark:hover:text-white"
        >
          Reset
        </button>
      </p>
    </div>
  )
}

export const notes = [
  "The rail is one `listbox` with `aria-activedescendant`: focus stays on the list while Up/Down, Home and End move the selection, and Enter asks to restore the selected checkpoint.",
  "What restoring would discard is derived, not stored: the checkpoints between the selection and the current one fade and strike through, and their file changes are summed per path into the panel below.",
  "Restore asks first because it can't be undone, and the question names the count (\"Discard 3 later steps\"); Fork is the safe alternative and never asks.",
  "The panel's height glides between measured pixel values (a `ResizeObserver` feeding a CSS height transition), and discarded rows blur out before they leave the list.",
  "Uncontrolled, the rail drops the discarded checkpoints itself; pass `checkpoints` and `current` from your run store and it follows them instead.",
]
