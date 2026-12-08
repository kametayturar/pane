#!/usr/bin/env node
/**
 * slides-to-pptx – turn a Pane slide deck (plain JSON) into an editable PowerPoint file.
 *
 *   node scripts/slides-to-pptx.mjs docs/examples/northwind-deck.json output/r11/northwind-deck.pptx
 *
 * Input: { deck: { title, author, company, sections, accent? }, slides: [{ type, notes, ...props }] }
 * `type` is the Pane piece without "slide-" (cover, agenda, exec-summary, chart, waterfall, matrix, table,
 * roadmap, closing); the other fields are that piece's props, exactly as in its DEFAULT_<NAME> constant.
 * An agenda with `active` becomes a section divider. `notes` goes into the PowerPoint notes field.
 *
 * Output: a 13.33 × 7.5 in (16:9) deck that mirrors the 1920×1080 Pane canvas one to one (144 px per inch,
 * so a Pane font size in px is half of it in pt). Everything is native and editable: text in text boxes,
 * titles in title placeholders, charts as PowerPoint chart parts with embedded data, the comparison as a real
 * table. Uses pptxgenjs (devDependency) and its jszip for a small post-pass (theme colours, scatter labels).
 */
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const PptxGenJS = require("pptxgenjs")
const JSZip = require(require.resolve("jszip", { paths: [path.dirname(require.resolve("pptxgenjs"))] }))

const [inFile, outFile] = process.argv.slice(2)
if (!inFile || !outFile) {
  console.error("usage: node scripts/slides-to-pptx.mjs <deck.json> <out.pptx>")
  process.exit(1)
}
const input = JSON.parse(fs.readFileSync(inFile, "utf8"))
const deck = input.deck ?? {}

/* -------------------------------------------------------------------------- */
/*                         Tokens (the Pane slide system)                     */
/* -------------------------------------------------------------------------- */

const T = {
  ink: "0F1419", paper: "FFFFFF", accent: (deck.accent ?? "0060E2").replace("#", "").toUpperCase(), warm: "A8742C",
  g1: "4A5260", g2: "8A919C", g3: "E4E7EB", tint: "EEF3FB",
  card: "F4F5F7", bar: "C5C9D0", dotOff: "D3D7DC", connector: "B0B5BD",
  accentOnInk: "5B95EE", warmOnInk: "C4975B", textOnInk: "C9CDD3", ring: "2A2F36",
}
const FONT = "Arial" // ships with Office on Mac and Windows; metric-safe in renders
const px = (n) => n / 144 // Pane canvas px → inches
const fs_ = (n) => n / 2 // Pane px font size → pt

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

/** Split `text` around `key` and colour the key; returns pptxgenjs runs. */
function marked(text, key, color, accentColor, keyBold = true) {
  const t = typeof text === "string" ? text : text?.text ?? ""
  const k = typeof text === "object" && text ? text.accent : key
  const i = k ? t.indexOf(k) : -1
  if (i < 0) return [{ text: t, options: { color } }]
  const runs = []
  if (i > 0) runs.push({ text: t.slice(0, i), options: { color } })
  runs.push({ text: k, options: { color: accentColor, bold: keyBold } })
  if (i + k.length < t.length) runs.push({ text: t.slice(i + k.length), options: { color } })
  return runs
}

function text(slide, content, o) {
  slide.addText(content, {
    x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h),
    fontFace: FONT, fontSize: fs_(o.size ?? 26), color: o.color ?? T.ink, bold: o.bold ?? false,
    align: o.align ?? "left", valign: o.valign ?? "top", margin: 0, isTextBox: true,
    ...(o.lineSpacingMultiple ? { lineSpacingMultiple: o.lineSpacingMultiple } : {}),
    ...(o.vert ? { vert: o.vert } : {}),
    ...(o.paraSpaceAfter ? { paraSpaceAfter: o.paraSpaceAfter } : {}),
    ...(o.name ? { objectName: o.name } : {}),
  })
}

function box(slide, o) {
  const shape = o.radius ? "roundRect" : o.ellipse ? "ellipse" : "rect"
  slide.addShape(shape, {
    x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h),
    fill: o.fill ? { color: o.fill } : { type: "none" },
    line: o.line ? { color: o.line, width: o.lineWidth ?? 0.75 } : { type: "none" },
    ...(o.radius ? { rectRadius: px(o.radius) } : {}),
    ...(o.name ? { objectName: o.name } : {}),
  })
}

function line(slide, x1, y1, x2, y2, color, width = 0.75, extra = {}) {
  slide.addShape("line", {
    x: px(Math.min(x1, x2)), y: px(Math.min(y1, y2)), w: px(Math.abs(x2 - x1)), h: px(Math.abs(y2 - y1)),
    line: { color, width, ...extra },
    ...(x2 < x1 !== y2 < y1 && x1 !== x2 && y1 !== y2 ? { flipV: true } : {}),
  })
}

const fmt = (v, { prefix = "", suffix = "", decimals = 0, signed = false } = {}) =>
  `${signed && v > 0 ? "+" : ""}${v < 0 ? "−" : ""}${prefix}${Math.abs(v).toFixed(decimals)}${suffix}`

