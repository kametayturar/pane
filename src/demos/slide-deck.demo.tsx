import { SlideAgenda } from "@/components/blocks/slide-agenda"
import { DEFAULT_SLIDE_CHART, SlideChart } from "@/components/blocks/slide-chart"
import { SlideClosing } from "@/components/blocks/slide-closing"
import { SlideCover } from "@/components/blocks/slide-cover"
import { DEFAULT_SLIDE_DECK, SlideDeck, type SlideDeckSlide } from "@/components/blocks/slide-deck"
import { DEFAULT_SLIDE_EXEC_SUMMARY, SlideExecSummary } from "@/components/blocks/slide-exec-summary"
import { DEFAULT_SLIDE_MATRIX, SlideMatrix } from "@/components/blocks/slide-matrix"
import { DEFAULT_SLIDE_ROADMAP, SlideRoadmap } from "@/components/blocks/slide-roadmap"
import { DEFAULT_SLIDE_TABLE, SlideTable } from "@/components/blocks/slide-table"
import { DEFAULT_SLIDE_WATERFALL, SlideWaterfall } from "@/components/blocks/slide-waterfall"

export const notes = [
  "A slide is `{ title, notes, content }`. Every Pane slide draws on a fixed 1920×1080 canvas and scales itself to its container, so the deck only has to give it a 16:9 box: the same element fills the stage, a thumbnail in the overview and, in fullscreen, a box sized with `min(100cqw, 100cqh × 16/9)`.",
  "The cut is two stacked layers keyed by slide index: the new one fades in over 200ms on the one curve while the old one stays under it, then the old layer is dropped. With reduced motion only the new layer renders, an instant cut.",
  "Keys live on the deck's own region (it takes focus), not on the window, so two decks on one page never fight. Space on a focused button presses the button instead of advancing. The overview is a grid of buttons: arrows move by one or by a row (the row length is read from the buttons' positions), Enter opens, Esc returns focus to the deck.",
  "Thumbnails render inside `[data-slide-still]`, which Pane slides read to skip their entrance build. Each move is announced through a polite live region as \"Slide 5 of 10: <title>\"; the timer renders itself once a second only while it runs, so the slides never re-render for the clock.",
  "Without `content` a slide is drawn as plain text on the same system, which makes `DEFAULT_SLIDE_DECK` a complete outline you can present before any chart exists.",
]

const d = DEFAULT_SLIDE_DECK.slides

// The built-in Northwind talk: ten slides, with the agenda reused as the divider before the growth levers.
// Page numbers follow the deck order, so each footer matches the counter (the cover carries none).
const lines = DEFAULT_SLIDE_EXEC_SUMMARY.lines.map((l, i) => ({ ...l, page: [4, 6, 7, 8, 9][i] ?? l.page }))
const slides: SlideDeckSlide[] = [
  { ...d[0], content: <SlideCover /> },
  { ...d[1], content: <SlideAgenda page={2} /> },
  { ...d[2], title: DEFAULT_SLIDE_EXEC_SUMMARY.title, content: <SlideExecSummary page={3} lines={lines} /> },
  { ...d[3], title: DEFAULT_SLIDE_CHART.title, content: <SlideChart page={4} /> },
  { ...d[4], content: <SlideAgenda active="B" page={5} /> },
  { ...d[5], title: DEFAULT_SLIDE_WATERFALL.title, content: <SlideWaterfall page={6} /> },
  { ...d[6], title: DEFAULT_SLIDE_MATRIX.title, content: <SlideMatrix page={7} /> },
  { ...d[7], title: DEFAULT_SLIDE_TABLE.title, content: <SlideTable page={8} /> },
  { ...d[8], title: DEFAULT_SLIDE_ROADMAP.title, content: <SlideRoadmap page={9} /> },
  { ...d[9], content: <SlideClosing page={10} /> },
]

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <SlideDeck slides={slides} label="Northwind Home five-year plan" minutes={15} defaultNotesOpen />
    </div>
  )
}
