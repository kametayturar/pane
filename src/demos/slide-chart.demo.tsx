import { SlideChart } from "@/components/blocks/slide-chart"

export default function Demo() {
  return (
    <div className="flex w-full max-w-[1120px] flex-col gap-6 py-4">
      <SlideChart />
      <SlideChart
        kind="bar"
        section="A"
        title="Specialists that refitted their stores and built trade teams grew more than twice as fast as Northwind"
        titleKey="more than twice as fast"
        chartTitle="Revenue growth last fiscal year, %"
        data={[
          { label: "Harbor & Finch", value: 18 },
          { label: "Larkspur Living", value: 15 },
          { label: "Northwind", value: 6 },
          { label: "Home-goods market", value: 3 },
          { label: "Department stores", value: -2 },
          { label: "Discount furniture", value: -6 },
        ]}
        highlight={2}
        callout="Below both specialists"
        side={{
          stat: "2.5×",
          statLabel: "Each specialist grew at least two and a half times as fast as Northwind",
          points: [
            "Both refitted most stores within the last four years.",
            "Both run a trade desk for hotels and offices.",
            "The overall market grows about 3% a year.",
          ],
        }}
        takeaway="Northwind still beats the market, but the specialists show how much more the same shoppers will buy."
        takeawayKey="how much more"
        source="Source: company filings; industry panel data; team analysis. Invented example."
        page={3}
      />
      <p className="text-center text-[12px] text-neutral-400">
        Two 1920×1080 deck pages scaled to fit: a column chart with four tiles, and a horizontal bar chart with a stat card.
      </p>
    </div>
  )
}

export const notes = [
  "`kind` switches between vertical columns and horizontal bars; both share one scale routine that always includes zero, so negative values hang below or to the left of a single zero line.",
  "One bar is in the accent and carries the only callout; every other bar is the same grey, and values are written on the bars' ends instead of on an axis.",
  "Beside the chart sits either a 2×2 grid of concentration tiles (light grey cards, one number each) or a side card that leads with one big stat and three takeaways separated by hairlines.",
  "Bars grow from the zero line once, staggered, the first time the slide is on screen; with reduced motion they are simply there.",
]
