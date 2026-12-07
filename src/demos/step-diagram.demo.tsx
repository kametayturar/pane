import { DEFAULT_STEP_DIAGRAM, StepDiagram } from "@/components/ui/step-diagram"

export default function Demo() {
  return (
    <div className="mx-auto flex w-full flex-col gap-8" style={{ maxWidth: 1040 }}>
      {/* 1 · The whole pipeline of a change, end to end, with the parts it added marked "new" */}
      <StepDiagram {...DEFAULT_STEP_DIAGRAM} />

      <>
        {/* 2 · The changed part on its own, as a row */}
        <StepDiagram
          title="Downloading a long invoice as PDF"
          layout="row"
          nodes={[
            { id: "browser", label: "Download PDF", file: "src/screens/invoice.tsx", caption: "The person clicks Download PDF on an invoice with 120 lines." },
            { id: "api", label: "API request", file: "api/invoices/pdf.ts", caption: "The request no longer renders anything. It puts one job on the queue and answers in about 90 ms." },
            { id: "queue", label: "Render queue", file: "jobs: render-pdf", changed: true, caption: "The job waits its turn. Two clicks still make two jobs: the open issue in the checks." },
            { id: "worker", label: "PDF worker", file: "workers/render-pdf.ts", changed: true, caption: "The worker renders at about 1 s a page, emails a link, and retries three times if the renderer fails." },
          ]}
          edges={[
            { from: "browser", to: "api", label: "POST" },
            { from: "api", to: "queue", label: "enqueue" },
            { from: "queue", to: "worker", label: "drain" },
          ]}
        />

        {/* 3 · A sequence as a column: how the migration was rolled out */}
        <StepDiagram
          className="max-w-[460px]"
          title="Rolling out migration 0042"
          layout="column"
          replay={false}
          nodes={[
            { id: "dry", label: "Dry run on a snapshot", file: "0042_due_at.sql", caption: "Run on last night's copy of production first: 18,204 rows in 3.1 s, no nulls left." },
            { id: "fill", label: "Add and backfill due_at", file: "invoices.due_at", changed: true, caption: "The column is added, filled from issued_at plus each invoice's terms, then indexed." },
            { id: "read", label: "Switch the readers", file: "list · email · dashboard", caption: "The list, the reminder email and the dashboard read the column; all three now count 312 overdue." },
          ]}
          edges={[
            { from: "dry", to: "fill", label: "clean" },
            { from: "fill", to: "read", label: "indexed" },
          ]}
        />
      </>
    </div>
  )
}

export const notes = [
  "The drawing is plain SVG computed from data: each node gets a slot in a row, a column or a grid, and each edge is routed from the slots it joins (a straight line between neighbours, an arch over a skipped node, an S-curve into the next row, a bow beside a column). A ResizeObserver reads the space once per resize; when a row would shrink its text below about 85% it wraps into fewer columns, and a phone gets a column, so labels stay readable instead of scaling down.",
  "Stepping sets one attribute per node and edge: the active node and the edge coming into it from the previous step take the accent, earlier stages stay at 62% opacity and later ones at 32%, so the eye follows the path as it grows. The caption under the drawing is a polite live region and crossfades through a short blur when the step changes.",
  "Back and Next are buttons, the scrubber is a native range input (arrow keys, Home and End, and its `aria-valuetext` names the stage), and clicking a node jumps to its step. Replay plays every step once from the first and stops at the end; any other control stops it.",
  "`changed: true` marks a node a change added with a hairline accent outline and the word “new” in plain text, so one drawing can show the whole pipeline with the change marked. Draw the changed part before and after as two diagrams side by side.",
]
