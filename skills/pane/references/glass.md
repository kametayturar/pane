# Glass – how Pane does Liquid Glass

Glass in Pane is three tiers on the same element. Every tier must look finished alone, because browsers and users
decide which one they get.

| Tier | Who gets it | What it is |
| --- | --- | --- |
| 0 · Solid | Reduced transparency, more contrast, forced colours, no `backdrop-filter` | Near-opaque tint (`.95`), normal shadow. |
| 1 · Frost | Every browser with `backdrop-filter` | Translucent tint + blur + saturate, a specular rim, a soft shadow. |
| 2 · Refraction | Chromium only, gated by `html[data-refract]` | Tier 1 plus an SVG displacement filter that bends the backdrop at the rim. |

## Tier 1 – frost and rim

- **Tint**: Tier 1 is the floor for browsers without refraction: light `rgb(255 255 255 / .40)` (floating `.38`), dark
  `rgb(20 20 28 / .48)` (floating `.46`). With refraction on (`html[data-refract]`) the tint thins to the 6-22% recipe plus a
  contrast margin: light `.24` (floating `.22`), dark `rgb(20 20 24 / .32)` (floating `.30`). The filter itself blurs the core only
  2-3px, so the tint and the stronger text floors carry contrast. Measure contrast on real backdrops: in a clone of the
  Pane repo, start `npx vite --port 5180` and run `node docs/review/glass-contrast.mjs --glass-only` (the script ships
  in the public repo). Without the repo, check each text colour against the lightest and darkest backdrop the glass
  sits on and keep body text at 4.5:1 or more.
- **Blur**: Tier 1 `blur(16px) saturate(1.8)` (floating `blur(18px)`), dark saturate 1.7. Tier 2 tail: light `saturate(1.8)
  brightness(1.06)`, dark `saturate(1.6) brightness(.8)`. Write the literal value on
  both `backdrop-filter` and `-webkit-backdrop-filter` (Safari ignores a variable there).
- **Rim**: inset shadows, not borders – a 1px all-round line, a crisp 1.5–2px highlight top-left, a dimmer one
  bottom-right, a short inner streak about 3px in, and a faint inset glow (kept low, or it adds haze). This lit edge is what makes it read as a thick, curved slab.
- **Shadow**: a hairline plus a soft drop, slightly blue-tinted in light mode.
- **Secondary text gets stronger** on glass (light: 96/84/72/58% ink, dark: 96/80/68/54%) because the backdrop moves under it.
  Check 4.5:1 against the real pixels behind the text, not the token.

## Tier 2 – refraction

`src/glass-defs.tsx` renders one hidden `<svg>` with filters `#pane-glass-<size>-<l|d>` for four size classes (tip, pill,
menu, card). Surfaces use `backdrop-filter: url(#pane-glass-menu-l) saturate(…)`.

- The **displacement map** is painted on a canvas from the rounded rectangle's signed distance: R/G hold the vector,
  B holds a rim mask. The bend is strongest at the rim and fades to zero at the inner edge of the bezel, so the
  centre stays flat and readable.
- **Vectors point inward.** An outward map samples outside the box and leaves a bright seam.
- **Lens profile** is `(1 - t)^1.5` across the bezel; bezel 44 (card), 40 (menu), 34 (pill), 14 (tip).
- **Dispersion** is explicit: red bends `scale x 1.08`, green `x 1`, blue `x .92` (`DISPERSION` in glass-defs.tsx).
- **Do not fold the backdrop**: keep the peak shift of the red channel (scale × 1.08 / 2) at or under about 0.65 × bezel, or text behind the rim garbles.
- **Rim and core are split**: the rim is the displaced image (with a ±8% red/green/blue spread (15% and even 12% showed a dashed pink/cyan fringe over dot grids) for a prismatic fringe
  and a tone shift per scheme); the centre is a plain blur. A filter cannot read CSS variables, so light and dark each
  get their own filter.
