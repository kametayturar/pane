"use client"

/**
 * Glass Backdrop – the colour behind Glass: soft colour fields under a fine dot grid, light and dark, static.
 *
 * Glass blurs and bends what is behind it, so over a flat page it reads as grey plastic. This is the one place a
 * Pane page may carry a colour field: the ground under the glass, never an object on it. The fields give the
 * frost colour to pick up; the dots give the refraction rim something to bend. Nothing moves.
 *
 * By default it shows only when Glass is on (`html[data-style="glass"]`); in Classic and Mono it is transparent,
 * so you can leave it in place and switch styles. `when="always"` shows it in every style.
 *
 * - `<GlassBackdrop fixed />` once, as the first child of your app: a fixed layer behind the whole page.
 * - `<GlassBackdrop>…</GlassBackdrop>` around one region: the fields sit behind its content only.
 *
 * ```tsx
 * <GlassDefs />
 * <GlassBackdrop fixed />
 * <App />   // with <html data-style="glass">
 * ```
 */

import * as React from "react"

import { cn } from "@/lib/utils"

export type GlassBackdropProps = {
  /** Cover the viewport behind the page (position: fixed, z-index -1). Default false: fill the wrapper. */
  fixed?: boolean
  /** "glass" (default): only under `html[data-style="glass"]`. "always": in every style. */
  when?: "glass" | "always"
  /** The dot grid over the fields. Default true. */
  dots?: boolean
  /** How strong the colour is, 0 to 1. Default 1; 0.6 suits a busy app, 1 a gallery or a hero. */
  strength?: number
  /** Content drawn over the backdrop (when not `fixed`). */
  children?: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export const DEFAULT_GLASS_BACKDROP = {
  fixed: false,
  when: "glass" as const,
  dots: true,
  strength: 1,
}

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const CSS = `
.gbd {
  --gbd-ground: #dfe3f6;
  --gbd-dot: rgb(255 255 255 / .6);
  --gbd-a: rgb(255 118 176); --gbd-b: rgb(70 140 255); --gbd-c: rgb(255 168 96); --gbd-d: rgb(146 104 255); --gbd-e: rgb(86 224 196);
  --gbd-s: 1;
  position: relative; isolation: isolate; min-width: 0;
}
:is(.dark, [data-theme="dark"]) .gbd {
  --gbd-ground: #0a0a16;
  --gbd-dot: rgb(255 255 255 / .1);
  --gbd-a: rgb(132 58 255); --gbd-b: rgb(28 116 250); --gbd-c: rgb(236 56 140); --gbd-d: rgb(18 176 160); --gbd-e: rgb(92 90 238);
}
.gbd[data-fixed] { position: fixed; inset: 0; z-index: -1; pointer-events: none }
.gbd-field { position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; border-radius: inherit }
.gbd-field::before, .gbd-field::after { content: ""; position: absolute; inset: 0 }
/* Five soft fields, one per corner and one in the middle; each fades to nothing well before the next. */
.gbd-field::before {
  background:
    radial-gradient(48% 58% at 8% 8%, color-mix(in oklab, var(--gbd-a) calc(var(--gbd-s) * 78%), transparent), transparent 70%),
    radial-gradient(44% 56% at 94% 8%, color-mix(in oklab, var(--gbd-b) calc(var(--gbd-s) * 80%), transparent), transparent 70%),
    radial-gradient(52% 60% at 80% 100%, color-mix(in oklab, var(--gbd-c) calc(var(--gbd-s) * 76%), transparent), transparent 70%),
    radial-gradient(46% 54% at 4% 98%, color-mix(in oklab, var(--gbd-d) calc(var(--gbd-s) * 72%), transparent), transparent 70%),
    radial-gradient(32% 40% at 52% 48%, color-mix(in oklab, var(--gbd-e) calc(var(--gbd-s) * 54%), transparent), transparent 72%),
    var(--gbd-ground);
}
.gbd[data-dots] .gbd-field::after { background: radial-gradient(var(--gbd-dot) 1px, transparent 1.4px) 0 0 / 22px 22px }
:is(.dark, [data-theme="dark"]) .gbd-field::before { opacity: .92 }

/* Only under Glass unless asked: Classic and Mono get nothing, so the page keeps its own ground. */
html:not([data-style="glass"]) .gbd[data-when="glass"] .gbd-field { display: none }
/* More contrast and forced colours: a plain ground, no colour behind the text. */
@media (prefers-contrast: more), (forced-colors: active) { .gbd-field::before { background: var(--gbd-ground) } .gbd-field::after { display: none } }
`

/**
 * Glass Backdrop: soft colour fields and a dot grid, the one colour field a Pane page allows, placed behind Glass so
 * it has something to blur and bend. Static; shows only when Glass is on unless `when="always"`.
 */
export function GlassBackdrop({
  fixed = DEFAULT_GLASS_BACKDROP.fixed,
  when = DEFAULT_GLASS_BACKDROP.when,
  dots = DEFAULT_GLASS_BACKDROP.dots,
  strength = DEFAULT_GLASS_BACKDROP.strength,
  children,
  className,
  style,
}: GlassBackdropProps) {
  return (
    <div
      className={cn("gbd", className)}
      data-fixed={fixed ? "" : undefined}
      data-when={when}
      data-dots={dots ? "" : undefined}
      aria-hidden={fixed ? true : undefined}
      style={{ "--gbd-s": Math.min(1, Math.max(0, strength)), ...style } as React.CSSProperties}
    >
      <div className="gbd-field" aria-hidden />
      {!fixed && children}
      <style href="gbd" precedence="default">
        {CSS}
      </style>
    </div>
  )
}

export default GlassBackdrop
