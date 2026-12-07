import { SlideRoadmap } from "@/components/blocks/slide-roadmap"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-4 py-4">
      <SlideRoadmap />
      <p className="text-center text-[12px] text-neutral-400">
        A 1920×1080 deck page scaled to fit. Phases draw left to right once; the decisions are numbered because they come in order.
      </p>
    </div>
  )
}

export const notes = [
  "Phases sit on a CSS grid with one equal column each; a single hairline runs behind the numbered circles and a thin chevron sits in each gap, so the flow reads as a sequence without arrows or boxes.",
  "The first phase's circle is filled ink to mark where the plan starts; the rest are warm outlines with warm numbers.",
  "The investment card leads with the total as the page's one big numeral, then splits it in a thin stacked bar whose segment widths come from the parts' amounts, with each value labelled directly under its segment.",
  "The decisions block is the dark governing-message banner: numbered, with one key phrase per decision in the accent tuned for a dark ground.",
  "On first view the track scales in from the left, the phases rise one after another and the bar segments grow; with reduced motion everything is simply there.",
]