- **Gate in JS**, not `@supports`: `@supports (backdrop-filter: url(#x))` passes in Safari and Firefox, which then show
  nothing. Set `data-refract` only when `navigator.userAgentData.brands` includes Chromium and no reduced-transparency,
  more-contrast or forced-colours preference is on.

## Rules that break glass if you ignore them

1. **No glass on glass.** A glass surface inside another keeps a tint but drops its own `backdrop-filter`; a nested
   floating panel (a tooltip in a card) goes near-opaque. Many pieces draw their own glass card when Glass is on
   (the list is below): place those bare on the page, not inside a glass panel of yours.
2. **Backdrop roots.** `opacity < 1`, `filter`, `mask`, `mix-blend-mode`, `will-change: opacity` or
   `isolation: isolate` combined with a blended descendant on an ancestor makes it a backdrop root, and the glass inside sees
   only that ancestor. Animate the glass element itself, not a wrapper.
3. **Give it something to bend.** Glass over a flat colour looks like grey plastic. Put colour, shapes, photos or text
   behind it. The look bans gradients on objects; the ground behind Glass is the one exception and the only colour
   field a Pane page may carry (see "The ground behind Glass" below).
4. **Keep the surface tokens solid.** A piece's `--surface` is also used as text on accent buttons; paint the translucent
   tint only on the glass elements themselves.
5. **Verify with a diff**: screenshot a surface with `data-refract` on and off. The rim band should change clearly; the
   centre should barely change.

## The ground behind Glass

The look's rule is "dots, not gradients", and it holds for every object: cards, buttons, text, charts. The one
exception is the page ground under Glass, because glass has nothing to show without it. Keep it to soft colour fields
that fade out before they meet, plus a fine dot grid for the rim to bend; static, no animation, nothing on top of it
coloured the same way. In Classic and Mono the ground stays plain.

Use the `glass-backdrop` piece (`node add.mjs glass-backdrop`): `<GlassBackdrop fixed />` once as the first child of
the app paints it behind the whole page, only while `data-style="glass"` is on; wrapped around a region it fills that
region; `strength={0.6}` calms it for a busy app. Without the piece, paste this:

```css
html[data-style="glass"] body::before {
  content: ""; position: fixed; inset: 0; z-index: -1; pointer-events: none;
  background:
    radial-gradient(rgb(255 255 255 / .6) 1px, transparent 1.4px) 0 0 / 22px 22px,
    radial-gradient(48% 58% at 8% 8%, rgb(255 118 176 / .78), transparent 70%),
    radial-gradient(44% 56% at 94% 8%, rgb(70 140 255 / .8), transparent 70%),
    radial-gradient(52% 60% at 80% 100%, rgb(255 168 96 / .76), transparent 70%),
    radial-gradient(46% 54% at 4% 98%, rgb(146 104 255 / .72), transparent 70%),
    radial-gradient(32% 40% at 52% 48%, rgb(86 224 196 / .54), transparent 72%),
    #dfe3f6;
}
html[data-style="glass"].dark body::before {
  background:
    radial-gradient(rgb(255 255 255 / .1) 1px, transparent 1.4px) 0 0 / 22px 22px,
    radial-gradient(48% 58% at 8% 8%, rgb(132 58 255 / .72), transparent 70%),
    radial-gradient(44% 56% at 94% 8%, rgb(28 116 250 / .74), transparent 70%),
    radial-gradient(52% 60% at 80% 100%, rgb(236 56 140 / .7), transparent 70%),
    radial-gradient(46% 54% at 4% 98%, rgb(18 176 160 / .66), transparent 70%),
    radial-gradient(32% 40% at 52% 48%, rgb(92 90 238 / .5), transparent 72%),
    #0a0a16;
}
```

A fixed pseudo-element, not `background-attachment: fixed` (that janks on iOS Safari). A photo or the product's
own illustration works as well; a flat colour does not.

## Which pieces carry Glass, and which draw their own glass

