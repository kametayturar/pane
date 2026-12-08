import { SlideIssueTree } from "@/components/blocks/slide-issue-tree"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideIssueTree />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. The tree builds once, left to right; each status is a shape and a word.
      </p>
    </div>
  )
}

export const notes = [
  "The key question sits in the dark governing-message block; sub-questions and hypotheses are nested lists laid out with flexbox, so screen readers hear the tree as lists inside lists.",
  "Connectors are pure CSS: each node draws its own horizontal stub (::before) and its share of the vertical spine (::after), with the first child's spine starting at its middle and the last child's ending there. No measuring, so the elbows stay exact whatever the text wraps to.",
  "Status is a small SVG shape plus a plain word: a filled dot for supported, a ring for open, a cross for rejected. Rejected hypotheses step back to the secondary grey; nothing is a coloured pill.",
  "One branch can be highlighted: its question moves onto the pale tint in the accent, and its connectors switch to the accent through one inherited custom property.",
  "On first view the key question slides in, then the stubs scale out from the left, then the sub-questions and the hypotheses follow, column by column; with reduced motion the tree is simply there.",
]
