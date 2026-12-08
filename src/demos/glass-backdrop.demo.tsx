import { GlassBackdrop } from "@/components/ui/glass-backdrop"
import { MetricCard } from "@/components/ui/metric-card"

// A surface of your own, styled with the Glass tokens: the recipe in the playbook's glass guide, word for word.
const CSS = `
.gbx-region { border-radius: 24px; padding: clamp(20px, 5vw, 56px); display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); align-items: start }
.gbx-panel { border-radius: 22px; padding: 20px 22px; background: #fff; color: rgb(0 0 0 / .88);
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 2px rgb(0 0 0 / .05); font: 13px/20px var(--pane-font, Inter, ui-sans-serif, system-ui, sans-serif) }
.dark .gbx-panel { background: #1c1c1e; color: rgb(255 255 255 / .9); box-shadow: 0 0 0 .5px rgb(255 255 255 / .1) }
.gbx-panel h4 { margin: 0 0 4px; font-size: 15px; font-weight: 600 }
.gbx-panel p { margin: 0; color: color-mix(in oklab, currentColor 62%, transparent) }
.gbx-panel dl { margin: 16px 0 0; display: grid; grid-template-columns: 1fr auto; gap: 8px 16px; font-variant-numeric: tabular-nums }
.gbx-panel dt { color: color-mix(in oklab, currentColor 62%, transparent) }
.gbx-panel dd { margin: 0; text-align: right }
html[data-style="mono"] .gbx-panel { border-radius: 4px; box-shadow: 0 0 0 1px rgb(0 0 0 / .14); font-family: "Geist Mono", ui-monospace, monospace }
html[data-style="mono"].dark .gbx-panel { background: #0a0a0a; box-shadow: 0 0 0 1px rgb(255 255 255 / .16) }

html[data-style="glass"] .gbx-panel { background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card); color: var(--pane-t1) }
html[data-style="glass"] .gbx-panel :is(p, dt) { color: var(--pane-t2) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .gbx-panel { -webkit-backdrop-filter: blur(16px) saturate(1.8); backdrop-filter: blur(16px) saturate(1.8) }
  html[data-style="glass"].dark .gbx-panel { -webkit-backdrop-filter: blur(16px) saturate(1.7); backdrop-filter: blur(16px) saturate(1.7) }
  html[data-style="glass"][data-refract] .gbx-panel { -webkit-backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06); backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06) }
  html[data-style="glass"].dark[data-refract] .gbx-panel { -webkit-backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8); backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .gbx-panel { -webkit-backdrop-filter: none; backdrop-filter: none }
}
`

export default function Demo() {
  return (
    <div className="mx-auto flex w-full flex-col gap-4" style={{ maxWidth: 1040 }}>
      <style href="gbx" precedence="default">
        {CSS}
      </style>
      <GlassBackdrop when="always" className="gbx-region">
        <section className="gbx-panel" aria-labelledby="gbx-title">
          <h4 id="gbx-title">Close, March</h4>
          <p>Your own panel, styled with the Glass tokens. Sample figures.</p>
          <dl>
            <dt>Bank lines matched</dt>
            <dd>1,184 of 1,206</dd>
            <dt>Waiting for a person</dt>
            <dd>22</dd>
            <dt>Day of close</dt>
            <dd>2</dd>
          </dl>
        </section>
        <MetricCard />
      </GlassBackdrop>
    </div>
  )
}

export const notes = [
  "The fields are five radial gradients, one per corner and one in the middle, each fading out at 70% of its radius so no two meet hard; a 1px dot every 22px sits on top. The colours come in through `color-mix`, so `strength` scales them all at once. There is no animation and no JavaScript.",
  "It is the one colour field the look allows: a ground for Glass, never a fill on an object. By default it paints only under `html[data-style=\"glass\"]` and is transparent in Classic and Mono, so it can stay in the tree while the style changes. More contrast and forced colours get the plain ground.",
  "`fixed` puts it behind the whole page (`position: fixed; inset: 0; z-index: -1`) instead of `background-attachment: fixed`, which janks on iOS Safari. Wrapped around a region it uses `isolation: isolate` so its layer stays behind that region's content, and the glass inside still sees it.",
  "The left panel is the playbook's recipe for your own surface (`--pane-tint`, `--pane-sheen`, `--pane-card`, a literal `backdrop-filter`). The Metric Card on the right draws its own glass card when Glass is on, so it is placed bare, not inside a glass panel.",
]