Every piece carries its own Mono and Glass rules in its CSS (generated by `scripts/build-styles.py` between
`pane:looks` markers) and brings `pane-tokens` along when installed, so `data-style` works the same in your app as on
paneui.vercel.app. `llms.txt` says on every piece's line what it does in Glass, and the MCP `get_piece` answer repeats
it. The lists, kept in step with the registry on every build:

<!-- own-glass:start (written by scripts/build-llms.py) -->
- **Draw their own glass surface** (place them bare; never inside a glass panel of yours): `action-drum`, `agent-approvals`, `agent-memory`, `agent-orchestrator`, `agent-plan`, `agent-routines`, `agent-tasks`, `ai-answer`, `ai-chat`, `ai-composer`, `ai-side-panel`, `approval-card`, `beat-timeline`, `breakdown-list`, `browser-agent`, `change-summary`, `change-tree`, `chat-composer`, `check-grid`, `checkpoint-rail`, `cohort-retention`, `column-cube`, `combobox`, `command-menu`, `comment-thread`, `confidence-dither`, `control-bento`, `cursor-callout`, `cursor-walkthrough`, `dash-ribbon`, `data-grid`, `date-reel`, `decision-inbox`, `device-frames`, `diff-review`, `document-extract`, `drawer`, `dropzone`, `effort-sentence`, `email-draft`, `eval-suite`, `fill-in`, `filter-menu`, `funnel-chart`, `glossary-term`, `gouache-lake`, `grain-gradient`, `hatched-skies`, `hold-to-confirm`, `instrument-form`, `instrument-hero`, `instrument-pricing`, `instrument-shell`, `journey-flow`, `knowledge-base`, `landing-audience`, `landing-cta`, `landing-feature-grid`, `landing-feature-rows`, `landing-hero`, `landing-nav`, `landing-pricing`, `landing-steps`, `light-cards`, `light-form`, `market-terminal`, `mega-menu-morph`, `memory-panel`, `merge-range`, `metric-card`, `modal`, `model-arena`, `model-picker`, `mrr-waterfall`, `notification-stack`, `odometer`, `overlay-atlas`, `permission-request`, `plain-charts`, `plan-words`, `popover`, `profile-menu`, `progress-tracker`, `project-flow`, `prompt-cache`, `prompt-studio`, `provenance-trail`, `pulled-focus`, `race-bar-chart`, `radar-chart`, `range-bar`, `realtime-stream`, `reasoning-tree`, `report-tiles`, `ridgeline`, `run-health`, `run-scrubber`, `same-page`, `sankey-flow`, `scope-words`, `share-sheet`, `sheet-stack`, `slide-deck`, `smart-recommendation`, `spec-table`, `steer-swap`, `step-cards`, `step-diagram`, `streamgraph`, `sunburst`, `swipe-row`, `terminal-transcript`, `thinking-loader`, `thinking-state`, `thought-stack`, `tips-panel`, `toaster`, `token-scope`, `tool-call-card`, `tool-headline`, `tooltip`, `treemap`, `ui-sounds`, `undo-countdown`, `usage-forecast`, `usage-meter`, `writing-assistant`.
- **Carry Mono and Glass, no glass surface of their own** (put them on your glass panel if you want one): `action-morph`, `activity-rings`, `agent-loop`, `agent-team`, `agent-timeline`, `blur-crossfade`, `button`, `chalk-observatory`, `dash-burst`, `data-flow`, `dither-cards`, `dither-field`, `dither-image`, `empty-calendar`, `film-clock`, `ghosted-chat`, `glass-backdrop`, `glow-cloud`, `glow-keyboard`, `golden-hills`, `gradient-floor`, `gradient-text`, `grid-background`, `holo-card`, `integration-beam`, `integration-grid`, `kinetic-type`, `landing-faq`, `landing-footer`, `landing-proof`, `lead-sourcing`, `logo-cluster`, `logo-marquee`, `mcp-servers`, `message-actions`, `mixture-of-experts`, `multi-region-failover`, `number-ticker`, `otp-input`, `pastel-harbor`, `payment-flow`, `peek-icon`, `pencil-greenhouse`, `pipeline-steps`, `reaction-bar`, `readout-bar`, `segmented-control`, `shimmer-loader`, `slide-agenda`, `slide-before-after`, `slide-chart`, `slide-closing`, `slide-cover`, `slide-exec-summary`, `slide-issue-tree`, `slide-matrix`, `slide-options`, `slide-process`, `slide-roadmap`, `slide-scorecard`, `slide-table`, `slide-waterfall`, `slide-workplan`, `speculative-decoding`, `subtitle-track`, `tab-overload`, `team-invite`, `testimonial-wall`, `text-reveal`, `time-dial`, `vector-search`, `voice-orb`, `voice-recorder`.
- **Glass by design, in every style** (they are the glass): `control-center`, `dock`, `dot-matrix-number`, `glass-card`, `glass-menu`, `glass-segmented`, `glass-tabbar`, `morph-nav`, `neural-panels`, `now-playing`, `orbit-menu`, `telemetry-board`.
- **Same in every style** (no tokens of their own to restyle): `slot-text`.
- Screens carry their Mono and Glass rules the same way.
<!-- own-glass:end -->