/** Rough Arial width of a string in px at a px font size (for layout of things that sit beside text). */
const textWidth = (s, size, bold = false) => [...s].reduce((w, ch) => w + (/[il.,;:'|!]/.test(ch) ? 0.28 : /[mwMW]/.test(ch) ? 0.85 : /[A-Z0-9$%]/.test(ch) ? 0.66 : ch === " " ? 0.28 : 0.53), 0) * size * (bold ? 1.06 : 1)

const sectionsOf = (s) => s.sections ?? deck.sections ?? []
const sectionLetter = (label) => String(label ?? "").trim().charAt(0).toUpperCase()

/* -------------------------------------------------------------------------- */
/*                                  Chrome                                    */
/* -------------------------------------------------------------------------- */

const M = 96 // side margin
const W = 1920 - 2 * M

function pills(slide, s) {
  let x = M
  for (const label of sectionsOf(s)) {
    const on = s.section && (sectionLetter(s.section) === sectionLetter(label) || s.section === label)
    const w = textWidth(label, 22) + 40
    slide.addText(label, {
      shape: "roundRect", rectRadius: px(20), x: px(x), y: px(80), w: px(w), h: px(40),
      fill: on ? { color: T.ink } : { type: "none" }, line: on ? { type: "none" } : { color: T.g3, width: 1 },
      fontFace: FONT, fontSize: 11, color: on ? T.paper : T.g2, bold: on, align: "center", valign: "middle", margin: 0,
      objectName: `Section ${label}`,
    })
    x += w + 12
  }
}

function title(slide, s, accent = T.accent) {
  slide.addText(marked(s.title ?? "", s.titleKey, T.ink, accent, true), { placeholder: "title" })
}

function takeaway(slide, s) {
  const t = s.takeaway
  if (!t) return
  box(slide, { x: M, y: 896, w: W, h: 76, fill: T.g3, radius: 12, name: "Takeaway bar" })
  text(slide, marked(t, s.takeawayKey, T.ink, T.accent), { x: M + 28, y: 896, w: W - 56, h: 76, size: 28, valign: "middle", name: "Takeaway" })
}

function footer(slide, s, dark = false) {
  if (s.source) text(slide, s.source, { x: M, y: 1004, w: W - 120, h: 28, size: 19, color: T.g2, name: "Source" })
  if (s.page !== undefined && s.page !== null && s.page !== "") {
    if (s.page === "auto") slide.slideNumber = { x: px(1920 - M - 100), y: px(1004), w: px(100), h: px(28), fontFace: FONT, fontSize: 9.5, color: T.g2, align: "right" }
    else text(slide, String(s.page), { x: 1920 - M - 100, y: 1004, w: 100, h: 28, size: 19, color: T.g2, align: "right", name: "Page" })
  }
}

function assumptionTag(slide, x, y, w = 200, align = "right") {
  text(slide, "assumption", { x, y, w, h: 28, size: 24, color: T.warm, align, name: "Assumption" })
}

function cardTitle(slide, x, y, w, label, assumption) {
  text(slide, label, { x, y, w: w - (assumption ? 220 : 0), h: 32, size: 26, bold: true, name: "Chart title" })
  if (assumption) assumptionTag(slide, x + w - 200, y + 2)
  line(slide, x, y + 42, x + w, y + 42, T.g3, 0.75)
}

/* -------------------------------------------------------------------------- */
/*                                Presentation                                */
/* -------------------------------------------------------------------------- */

const pres = new PptxGenJS()
pres.layout = "LAYOUT_WIDE" // 13.333 × 7.5 in = 1920 × 1080 at 144 px/in
pres.title = deck.title ?? "Deck"
pres.author = deck.author ?? ""
pres.company = (deck.company ?? "").replace(/&/g, "&amp;")
pres.theme = { headFontFace: FONT, bodyFontFace: FONT }

const titlePh = (o) => ({
  placeholder: {
    options: { name: "title", type: "title", x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h), fontFace: FONT, fontSize: o.size, bold: true, color: o.color, valign: "top", align: "left", margin: 0, lineSpacingMultiple: o.lsm ?? 0.95 },
    text: "",
  },
})
pres.defineSlideMaster({ title: "Pane content", background: { color: T.paper }, objects: [titlePh({ x: M, y: 146, w: W, h: 160, size: 28, color: T.ink })] })
pres.defineSlideMaster({ title: "Pane cover", background: { color: T.ink }, objects: [titlePh({ x: M, y: 376, w: 900, h: 320, size: 46, color: T.paper, lsm: 0.9 })] })
pres.defineSlideMaster({ title: "Pane agenda", background: { color: T.paper }, objects: [{ rect: { x: 0, y: 0, w: px(640), h: 7.5, fill: { color: T.ink } } }, titlePh({ x: M, y: 84, w: 500, h: 130, size: 56, color: T.paper })] })
pres.defineSlideMaster({ title: "Pane closing", background: { color: T.ink }, objects: [titlePh({ x: M, y: 320, w: 1000, h: 330, size: 72, color: T.paper, lsm: 0.98 })] })

/* Sections: opening slides, one per lettered section, closing */
let currentSection = null
function slideFor(layout, s) {
  const secs = sectionsOf(s)
  const key = s.type === "agenda" && s.active !== undefined
    ? (typeof s.active === "number" ? secs[s.active] : secs.find((l) => sectionLetter(l) === sectionLetter(s.active)))
    : s.section ? secs.find((l) => sectionLetter(l) === sectionLetter(s.section)) ?? s.section
    : s.type === "closing" ? "Closing" : currentSection ?? "Opening"
  if (key !== currentSection) { pres.addSection({ title: key }); currentSection = key }
  const slide = pres.addSlide({ masterName: layout, sectionTitle: key })
  if (s.notes) slide.addNotes(s.notes)
  return slide
}

/* Charts are post-processed by kind; remember what each chart needs. */
const chartPatches = []

/* -------------------------------------------------------------------------- */
/*                                  Slides                                    */
/* -------------------------------------------------------------------------- */

function ringsAndBars(slide, { cx, cy, radii, baseline, x0, step, bw, heights, clipRight = 1920, dot = true }) {
  for (const r of radii) box(slide, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, ellipse: true, line: T.ring, lineWidth: 0.75, name: "Ring" })
  const greys = ["2B3036", "33383F", "3B4047", "43484F", "4B5058", "555A62"]
  heights.forEach((h, i) => {
    const x = x0 + i * step
    const last = i === heights.length - 1
    const w = Math.min(bw, clipRight - x)
    if (w <= 0) return
    box(slide, { x, y: baseline - h, w, h, fill: last ? T.accentOnInk : greys[Math.min(i, greys.length - 1)], name: last ? "Hero bar" : "Bar" })
    if (last && dot && w === bw) box(slide, { x: x + bw / 2 - 8, y: baseline - h - 40, w: 16, h: 16, ellipse: true, fill: T.accentOnInk, name: "Dot" })
  })
  line(slide, x0 - 36, baseline, Math.min(x0 + heights.length * step - step + bw + 36, clipRight), baseline, "4A5058", 1)
}

function cover(s) {
  const slide = slideFor("Pane cover", s)
  text(slide, s.kicker ?? "", { x: M, y: 318, w: 900, h: 36, size: 26, bold: true, color: T.warmOnInk, name: "Kicker" })
  const lines = s.title ?? []
  const runs = lines.map((l, i) => ({ text: l, options: { color: i === lines.length - 1 ? T.accentOnInk : T.paper, breakLine: i < lines.length - 1 } }))
  slide.addText(runs, { placeholder: "title" })
  let x = M
  for (const chip of s.chips ?? []) {
    const w = textWidth(chip, 22) + 44
    slide.addText(chip, { shape: "roundRect", rectRadius: px(26), x: px(x), y: px(736), w: px(w), h: px(48), fill: { type: "none" }, line: { color: "5A6069", width: 1 }, fontFace: FONT, fontSize: 11, color: T.paper, align: "center", valign: "middle", margin: 0, objectName: "Chip" })
    x += w + 16
  }
  if (s.note) text(slide, s.note, { x: M, y: 978, w: 1100, h: 30, size: 22, color: T.g2, name: "Note" })
  ringsAndBars(slide, { cx: 1462, cy: 540, radii: [418, 329, 235, 141], baseline: 728, x0: 1234, step: 68, bw: 47, heights: [91, 124, 158, 200, 247, 310, 392] })
}

function closing(s) {
  const slide = slideFor("Pane closing", s)
  ringsAndBars(slide, { cx: 1661, cy: 540, radii: [538, 420, 300, 182], baseline: 782, x0: 1371, step: 86, bw: 61, heights: [115, 160, 203, 261, 318, 400, 505], dot: false })
  text(slide, s.kicker ?? "", { x: M, y: 98, w: 1000, h: 36, size: 26, bold: true, color: T.warmOnInk, name: "Kicker" })
  slide.addText([
    { text: s.title ?? "Thank you", options: { color: T.paper, breakLine: true } },
    { text: s.subtitle ?? "", options: { color: T.accentOnInk } },
  ], { placeholder: "title" })
  if (s.contact) text(slide, s.contact, { x: M, y: 728, w: 1100, h: 34, size: 28, color: T.textOnInk, name: "Contact" })
}

function agenda(s) {
  const slide = slideFor("Pane agenda", s)
  slide.addText(s.heading ?? "Agenda", { placeholder: "title" })
  if (s.kicker) text(slide, s.kicker, { x: M, y: 920, w: 470, h: 72, size: 26, bold: true, color: T.warmOnInk, valign: "bottom", name: "Kicker" })
  const items = (s.items ?? []).slice(0, 4)
  const activeIdx = s.active === undefined ? -1 : typeof s.active === "number" ? s.active : items.findIndex((it, i) => (it.letter ?? "ABCD"[i]) === String(s.active).toUpperCase())
  const divider = activeIdx >= 0
  const cx = 768, cardX = 842, cardW = 1824 - 842, cardH = 180, gap = 25, top = 111
  const closingY = top + items.length * (cardH + gap) + 28
  line(slide, cx, top + cardH / 2, cx, s.closing === "" ? top + (items.length - 1) * (cardH + gap) + cardH / 2 : closingY, T.g3, 1.5)
  items.forEach((it, i) => {
    const y = top + i * (cardH + gap)
    const on = !divider || i === activeIdx
    const letter = it.letter ?? "ABCD"[i]
    box(slide, { x: cardX, y, w: cardW, h: cardH, radius: 16, fill: on ? T.tint : T.paper, line: on ? undefined : T.g3, name: `Section card ${letter}` })
    slide.addText(letter, {
      shape: "ellipse", x: px(cx - 32), y: px(y + cardH / 2 - 32), w: px(64), h: px(64),
      fill: { color: divider ? (on ? T.accent : T.paper) : T.ink }, line: divider && !on ? { color: T.g3, width: 1 } : { type: "none" },
      fontFace: FONT, fontSize: 13, bold: true, color: on ? T.paper : T.g2, align: "center", valign: "middle", margin: 0, objectName: `Letter ${letter}`,
    })
    text(slide, it.title, { x: cardX + 40, y: y + 30, w: cardW - 80, h: 40, size: 32, bold: true, color: on ? T.ink : T.g2, name: "Section title" })
    const pts = (it.points ?? []).slice(0, 2)
    // Real bullets; the post-pass colours the U+25CF ones warm (pptxgenjs has no bullet-colour option).
    text(slide, pts.map((p, j) => ({ text: p, options: { color: on ? T.g1 : T.g2, bullet: { characterCode: on ? "25CF" : "2022", indent: 14 }, breakLine: j < pts.length - 1 } })),
      { x: cardX + 40, y: y + 82, w: cardW - 80, h: 80, size: 24, lineSpacingMultiple: 1.25, name: "Section points" })
  })
  if (s.closing !== "") {
    box(slide, { x: cx - 11, y: closingY - 11, w: 22, h: 22, ellipse: true, fill: T.paper, line: divider ? T.g3 : T.ink, lineWidth: 1.5, name: "Closing dot" })
    text(slide, s.closing ?? "Q&A", { x: cardX + 40, y: closingY - 22, w: 400, h: 44, size: 32, bold: true, color: divider ? T.g2 : T.ink, valign: "middle", name: "Closing" })
  }
}

function execSummary(s) {
  const slide = slideFor("Pane content", s)
  pills(slide, s)
  title(slide, s)
  if (s.banner) {
    box(slide, { x: M, y: 318, w: W, h: 84, fill: T.ink, radius: 12, name: "Banner" })
    text(slide, marked(s.banner, null, T.paper, T.accentOnInk), { x: M + 36, y: 318, w: W - 72, h: 84, size: 30, valign: "middle", name: "Governing thought" })
  }
  const cards = (s.cards ?? []).slice(0, 3)
  const cw = (W - 2 * 24) / 3
  cards.forEach((c, i) => {
    const x = M + i * (cw + 24), q = i === 2
    box(slide, { x, y: 424, w: cw, h: 190, radius: 16, fill: q ? T.tint : T.paper, line: q ? undefined : T.g3, name: `${c.label} card` })
    text(slide, c.label, { x: x + 28, y: 448, w: cw - 56, h: 28, size: 24, bold: true, color: T.warm })
    text(slide, c.text, { x: x + 28, y: 484, w: cw - 56, h: 120, size: 26, color: q ? T.ink : T.g1, lineSpacingMultiple: 1.1 })
  })
  const nums = (s.numbers ?? []).slice(0, 3)
  nums.forEach((n, i) => {
    const x = M + i * 330
    line(slide, x, 640, x + 296, 640, T.ink, 1.25)
    text(slide, n.value, { x, y: 652, w: 310, h: 84, size: 84, bold: true, color: T.accent, name: "Key number" })
    text(slide, n.label, { x, y: 746, w: 300, h: 30, size: 26, color: T.ink })
    if (n.assumption) text(slide, "assumption", { x, y: 778, w: 300, h: 26, size: 22, color: T.warm, name: "Assumption" })
  })
  const lx = M + 1074, lw = 1824 - lx
  line(slide, lx, 640, 1824, 640, T.ink, 1.25)
  text(slide, s.linesLabel ?? "", { x: lx, y: 654, w: lw, h: 28, size: 24, bold: true, color: T.warm })
  ;(s.lines ?? []).slice(0, 5).forEach((l, i) => {
    const y = 690 + i * 37
    text(slide, l.text, { x: lx, y, w: lw - 80, h: 34, size: 25, color: T.ink, valign: "middle" })
    if (l.page !== undefined) text(slide, `p. ${l.page}`, { x: 1824 - 80, y, w: 80, h: 34, size: 22, color: T.g2, align: "right", valign: "middle" })
    if (i < Math.min(5, s.lines.length) - 1) line(slide, lx, y + 36, 1824, y + 36, T.g3, 0.75)
  })
  takeaway(slide, s)
  footer(slide, s)
}

function chart(s) {
  const slide = slideFor("Pane content", s)
  pills(slide, s)
  title(slide, s)
  const data = s.data ?? []
  const n = data.length
  const hi = s.highlight ?? n - 1
  const horizontal = s.kind === "bar"
  box(slide, { x: M, y: 330, w: 994, h: 540, radius: 16, fill: T.paper, line: T.g3, name: "Chart card" })
  cardTitle(slide, M + 28, 352, 938, s.chartTitle ?? "", s.assumption)
  const frame = { x: M + 28, y: 406, w: 938, h: 446 }
  const lay = horizontal ? { x: 0.3, y: 0.04, w: 0.6, h: 0.92 } : { x: 0.03, y: 0.15, w: 0.94, h: 0.73 }
  const max = Math.max(...data.map((d) => d.value), 0)
  const min = Math.min(...data.map((d) => d.value), 0)
  const valMax = max === 0 ? 0 : max * (horizontal ? 1.25 : 1.08)
  const sign = s.signed ? "+" : ""
  const numFmt = `${sign}${s.prefix ? `"${s.prefix}"` : ""}0${s.decimals ? "." + "0".repeat(s.decimals) : ""}${s.suffix ? `"${s.suffix}"` : ""};−${s.prefix ? `"${s.prefix}"` : ""}0${s.decimals ? "." + "0".repeat(s.decimals) : ""}${s.suffix ? `"${s.suffix}"` : ""};0`
  slide.addChart("bar", [{ name: s.chartTitle ?? "Series", labels: data.map((d) => d.label), values: data.map((d) => d.value) }], {
    x: px(frame.x), y: px(frame.y), w: px(frame.w), h: px(frame.h), layout: lay,
    barDir: horizontal ? "bar" : "col", barGapWidthPct: 60,
    chartColors: data.map((_, i) => (i === hi ? T.accent : T.bar)),
    valAxisHidden: true, valAxisMinVal: min < 0 ? min * 1.25 : 0, valAxisMaxVal: valMax, valGridLine: { style: "none" },
    catAxisLabelColor: T.g1, catAxisLabelFontFace: FONT, catAxisLabelFontSize: 12, catAxisLineShow: true, catAxisLineColor: T.g2, catAxisLineSize: 0.75, catGridLine: { style: "none" },
    catAxisOrientation: horizontal ? "maxMin" : "minMax", catAxisMajorTickMark: "none",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: numFmt, dataLabelColor: T.ink, dataLabelFontFace: FONT, dataLabelFontSize: 13, dataLabelFontBold: true,
    showLegend: false, showTitle: false, objectName: "Chart",
  })
  chartPatches.push({ kind: "highlightLabel", index: hi, color: T.accent })
  if (s.callout && !horizontal) {
    const slot = (frame.w * lay.w) / n
    const cx = frame.x + frame.w * lay.x + slot * (hi + 0.5)
    const plotTop = frame.y + frame.h * lay.y, plotH = frame.h * lay.h
    const barTop = plotTop + plotH * (1 - data[hi].value / valMax)
    const cw = textWidth(s.callout, 22) + 8
    text(slide, s.callout, { x: Math.min(cx + 20, frame.x + frame.w) - cw, y: frame.y + 6, w: cw, h: 26, size: 22, color: T.g1, align: "right", name: "Callout" })
    line(slide, cx, frame.y + 40, cx, barTop - 44, T.g2, 0.75)
  }
  // beside the chart: tiles (2×2) or a side card
  const sx = 1122, sw = 1824 - sx
  if (s.tiles?.length) {
    text(slide, s.tilesTitle ?? "", { x: sx, y: 340, w: sw, h: 30, size: 26, bold: true })
    line(slide, sx, 378, 1824, 378, T.g3, 0.75)
    const tw = (sw - 20) / 2, th = (870 - 396 - 20) / 2
    s.tiles.slice(0, 4).forEach((t, i) => {
      const x = sx + (i % 2) * (tw + 20), y = 396 + Math.floor(i / 2) * (th + 20)
      box(slide, { x, y, w: tw, h: th, radius: 16, fill: T.card, name: "Tile" })
      text(slide, t.value, { x: x + 24, y: y + 22, w: tw - 48, h: 64, size: 60, bold: true })
      text(slide, t.label, { x: x + 24, y: y + 92, w: tw - 48, h: 70, size: 24, color: T.g1, lineSpacingMultiple: 1.05 })
      if (t.note) text(slide, t.note, { x: x + 24, y: y + th - 42, w: tw - 48, h: 26, size: 21, color: T.g2 })
    })
  } else if (s.side) {
    box(slide, { x: sx, y: 330, w: sw, h: 540, radius: 16, fill: T.card, name: "Side card" })
    text(slide, s.side.stat, { x: sx + 32, y: 360, w: sw - 64, h: 110, size: 120, bold: true, color: T.accent })
    text(slide, s.side.statLabel, { x: sx + 32, y: 480, w: sw - 64, h: 70, size: 26 })
    ;(s.side.points ?? []).slice(0, 3).forEach((p, i) => {
      line(slide, sx + 32, 680 + i * 60, 1824 - 32, 680 + i * 60, T.g3, 0.75)
      text(slide, p, { x: sx + 32, y: 690 + i * 60, w: sw - 64, h: 44, size: 24, color: T.g1, valign: "middle" })
    })
  }
  takeaway(slide, s)
  footer(slide, s)
}

function waterfall(s) {
  const slide = slideFor("Pane content", s)
  pills(slide, s)
  title(slide, s)
  const o = { prefix: s.prefix ?? "", suffix: s.suffix ?? "", decimals: s.decimals ?? 1 }
  const levers = s.levers ?? []
  const cats = [s.start, ...levers, s.end].map((p) => p.label)
  const n = cats.length
  const big = levers.reduce((b, l, i) => (Math.abs(l.value) > Math.abs(levers[b].value) ? i : b), 0)
  let run = s.start.value
  const base = [0], total = [s.start.value], highlight = [0], lever = [0], tops = [s.start.value]
  levers.forEach((l, i) => {
    const low = l.value >= 0 ? run : run + l.value
    base.push(low); total.push(0)
    highlight.push(i === big ? Math.abs(l.value) : 0); lever.push(i === big ? 0 : Math.abs(l.value))
    run += l.value; tops.push(Math.max(run, run - l.value))
  })
  base.push(0); total.push(s.end.value); highlight.push(0); lever.push(0); tops.push(s.end.value)

  const hasSide = Array.isArray(s.scenarios) && s.scenarios.length
  const cardW = hasSide ? 994 : W
  box(slide, { x: M, y: 330, w: cardW, h: 540, radius: 16, fill: T.paper, line: T.g3, name: "Bridge card" })
  cardTitle(slide, M + 28, 352, cardW - 56, s.chartTitle ?? "", s.assumption)
  const frame = { x: M + 28, y: 404, w: cardW - 56, h: 456 }
  const lay = { x: 0, y: 0.16, w: 1, h: 0.6 }
  const valMax = Math.max(...tops) * 1.0
  // Stacked column: an invisible base series lifts each lever bar to where the last one ended.
  slide.addChart("bar", [
    { name: "Base (invisible)", labels: cats, values: base },
    { name: "Totals", labels: cats, values: total },
    { name: "Largest lever", labels: cats, values: highlight },
    { name: "Levers", labels: cats, values: lever },
  ], {
    x: px(frame.x), y: px(frame.y), w: px(frame.w), h: px(frame.h), layout: lay,
    barDir: "col", barGrouping: "stacked", barGapWidthPct: 60, chartColors: ["transparent", T.ink, T.accent, T.bar],
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: valMax, valGridLine: { style: "none" },
    catAxisLabelColor: T.g1, catAxisLabelFontFace: FONT, catAxisLabelFontSize: 12, catAxisLineShow: true, catAxisLineColor: T.g3, catAxisLineSize: 1, catGridLine: { style: "none" }, catAxisMajorTickMark: "none",
    showValue: false, showLegend: false, showTitle: false, objectName: "Revenue bridge",
  })
  const slot = (frame.w * lay.w) / n, bw = slot / 1.6
  const plotTop = frame.y + frame.h * lay.y, plotH = frame.h * lay.h
  const yOf = (v) => plotTop + plotH * (1 - v / valMax)
  const cxOf = (i) => frame.x + frame.w * lay.x + slot * (i + 0.5)
  // Value labels above the bars (stacked charts cannot place native labels outside the end) and connectors.
  const values = [s.start.value, ...levers.map((l) => l.value), s.end.value]
  values.forEach((v, i) => {
    const isTotal = i === 0 || i === n - 1
    const label = isTotal ? fmt(v, o) : fmt(v, { decimals: o.decimals, signed: true })
    const y = yOf(tops[i]) - 36
    text(slide, label, { x: cxOf(i) - slot / 2, y, w: slot, h: 32, size: 28, bold: true, color: i - 1 === big ? T.accent : T.ink, align: "center", valign: "bottom", name: "Bar label" })
    if (i - 1 === big && s.callout) text(slide, s.callout, { x: cxOf(i) - slot, y: y - 28, w: slot * 2, h: 26, size: 22, color: T.g1, align: "center", valign: "bottom", name: "Callout" })
    if (i < n - 1) {
      const level = isTotal ? v : (() => { let r = s.start.value; for (let k = 0; k < i; k++) r += levers[k].value; return r })()
      line(slide, cxOf(i) + bw / 2, yOf(level), cxOf(i + 1) - bw / 2, yOf(level), T.connector, 0.75, { dashType: "sysDot" })
    }
  })

  if (hasSide) {
    const sx = 1122, sw = 1824 - sx
    box(slide, { x: sx, y: 330, w: sw, h: 540, radius: 16, fill: T.paper, line: T.g3, name: "Scenario card" })
    cardTitle(slide, sx + 28, 352, sw - 56, s.scenarioTitle ?? "", s.assumption)
    const years = s.scenarioYears ?? s.scenarios[0].values.map((_, i) => String(i))
    const all = s.scenarios.flatMap((sc) => sc.values)
    const vMin = Math.floor(Math.min(...all) * 10) / 10 - 0.2, vMax = Math.max(...all) + 0.1
    const f = { x: sx + 28, y: 410, w: 400, h: 440 }
    const ly = { x: 0.2, y: 0.05, w: 0.78, h: 0.78 }
    const hiS = s.scenarioHighlight ?? 0
    slide.addChart("line", s.scenarios.map((sc) => ({ name: sc.name, labels: years, values: sc.values })), {
      x: px(f.x), y: px(f.y), w: px(f.w), h: px(f.h), layout: ly,
      chartColors: s.scenarios.map((_, i) => (i === hiS ? T.accent : T.bar)), lineSize: 2, lineDataSymbol: "none",
      valAxisHidden: true, valAxisMinVal: vMin, valAxisMaxVal: vMax, valGridLine: { style: "none" },
      catAxisLabelColor: T.g2, catAxisLabelFontFace: FONT, catAxisLabelFontSize: 10, catAxisLineShow: true, catAxisLineColor: T.g3, catGridLine: { style: "none" }, catAxisMajorTickMark: "none",
      showLegend: false, showTitle: false, objectName: "Scenario paths",
    })
    chartPatches.push({ kind: "lineWidths", highlight: hiS })
    const pxX = (i) => f.x + f.w * ly.x + ((f.w * ly.w) / years.length) * (i + 0.5)
    const pxY = (v) => f.y + f.h * ly.y + f.h * ly.h * (1 - (v - vMin) / (vMax - vMin))
    const last = years.length - 1
    const ends = s.scenarios.map((sc, i) => ({ i, y: pxY(sc.values[last]) })).sort((a, b) => a.y - b.y)
    for (let k = 1; k < ends.length; k++) ends[k].y = Math.max(ends[k].y, ends[k - 1].y + 56)
    for (const { i, y } of ends) {
      const sc = s.scenarios[i], on = i === hiS
      box(slide, { x: pxX(last) - 6, y: pxY(sc.values[last]) - 6, w: 12, h: 12, ellipse: true, fill: on ? T.accent : T.bar, name: "End dot" })
      text(slide, [
        { text: sc.name, options: { bold: true, color: on ? T.accent : T.g1 } },
        { text: ` ${fmt(sc.values[last], o)}`, options: { color: on ? T.accent : T.g2, breakLine: !!sc.note } },
        ...(sc.note ? [{ text: sc.note, options: { color: T.g2, fontSize: 10 } }] : []),
      ], { x: pxX(last) + 18, y: y - 16, w: 1824 - 28 - pxX(last) - 18, h: 52, size: 24, name: `${sc.name} label` })
    }
    const v0 = s.scenarios[0].values[0]
    box(slide, { x: pxX(0) - 6, y: pxY(v0) - 6, w: 12, h: 12, ellipse: true, fill: T.ink, name: "Start dot" })
    text(slide, fmt(v0, o), { x: f.x, y: pxY(v0) - 16, w: pxX(0) - f.x - 14, h: 32, size: 24, bold: true, align: "right", valign: "middle", name: "Start label" })
  }
  takeaway(slide, s)
  footer(slide, s)
}

function matrix(s) {
  const slide = slideFor("Pane content", s)
  pills(slide, s)
  title(slide, s)
  const cardX = M, cardW = 1140
  box(slide, { x: cardX, y: 330, w: cardW, h: 540, radius: 16, fill: T.paper, line: T.g3, name: "Matrix card" })
  text(slide, [
    { text: s.chartTitle ?? "", options: { bold: true, color: T.ink } },
    ...(s.assumption ? [{ text: "  assumption", options: { color: T.warm, fontSize: 12 } }] : []),
  ], { x: cardX + 28, y: 352, w: 560, h: 32, size: 26, name: "Chart title" })
  const groups = s.groups ?? ["Group 1", "Group 2"]
  // legend, right-aligned on the title line
  let lx = cardX + cardW - 28
  ;[1, 0].forEach((g) => {
    const w = textWidth(groups[g], 22) + 8
    lx -= w
    text(slide, groups[g], { x: lx, y: 354, w, h: 28, size: 22, color: T.g1, valign: "middle", name: "Legend" })
    box(slide, { x: lx - 24, y: 360, w: 16, h: 16, ellipse: true, fill: g === 0 ? T.ink : T.paper, line: g === 0 ? undefined : T.accent, lineWidth: 1.75, name: "Legend key" })
    lx -= 24 + 28
  })
  line(slide, cardX + 28, 394, cardX + cardW - 28, 394, T.g3, 0.75)

  const P = { x: 256, y: 414, w: 952, h: 352 }
  const split = (s.split ?? 50) / 100
  const qx = P.x + P.w * split, qy = P.y + P.h * (1 - split)
  const q = s.highlight ?? 1 // 0 TL, 1 TR, 2 BL, 3 BR
  const qRect = [[P.x, P.y, qx - P.x, qy - P.y], [qx, P.y, P.x + P.w - qx, qy - P.y], [P.x, qy, qx - P.x, P.y + P.h - qy], [qx, qy, P.x + P.w - qx, P.y + P.h - qy]]
  const [hx, hy, hw, hh] = qRect[q]
  box(slide, { x: hx, y: hy, w: hw, h: hh, fill: T.tint, name: "Highlighted quadrant" })
  line(slide, qx, P.y, qx, P.y + P.h, T.g3, 1)
  line(slide, P.x, qy, P.x + P.w, qy, T.g3, 1)
  // axes with arrows
  line(slide, P.x, P.y + P.h, P.x + P.w + 8, P.y + P.h, T.g2, 1, { endArrowType: "triangle" })
  slide.addShape("line", { x: px(P.x), y: px(P.y - 8), w: 0, h: px(P.h + 8), line: { color: T.g2, width: 1, beginArrowType: "triangle" } })
  // axis words
  const xa = s.xAxis ?? { label: "" }, ya = s.yAxis ?? { label: "" }
  slide.addText(ya.label, { x: px(176 - P.h / 2), y: px(P.y + P.h / 2 - 16), w: px(P.h), h: px(32), rotate: 270, fontFace: FONT, fontSize: 12, bold: true, color: T.g1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "Y axis title" })
  if (ya.high) text(slide, ya.high, { x: 200, y: P.y + 2, w: 44, h: 24, size: 20, color: T.g2, align: "right" })
  if (ya.low) text(slide, ya.low, { x: 200, y: P.y + P.h - 26, w: 44, h: 24, size: 20, color: T.g2, align: "right" })
  if (xa.low) text(slide, xa.low, { x: P.x, y: P.y + P.h + 10, w: 200, h: 24, size: 20, color: T.g2 })
  if (xa.high) text(slide, xa.high, { x: P.x + P.w - 200, y: P.y + P.h + 10, w: 200, h: 24, size: 20, color: T.g2, align: "right" })
  text(slide, xa.label, { x: P.x, y: P.y + P.h + 40, w: P.w, h: 28, size: 24, bold: true, color: T.g1, align: "center", name: "X axis title" })
  // quadrant labels
  const quads = s.quadrants ?? ["", "", "", ""]
  const obstacles = []
  const qLab = [
    { x: P.x + 16, y: P.y + 6, align: "left" }, { x: qx + 16, y: P.y + 4, align: "center" },
    { x: P.x + 16, y: P.y + P.h - 40, align: "left" }, { x: qx + 16, y: P.y + P.h - 40, align: "right" },
  ]
  quads.forEach((label, i) => {
    if (!label) return
    const w = textWidth(label, 24, true) + 6
    const qw = (i % 2 ? P.x + P.w - qx : qx - P.x) - 32
    const x = qLab[i].align === "left" ? qLab[i].x : qLab[i].align === "center" ? qLab[i].x + (qw - w) / 2 : qLab[i].x + qw - w
    text(slide, label, { x, y: qLab[i].y, w, h: 30, size: 24, bold: true, color: i === q ? T.accent : T.g2, name: "Quadrant label" })
    obstacles.push({ x, y: qLab[i].y, w, h: 30 })
  })

  // Scatter: X values shared, one Y series per group (empty where the point belongs to the other group).
  const pts = s.points ?? []
  const toX = (v) => P.x + (P.w * v) / 100, toY = (v) => P.y + P.h * (1 - v / 100)
  for (const p of pts) obstacles.push({ x: toX(p.x) - 11, y: toY(p.y) - 11, w: 22, h: 22 })
  const positions = pts.map((p) => {
    const cx = toX(p.x), cy = toY(p.y), w = textWidth(p.label, 22, p.group === 0) + 6, h = 26
    const cand = {
      r: { x: cx + 15, y: cy - h / 2, w, h }, l: { x: cx - 15 - w, y: cy - h / 2, w, h },
      t: { x: cx - w / 2, y: cy - 14 - h, w, h }, b: { x: cx - w / 2, y: cy + 14, w, h },
    }
    const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
    const self = { x: cx - 11, y: cy - 11, w: 22, h: 22 }
    let best = "r", bestScore = Infinity
    for (const k of ["r", "l", "t", "b"]) {
      const c = cand[k]
      let score = obstacles.filter((o) => o.x !== self.x || o.y !== self.y).reduce((sum, o) => sum + overlap(c, o), 0)
      if (c.x < P.x + 4 || c.x + c.w > P.x + P.w + 20 || c.y < P.y || c.y + c.h > P.y + P.h) score += 5000
      if (score < bestScore) { best = k; bestScore = score }
      if (score === 0) break
    }
    obstacles.push(cand[best])
    return best
  })
  slide.addChart("scatter", [
    { name: "X", values: pts.map((p) => p.x) },
    ...[0, 1].map((g) => ({ name: groups[g], values: pts.map((p) => ((p.group ?? 0) === g ? p.y : null)), labels: [pts.map((p) => ((p.group ?? 0) === g ? p.label : ""))] })),
  ], {
    x: px(P.x), y: px(P.y), w: px(P.w), h: px(P.h), layout: { x: 0, y: 0, w: 1, h: 1 },
    chartColors: [T.ink, T.accent], lineSize: 0, lineDataSymbol: "circle", lineDataSymbolSize: 9, lineDataSymbolLineSize: 1.75,
    valAxisHidden: true, catAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 100, catAxisMinVal: 0, catAxisMaxVal: 100,
    valGridLine: { style: "none" }, catGridLine: { style: "none" },
    showLabel: true, dataLabelFormatScatter: "custom", dataLabelPosition: "r",
    showLegend: false, showTitle: false, objectName: "Metro scatter",
  })
  chartPatches.push({ kind: "scatter", positions, groups: pts.map((p) => p.group ?? 0) })

  // side card
  const sx = 1268, sw = 1824 - sx
  box(slide, { x: sx, y: 330, w: sw, h: 540, radius: 16, fill: T.card, name: "Side card" })
  text(slide, s.sideTitle ?? "", { x: sx + 34, y: 358, w: sw - 220, h: 30, size: 26, bold: true })
  if (s.assumption) assumptionTag(slide, 1824 - 34 - 200, 360)
  ;(s.takeaways ?? []).slice(0, 3).forEach((t, i) => {
    const y = 412 + i * 150
    if (i > 0) line(slide, sx + 34, y - 16, 1824 - 34, y - 16, "DDE0E4", 0.75)
    if (t.figure) text(slide, t.figure, { x: sx + 34, y, w: sw - 68, h: 70, size: 64, bold: true, color: i === 0 ? T.accent : T.ink })
    text(slide, t.text, { x: sx + 34, y: y + 74, w: sw - 68, h: 34, size: 26, color: T.g1 })
  })
  takeaway(slide, s)
  footer(slide, s)
}

function table(s) {
  const slide = slideFor("Pane content", s)
  pills(slide, s)
  title(slide, s)
  const cols = s.columns ?? []
  // Rating columns only need four dots and their header; give the rest of the width to the text columns.
  const ratingW = (c) => Math.max(textWidth(c.label, 22) + 36, 124)
  const fixed = cols.reduce((a, c) => a + (c.kind === "rating" ? ratingW(c) : 0), 0)
  const total = cols.reduce((a, c) => a + (c.kind === "rating" ? 0 : c.width ?? 1), 0)
  const widths = cols.map((c) => px(c.kind === "rating" ? ratingW(c) : ((W - fixed) * (c.width ?? 1)) / total))
  const hiRow = s.highlightRow ?? -1
  const ratingMax = s.ratingMax ?? 4
  const pad = [0, px(14), 0, px(14)]
  const none = { type: "none" }
  const header = cols.map((c) => ({
    text: c.label,
    options: { color: T.g2, fontSize: 11, fontFace: FONT, valign: "bottom", margin: [0, px(18), px(8), px(18)], border: [none, none, { type: "solid", pt: 1.25, color: T.ink }, none] },
  }))
  const body = (s.rows ?? []).map((row, r) => {
    const on = r === hiRow
    return cols.map((c, ci) => {
      const v = row[ci]
      const base = { fontFace: FONT, fontSize: 12, valign: "middle", margin: pad, fill: on ? { color: T.tint } : undefined, border: [none, none, { type: "solid", pt: 0.75, color: T.g3 }, none] }
      if (c.kind === "rating") {
        const k = Math.max(0, Math.min(ratingMax, Number(v) || 0))
        return { text: [
          ...(k ? [{ text: "●".repeat(k), options: { color: on ? T.accent : T.ink, charSpacing: 2 } }] : []),
          ...(ratingMax - k ? [{ text: "●".repeat(ratingMax - k), options: { color: T.dotOff, charSpacing: 2 } }] : []),
        ], options: { ...base, fontSize: 15 } }
      }
      return { text: String(v ?? ""), options: { ...base, color: ci === 0 ? (on ? T.accent : T.ink) : on ? T.ink : T.g1, bold: ci === 0 } }
    })
  })
  // Estimate wrapped row heights so the guardrails sit below the table, not on it.
  const colPx = widths.map((w) => w * 144)
  const rowPx = (s.rows ?? []).map((row) => Math.max(46, ...cols.map((c, ci) => c.kind === "rating" ? 46 : Math.ceil(textWidth(String(row[ci] ?? ""), 24, ci === 0) * 0.9 / (colPx[ci] - 28)) * 30 + 16)))
  const tableBottom = 330 + 40 + rowPx.reduce((a, b) => a + b, 0)
  slide.addTable([header, ...body], { x: px(M), y: px(330), w: px(W), colW: widths, rowH: [px(40), ...rowPx.map(px)], objectName: "Comparison table" })

  const gr = s.guardrails ?? []
  if (gr.length) {
    const gy = Math.max(tableBottom + 40, 700)
    if (gy + 134 > 896 - 16) console.warn(`table slide: ${body.length} rows leave no room for the guardrails; shorten the cells`)
    text(slide, s.guardrailTitle ?? "", { x: M, y: gy, w: W, h: 28, size: 24, bold: true, color: T.warm })
    const gw = (W - (gr.length - 1) * 28) / gr.length
    gr.forEach((g, i) => {
      const x = M + i * (gw + 28)
      line(slide, x, gy + 40, x + gw, gy + 40, T.g3, 0.75)
      text(slide, g.figure, { x, y: gy + 50, w: gw, h: 46, size: 48, bold: true })
      text(slide, g.label, { x, y: gy + 98, w: gw, h: 28, size: 24, color: T.g1 })
    })
  }
  takeaway(slide, s)
  footer(slide, s)
}

function roadmap(s) {
  const slide = slideFor("Pane content", s)
  pills(slide, s)
  title(slide, s)
  const phases = (s.phases ?? []).slice(0, 5)
  const cw = W / phases.length
  phases.forEach((p, i) => {
    const x = M + i * cw
    slide.addText(String(i + 1), {
      shape: "ellipse", x: px(x), y: px(326), w: px(48), h: px(48),
      fill: i === 0 ? { color: T.ink } : { color: T.paper }, line: i === 0 ? { type: "none" } : { color: T.warm, width: 1.5 },
      fontFace: FONT, fontSize: 12, bold: true, color: i === 0 ? T.paper : T.warm, align: "center", valign: "middle", margin: 0, objectName: `Phase ${i + 1}`,
    })
    if (i < phases.length - 1) {
      line(slide, x + 60, 350, x + cw - 40, 350, T.g3, 1)
      text(slide, "›", { x: x + cw - 36, y: 332, w: 20, h: 34, size: 34, color: T.g2, align: "center", valign: "middle" })
    }
    text(slide, p.period, { x, y: 392, w: cw - 30, h: 28, size: 24, bold: true, color: T.warm })
    text(slide, p.name, { x, y: 422, w: cw - 30, h: 40, size: 36, bold: true })
    const items = p.items ?? []
    if (items.length) slide.addText(items.map((it, j) => ({ text: it, options: { bullet: { indent: 12 }, breakLine: j < items.length - 1 } })), {
      x: px(x), y: px(470), w: px(cw - 40), h: px(150), fontFace: FONT, fontSize: 13, color: T.g1, valign: "top", margin: 0, paraSpaceAfter: 3, isTextBox: true, objectName: "Phase items",
    })
  })

  // investment card
  const parts = s.investmentParts ?? []
  const hasInv = !!s.investmentTotal
  const ix = M, iw = 610, iy = 630, ih = 244
  if (hasInv) {
    box(slide, { x: ix, y: iy, w: iw, h: ih, radius: 16, fill: T.paper, line: T.g3, name: "Investment card" })
    text(slide, s.investmentTitle ?? "", { x: ix + 28, y: iy + 22, w: iw - 260, h: 30, size: 26, bold: true })
    if (s.assumption) assumptionTag(slide, ix + iw - 28 - 200, iy + 24)
    text(slide, s.investmentTotal, { x: ix + 28, y: iy + 50, w: iw - 56, h: 84, size: 80, bold: true, color: T.accent, name: "Investment total" })
    if (s.investmentNote) text(slide, s.investmentNote, { x: ix + 28, y: iy + 134, w: iw - 56, h: 26, size: 22, color: T.g2 })
    const sum = parts.reduce((a, p) => a + p.amount, 0)
    const colors = [T.ink, "5F646C", "A3A8B0", "D5D9DE", "E9EBEE"]
    if (parts.length) {
      slide.addChart("bar", parts.map((p) => ({ name: p.label, labels: ["Investment"], values: [p.amount] })), {
        x: px(ix + 28), y: px(iy + 168), w: px(iw - 56), h: px(16), layout: { x: 0, y: 0, w: 1, h: 1 },
        barDir: "bar", barGrouping: "stacked", barGapWidthPct: 0, chartColors: colors.slice(0, parts.length),
        dataBorder: { pt: 1, color: T.paper }, valAxisHidden: true, catAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: sum,
        valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, showValue: false, showTitle: false, objectName: "Investment split",
      })
      const colW = (iw - 56 - 24) / 2
      parts.slice(0, 4).forEach((p, i) => {
        const x = ix + 28 + (i % 2) * (colW + 24), y = iy + 192 + Math.floor(i / 2) * 22
        box(slide, { x, y: y + 6, w: 10, h: 10, fill: colors[i], name: "Key" })
        text(slide, p.label, { x: x + 18, y, w: colW - 110, h: 22, size: 21, color: T.g1, valign: "middle" })
        text(slide, p.value, { x: x + colW - 100, y, w: 100, h: 22, size: 21, bold: true, align: "right", valign: "middle" })
      })
    }
  }
  // decisions block
  const decisions = s.decisions ?? []
  if (decisions.length) {
    const dx = hasInv ? ix + iw + 24 : M, dw = 1824 - dx
    box(slide, { x: dx, y: iy, w: dw, h: ih, radius: 16, fill: T.ink, name: "Decisions" })
    text(slide, s.decisionsTitle ?? "", { x: dx + 34, y: iy + 28, w: dw - 68, h: 30, size: 26, bold: true, color: T.warmOnInk })
    decisions.slice(0, 3).forEach((d, i) => {
      const y = iy + 72 + i * 48
      text(slide, String(i + 1), { x: dx + 34, y, w: 30, h: 40, size: 34, bold: true, color: T.accentOnInk, valign: "middle" })
      text(slide, marked(d, s.decisionKeys?.[i], T.paper, T.accentOnInk), { x: dx + 76, y, w: dw - 110, h: 40, size: 32, valign: "middle", name: `Decision ${i + 1}` })
    })
  }
  takeaway(slide, s)
  footer(slide, s)
}

const builders = { cover, agenda, "exec-summary": execSummary, chart, waterfall, matrix, table, roadmap, closing }
for (const s of input.slides ?? []) {
  const b = builders[s.type]
  if (!b) throw new Error(`Unknown slide type "${s.type}" (expected one of ${Object.keys(builders).join(", ")})`)
  b(s)
}

/* -------------------------------------------------------------------------- */
/*                     Write, then post-process the package                   */
/* -------------------------------------------------------------------------- */

fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true })
const buf = await pres.write({ outputType: "nodebuffer" })
const zip = await JSZip.loadAsync(buf)

