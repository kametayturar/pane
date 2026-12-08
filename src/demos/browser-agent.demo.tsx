import * as React from "react"

import { BrowserAgent, type BrowserAgentStep } from "@/components/ui/browser-agent"

/** A second run on the same page that fails at the promo code, to show the one coloured state. */
const FAILING: BrowserAgentStep[] = [
  { id: "open", verb: "Open", target: "northwind.example/checkout", result: "Checkout loaded" },
  { id: "name", verb: "Type", target: "Full name", at: "name", value: "Ada Okafor", result: "Filled from the request" },
  { id: "promo", verb: "Apply", target: "Code SPRING25", at: "promo", result: "Code expired on 30 Nov", fails: true },
  { id: "submit", verb: "Click", target: "Submit order", at: "submit", result: "Order placed" },
]

export default function Demo() {
  const [log, setLog] = React.useState("Watching the agent")
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full max-w-[1040px] flex-col gap-10">
      <div className="flex flex-col gap-2">
        <BrowserAgent
          key={run}
          onPause={(p) => setLog(p ? "Paused" : "Resumed")}
          onTakeOver={() => setLog("You took over the browser")}
          onHandBack={() => setLog("Handed back to the agent")}
          onApprove={(s) => setLog(`Approved: ${s.target}`)}
          onDeny={(s) => setLog(`Stopped before: ${s.target}`)}
          onStatusChange={(s) => setLog(`Status: ${s}`)}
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
      <BrowserAgent steps={FAILING} agentName="Scout" />
    </div>
  )
}

export const notes = [
  "The page in the frame is markup drawn on a fixed 640 × 400 stage; a `ResizeObserver` writes the frame's width ÷ 640 into a `--bwa-scale` variable, so the page scales like a screenshot and never reflows.",
  "Each step names an element by its `data-bwa-target`. The run reads that element's box once per step from `offsetLeft`/`offsetTop` (layout values the scale transform doesn't touch) and moves the cursor and highlight there with a CSS transform transition on the one easing curve.",
  "The run is a small phase machine – move, wait, act – driven by timeouts in one effect. Pausing, taking over or scrolling the piece off screen (an `IntersectionObserver`) just stops the effect, and the run picks up from the same phase.",
  "A step with `approval` ends its move as `waiting`: a row opens under the page by animating `grid-template-rows` from 0fr to 1fr, so the question never covers the button it is about.",
  "With reduced motion every transition and animation is switched off, so the cursor jumps from target to target and nothing ripples; the log and the page state still change step by step.",
]