## Your own surfaces

Style a panel, card or bar of your own with the same tokens the pieces read, so it matches them in every tier.
`pane-tokens` sets them on `<html>` under `data-style="glass"`: opaque by default, translucent where
`backdrop-filter` works, thinner with refraction on, opaque again under reduced transparency or more contrast.

| Token | Use it for |
| --- | --- |
| `--pane-tint`, `--pane-sheen`, `--pane-card` | A card or panel: background colour, the faint diagonal sheen, the rim and depth. |
| `--pane-tint-float`, `--pane-pop` | A floating surface (menu, popover, dialog): thicker tint, deeper shadow. |
| `--pane-tint-nested`, `--pane-tint-over` | A surface inside a glass surface (no blur of its own), and a floating one over it. |
| `--pane-t1` … `--pane-t4` | Text, strongest to faintest; the floors keep 4.5:1 on glass. `--pane-ink` for mixes. |
| `--pane-solid`, `--pane-accent`, `--pane-shadow` | An opaque fill, the accent, the hairline rim for chips and buttons. |
| `--pane-font`, `--pane-ease` | The Glass face and the one easing. |

```css
.panel { background: #fff; border-radius: 22px; box-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 2px rgb(0 0 0 / .05) }
html[data-style="glass"] .panel {
  background-color: var(--pane-tint); background-image: var(--pane-sheen); box-shadow: var(--pane-card); color: var(--pane-t1);
}
html[data-style="glass"] .panel .muted { color: var(--pane-t2) }
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  html[data-style="glass"] .panel { -webkit-backdrop-filter: blur(16px) saturate(1.8); backdrop-filter: blur(16px) saturate(1.8) }
  html[data-style="glass"].dark .panel { -webkit-backdrop-filter: blur(16px) saturate(1.7); backdrop-filter: blur(16px) saturate(1.7) }
  html[data-style="glass"][data-refract] .panel { -webkit-backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06); backdrop-filter: url(#pane-glass-card-l) saturate(1.8) brightness(1.06) }
  html[data-style="glass"].dark[data-refract] .panel { -webkit-backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8); backdrop-filter: url(#pane-glass-card-d) saturate(1.6) brightness(.8) }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  html[data-style="glass"] .panel { -webkit-backdrop-filter: none; backdrop-filter: none }
}
```

The `backdrop-filter` values are literal on purpose (Safari ignores a variable there); the refraction filters come from
`<GlassDefs />`. Something inside your panel that is glass in its own right (a piece from the first list above) goes
next to the panel, not in it.

## Not built yet

- **Backdrop-aware tone** (sample the backdrop, flip light/dark and tint per surface) needs a JS sampler; it is left out until it can be small and safe.
- **Blend-mode text** (multiply or plus-lighter on headlines): a blended descendant under a `backdrop-filter` blanks it in Chrome, so it is not shipped.