// 1. Theme colours: the Pane tokens, so anything added in PowerPoint picks the same palette.
const scheme = { dk1: T.ink, lt1: T.paper, dk2: T.g1, lt2: T.g3, accent1: T.accent, accent2: T.warm, accent3: T.g2, accent4: T.bar, accent5: T.accentOnInk, accent6: T.ink, hlink: T.accent, folHlink: T.warm }
for (const f of Object.keys(zip.files).filter((f) => /^ppt\/theme\/theme\d+\.xml$/.test(f))) {
  let xml = await zip.file(f).async("string")
  xml = xml.replace(/<a:clrScheme name="[^"]*">[\s\S]*?<\/a:clrScheme>/, () =>
    `<a:clrScheme name="Pane">${Object.entries(scheme).map(([k, v]) => `<a:${k}><a:srgbClr val="${v}"/></a:${k}>`).join("")}</a:clrScheme>`)
  zip.file(f, xml)
}

// 2. Bullet colour: U+25CF bullets (agenda points) take the warm token at 70% size; U+2022 bullets the grey.
for (const f of Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))) {
  const xml = await zip.file(f).async("string")
  zip.file(f, xml
    .replaceAll('<a:buSzPct val="100000"/><a:buChar char="&#x25CF;"/>', `<a:buClr><a:srgbClr val="${T.warm}"/></a:buClr><a:buSzPct val="70000"/><a:buChar char="&#x25CF;"/>`)
    .replaceAll('<a:buSzPct val="100000"/><a:buChar char="&#x2022;"/>', `<a:buClr><a:srgbClr val="${T.g2}"/></a:buClr><a:buSzPct val="100000"/><a:buChar char="&#x2022;"/>`))
}

// 3. Charts: in creation order (chart1.xml, chart2.xml, …); patch by content, not number.
const chartFiles = Object.keys(zip.files).filter((f) => /^ppt\/charts\/chart\d+\.xml$/.test(f)).sort((a, b) => Number(a.match(/(\d+)\.xml$/)[1]) - Number(b.match(/(\d+)\.xml$/)[1]))
for (const f of chartFiles) {
  let xml = await zip.file(f).async("string")
  if (xml.includes("<c:scatterChart>")) {
    const p = chartPatches.find((c) => c.kind === "scatter")
    let serIdx = -1
    xml = xml.replace(/<c:ser>[\s\S]*?<\/c:ser>/g, (ser) => {
      serIdx++
      const g = serIdx
      // hollow accent circles for the second group, solid ink for the first
      ser = ser.replace(/(<c:marker>[\s\S]*?<c:spPr>)<a:solidFill>[\s\S]*?<\/a:solidFill>/, `$1<a:solidFill><a:srgbClr val="${g === 0 ? T.ink : T.paper}"/></a:solidFill>`)
      // drop empty points (they belong to the other group)
      ser = ser.replace(/<c:pt idx="\d+"><c:v><\/c:v><\/c:pt>/g, "")
      // per-point label position and type
      ser = ser.replace(/<c:dLbl>\s*<c:idx val="(\d+)"\/>([\s\S]*?)<\/c:dLbl>/g, (all, idx, inner) => {
        const i = Number(idx)
        if (p.groups[i] !== g) return ""
        inner = inner.replace(/<c:dLblPos val="[^"]*"\/>/, `<c:dLblPos val="${p.positions[i]}"/>`)
        inner = inner.replace(/<a:rPr lang="en-US" dirty="0"\/>/, `<a:rPr lang="en-US" sz="1100" b="${g === 0 ? 1 : 0}" dirty="0"><a:solidFill><a:srgbClr val="${g === 0 ? T.ink : T.g1}"/></a:solidFill><a:latin typeface="${FONT}"/></a:rPr>`)
        return `<c:dLbl><c:idx val="${idx}"/>${inner}</c:dLbl>`
      })
      return ser
    })
  } else if (xml.includes("<c:lineChart>")) {
    const p = chartPatches.find((c) => c.kind === "lineWidths")
    let serIdx = -1
    xml = xml.replace(/<c:ser>[\s\S]*?<\/c:ser>/g, (ser) => {
      serIdx++
      return ser.replace(/<a:ln w="\d+"/, `<a:ln w="${serIdx === p?.highlight ? 41275 : 19050}"`)
    })
  } else if (xml.includes('<c:barDir val="col"/>') && !xml.includes('<c:grouping val="stacked"/>')) {
    // the one-series column chart: colour the highlighted bar's label like the bar
    const p = chartPatches.find((c) => c.kind === "highlightLabel")
    if (p) xml = xml.replace(/(<c:dLbls>)(<c:numFmt[^>]*\/>)/, (_, open, num) =>
      `${open}<c:dLbl><c:idx val="${p.index}"/>${num}<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1300" b="1"><a:solidFill><a:srgbClr val="${p.color}"/></a:solidFill><a:latin typeface="${FONT}"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr><c:dLblPos val="outEnd"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbl>${num}`)
  }
  zip.file(f, xml)
}

// Folder entries in the zip trip up cloud co-editing (OneDrive, SharePoint); keep files only.
for (const f of Object.keys(zip.files)) if (zip.files[f].dir) delete zip.files[f]
const out = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" })
fs.writeFileSync(outFile, out)
console.log(`wrote ${outFile} (${input.slides.length} slides, ${chartFiles.length} native charts)`)
