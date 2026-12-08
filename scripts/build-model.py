"""Build the Northwind Home growth model: the worked example for skills/pane/references/spreadsheets.md.

Northwind Home is an invented company; every number here is illustrative. The workbook grows revenue from
$1.2B (FY26) to $2.0B (FY31) through four levers, with a scenario switch (current path / target / upside), a
checks sheet that reconciles to the deck's numbers, a native line chart and a 90-day pilot Gantt.

Every calculated cell is a live Excel formula. After saving, the script re-evaluates every formula in Python
(a small evaluator at the bottom) and asserts the deck numbers, so a broken reference fails the build.

Run from the repo root:  python3 scripts/build-model.py   ->  output/r11/northwind-model.xlsx
"""
import math
import re
from datetime import datetime, timedelta
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.chart import LineChart, Reference
from openpyxl.chart.label import DataLabel, DataLabelList
from openpyxl.chart.data_source import AxDataSource, StrRef
from openpyxl.chart.marker import Marker
from openpyxl.chart.series import SeriesLabel
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.drawing.line import LineProperties
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import column_index_from_string, get_column_letter
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parent.parent / "output" / "r11" / "northwind-model.xlsx"

# ---------------------------------------------------------------- house style
INK, MUTED, LINE, ACCENT = "1F2328", "6B7280", "D5D8DD", "0060E2"
COLOR = {"input": "0000FF", "link": "008000", "formula": "000000", "label": INK}  # consulting standard, font only
FONT = "Arial"
M = '#,##0.0;(#,##0.0);"–"'          # $ million, zero shows as a dash
B = '"$"0.00"B";("$"0.00"B");"–"'     # $ billion, for deck-facing outputs
PCT = '0.0%;(0.0%);"–"'
INT = '#,##0;(#,##0);"–"'
DATE = "d mmm yyyy"
YEARS = ["FY26", "FY27", "FY28", "FY29", "FY30", "FY31"]
YC = ["C", "D", "E", "F", "G", "H"]   # year columns on Inputs and Calculations
HAIR = Border(bottom=Side(style="thin", color=LINE))

wb = Workbook()
ws_cover = wb.active
ws_cover.title = "Cover"
ws_in, ws_calc, ws_out, ws_chk, ws_plan, ws_src = (
    wb.create_sheet(n) for n in ["Inputs", "Calculations", "Outputs", "Checks", "Work plan", "Sources"])


def put(ws, ref, value, kind="label", fmt=None, bold=False, size=10, wrap=False, align=None):
    """kind: input (blue), link (green, pulls from another sheet), formula (black), label, note (muted)."""
    c = ws[ref]
    c.value = value
    color = MUTED if kind == "note" else COLOR.get(kind, INK)
    c.font = Font(name=FONT, size=9 if kind == "note" else size, bold=bold, color=color)
    if fmt:
        c.number_format = fmt
    if wrap or align:
        c.alignment = Alignment(wrap_text=wrap, vertical="top", horizontal=align)
    return c


def head(ws, row, labels, col=1):
    """Header row: bold ink text over a hairline. No filled bars."""
    for i, h in enumerate(labels):
        if h is None:
            continue
        c = put(ws, f"{get_column_letter(col + i)}{row}", h, bold=True, align="right" if i >= 2 else None)
        c.border = HAIR


def title(ws, text, sub):
    put(ws, "A1", text, bold=True, size=14)
    put(ws, "A2", sub, "note")


def name(nm, ref):
    wb.defined_names[nm] = DefinedName(nm, attr_text=ref)


def setup(ws, widths, freeze, title_rows, landscape=True):
    for col, w in widths.items():
        ws.column_dimensions[col].width = w
    ws.freeze_panes = freeze
    ws.sheet_view.showGridLines = False
    ws.print_title_rows = title_rows
    ws.page_setup.orientation = "landscape" if landscape else "portrait"
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.oddFooter.left.text, ws.oddFooter.right.text = "Northwind Home growth model (illustrative)", "&A  ·  page &P of &N"


# ---------------------------------------------------------------- Sources
SOURCES = [
    ("S1", "Northwind FY26 annual report (invented)", "FY26 revenue"),
    ("S2", "Refit pilot in six stores, FY25 (invented)", "Uplift and capex per refit"),
    ("S3", "Compact store business case (invented)", "Revenue, ramp and capex per compact store"),
    ("S4", "App analytics, FY26 (invented)", "Active customers and spend"),
    ("S5", "Trade sales pipeline review (invented)", "Accounts and revenue per account"),
    ("A1", "Team assumption, to be tested in the pilot", "Phasing, scenario spreads, core growth"),
]
title(ws_src, "Sources: every input points to a row here", "The story is invented; in a real model each row names the document, page and date.")
head(ws_src, 4, ["Id", "Source", "Supports"])
for i, (sid, src, what) in enumerate(SOURCES, 5):
    put(ws_src, f"A{i}", sid, bold=True)
    put(ws_src, f"B{i}", src)
    put(ws_src, f"C{i}", what)
setup(ws_src, {"A": 8, "B": 46, "C": 46}, "A5", "4:4", landscape=False)

# ---------------------------------------------------------------- Inputs
ws = ws_in
title(ws, "Inputs: every driver in one place",
      "Blue cells are the only cells to change. Percentages are stored as fractions. $ in millions unless the unit says otherwise.")
N = {}  # input key -> absolute reference

put(ws, "A4", "Scenario switch", bold=True)
put(ws, "A5", "Scenario shown in Outputs")
c = put(ws, "C5", "Target", "input", bold=True)
c.border = Border(*(Side(style="thin", color=INK),) * 4)
put(ws, "D5", "Pick Current path, Target or Upside", "note")
put(ws, "A6", "Scenario number")
name("Scenario", "Inputs!$C$5")

r = 8
head(ws, r, ["Fixed input", "Unit", "Value", None, None, None, None, None, "Source", "Note"])
FIXED = [  # key, label, unit, value, fmt, source, note
    ("Revenue_FY26", "Revenue FY26", "$M", 1200, M, "S1", "Group revenue, all channels"),
    ("CoreGrowth", "Core business growth a year", "%", 0.0, PCT, "A1", "Existing estate held flat; all growth comes from the levers"),
    ("RefitCapex", "Capex per refit store", "$M", 1.8, M, "S2", ""),
    ("CompactRevenuePerStore", "Revenue per mature compact store", "$M a year", 6.4, M, "S3", ""),
    ("CompactCapex", "Capex per compact store", "$M", 1.1, M, "S3", ""),
    ("Ramp_Y1", "Compact store ramp, opening year", "% of mature", 0.50, PCT, "S3", ""),
    ("Ramp_Y2", "Compact store ramp, second year", "% of mature", 0.75, PCT, "S3", ""),
    ("Ramp_Y3", "Compact store ramp, third year on", "% of mature", 1.00, PCT, "S3", ""),
    ("OnlinePlatformCost", "App and online platform build", "$M", 35, M, "S4", "Spent in step with phasing"),
    ("TradeSetupCost", "Trade sales team and showrooms", "$M", 11.5, M, "S5", "Spent in step with phasing"),
]
for key, label, unit, val, fmt, src, note in FIXED:
    r += 1
    put(ws, f"A{r}", label)
    put(ws, f"B{r}", unit)
    put(ws, f"C{r}", val, "input", fmt)
    put(ws, f"I{r}", src)
    put(ws, f"J{r}", note, "note")
    N[key] = f"Inputs!$C${r}"
    name(key, N[key])

r += 2
head(ws, r, ["Phasing", "Unit"] + YEARS + ["Source"])
r += 1
put(ws, f"A{r}", "Share of FY31 run-rate delivered")
put(ws, f"B{r}", "%")
for col, v in zip(YC, [0, 0.15, 0.35, 0.60, 0.85, 1.0]):
    put(ws, f"{col}{r}", v, "input", PCT)
put(ws, f"I{r}", "A1")
PH = r  # phasing row; refits, online and trade follow it

r += 2
SCEN = ["Current path", "Target", "Upside"]
SCOL = ["C", "D", "E"]
head(ws, r, ["Scenario driver", "Unit"] + SCEN + [None, None, None, "Source", "Note"])
SH = r
name("ScenarioNames", f"Inputs!$C${SH}:$E${SH}")
put(ws, "C6", "=MATCH(Scenario,ScenarioNames,0)", "formula", INT)
name("ScenarioIndex", "Inputs!$C$6")
DRIVERS = [  # key, label, unit, (current, target, upside), fmt, source
    ("refit_n", "Stores refit by FY31", "stores", (60, 80, 100), INT, "S2"),
    ("refit_up", "Revenue uplift per refit store", "$M a year", (3.0, 3.5, 3.6), M, "S2"),
    ("open27", "Compact stores opened FY27", "stores", (3, 5, 5), INT, "S3"),
    ("open28", "Compact stores opened FY28", "stores", (5, 10, 10), INT, "S3"),
    ("open29", "Compact stores opened FY29", "stores", (5, 10, 12), INT, "S3"),
    ("open30", "Compact stores opened FY30", "stores", (5, 10, 14), INT, "S3"),
    ("open31", "Compact stores opened FY31", "stores", (5, 10, 14), INT, "S3"),
    ("app_n", "Added active app customers by FY31", "thousand", (400, 600, 980), INT, "S4"),
    ("app_spend", "Spend per added app customer", "$ a year", (317, 300, 340), INT, "S4"),
    ("trade_n", "Trade accounts by FY31", "accounts", (350, 500, 600), INT, "S5"),
    ("trade_rev", "Revenue per trade account", "$M a year", (0.20, 0.20, 0.22), '0.00', "S5"),
]
D = {}  # driver key -> row
for key, label, unit, vals, fmt, src in DRIVERS:
    r += 1
    put(ws, f"A{r}", label)
    put(ws, f"B{r}", unit)
    for col, v in zip(SCOL, vals):
        put(ws, f"{col}{r}", v, "input", fmt)
    put(ws, f"I{r}", src)
    D[key] = r
r += 2
put(ws, f"A{r}", "Scenario spreads are team assumptions (A1); the pilot on Work plan exists to narrow them.", "note")
dv = DataValidation(type="list", formula1=f"=$C${SH}:$E${SH}", allow_blank=False)
ws.add_data_validation(dv)
dv.add("C5")
setup(ws, {"A": 38, "B": 12, **{c: 12 for c in YC}, "I": 8, "J": 50}, "C4", "8:8")

# ---------------------------------------------------------------- Calculations
ws = ws_calc
title(ws, "Calculations: one block per scenario, then the selected one",
      "No typed numbers on this sheet. Green pulls from Inputs, black is arithmetic on this sheet. $ million.")
LINES = ["core", "refits", "opened", "compact_open", "compact", "online", "trade", "total", "growth",
         "inv_refit", "inv_compact", "inv_online", "inv_trade", "inv_total"]
LABEL = {
    "core": ("Core business revenue", M), "refits": ("Store refits revenue", M),
    "opened": ("Compact stores opened in year", INT), "compact_open": ("Compact stores open at year end", INT),
    "compact": ("Compact stores revenue", M), "online": ("Online and app revenue", M), "trade": ("Trade sales revenue", M),
    "total": ("Total revenue", M), "growth": ("Growth on prior year", PCT),
    "inv_refit": ("Investment: refits", M), "inv_compact": ("Investment: compact stores", M),
    "inv_online": ("Investment: online and app", M), "inv_trade": ("Investment: trade sales", M),
    "inv_total": ("Total investment", M),
}
BLOCK = {}  # (scenario index 0..2 or 'sel', line) -> row
row = 4


def ph(col):
    return f"Inputs!${col}${PH}"


def write_block(s):
    """Write one scenario block; s is 0..2 for the three scenarios or 'sel' for the switch-driven block."""
    global row
    label = SCEN[s] if s != "sel" else "Selected scenario (follows the switch on Inputs)"
    put(ws, f"A{row}", label, bold=True, size=11)
    row += 1
    head(ws, row, ["Line", "Unit"] + YEARS + ["FY27–31"])
    row += 1
    for ln in LINES:
        BLOCK[(s, ln)] = row
        if ln in ("total", "inv_total"):
            for col in YC:
                ws[f"{col}{row}"].border = Border(top=Side(style="thin", color=LINE))
        row += 2 if ln == "growth" else 1  # a blank row between revenue and investment
    for ln in LINES:
        rr = BLOCK[(s, ln)]
        text, fmt = LABEL[ln]
        put(ws, f"A{rr}", text, bold=ln in ("total", "inv_total"))
        put(ws, f"B{rr}", "%" if fmt == PCT else ("stores" if fmt == INT else "$M"))
        for k, col in enumerate(YC):
            prev = YC[k - 1] if k else None
            if s == "sel":
                refs = [f"{col}{BLOCK[(i, ln)]}" for i in range(3)]
                f, kind = f"=CHOOSE(ScenarioIndex,{','.join(refs)})", "formula"
            else:
                sc = SCOL[s]
                drv = lambda key: f"Inputs!${sc}${D[key]}"
                f, kind = None, "link"
                if ln == "core":
                    f = "=Revenue_FY26" if k == 0 else f"={prev}{rr}*(1+CoreGrowth)"
                    kind = "link" if k == 0 else "formula"
                elif ln == "refits":
                    f = f"={drv('refit_n')}*{drv('refit_up')}*{ph(col)}"
                elif ln == "opened":
                    f = 0 if k == 0 else f"={drv('open' + YEARS[k][2:])}"
                elif ln == "compact_open":
                    o = BLOCK[(s, "opened")]
                    f, kind = (f"={col}{o}" if k == 0 else f"={prev}{rr}+{col}{o}"), "formula"
                elif ln == "compact":
                    o = BLOCK[(s, "opened")]
                    if k == 0:
                        f = 0
                    else:  # cohorts: opened this year at Ramp_Y1, last year at Ramp_Y2, earlier at Ramp_Y3
                        terms = [f"{col}{o}*Ramp_Y1"]
                        if k >= 2:
                            terms.append(f"{YC[k - 1]}{o}*Ramp_Y2")
                        if k >= 3:
                            terms.append(f"SUM(D{o}:{YC[k - 2]}{o})*Ramp_Y3")
                        f = f"=CompactRevenuePerStore*({'+'.join(terms)})"
                elif ln == "online":
                    f = f"={drv('app_n')}*{drv('app_spend')}/1000*{ph(col)}"
                elif ln == "trade":
                    f = f"={drv('trade_n')}*{drv('trade_rev')}*{ph(col)}"
                elif ln == "total":
                    parts = [f"{col}{BLOCK[(s, x)]}" for x in ("core", "refits", "compact", "online", "trade")]
                    f, kind = "=" + "+".join(parts), "formula"
                elif ln == "growth":
                    t = BLOCK[(s, "total")]
                    f, kind = (None if k == 0 else f"={col}{t}/{prev}{t}-1"), "formula"
                elif ln.startswith("inv_") and k == 0:
                    f = None
                elif ln == "inv_refit":
                    f = f"={drv('refit_n')}*RefitCapex*({ph(col)}-{ph(prev)})"
                elif ln == "inv_compact":
                    f, kind = f"={col}{BLOCK[(s, 'opened')]}*CompactCapex", "formula"
                elif ln == "inv_online":
                    f = f"=OnlinePlatformCost*({ph(col)}-{ph(prev)})"
                elif ln == "inv_trade":
                    f = f"=TradeSetupCost*({ph(col)}-{ph(prev)})"
                elif ln == "inv_total":
                    parts = [f"{col}{BLOCK[(s, x)]}" for x in ("inv_refit", "inv_compact", "inv_online", "inv_trade")]
                    f, kind = "=" + "+".join(parts), "formula"
                if s == "sel" or (isinstance(f, (int, float))):
                    kind = "formula"
            if f is not None and not (s == "sel" and ln == "growth" and k == 0) and not (s == "sel" and ln.startswith("inv_") and k == 0):
                put(ws, f"{col}{rr}", f, kind, fmt, bold=ln in ("total", "inv_total"))
        if ln in ("opened", "refits", "compact", "online", "trade", "inv_refit", "inv_compact", "inv_online", "inv_trade", "inv_total"):
            put(ws, f"I{rr}", f"=SUM(D{rr}:H{rr})" if ln == "opened" or ln.startswith("inv_") else f"=H{rr}-C{rr}",
                "formula", fmt, bold=ln == "inv_total")
    row += 1


for s in (0, 1, 2, "sel"):
    write_block(s)
put(ws, f"A{row}", "FY27–31 column: totals for counts and investment; FY31 minus FY26 for revenue lines.", "note")
setup(ws, {"A": 36, "B": 8, **{c: 11 for c in YC}, "I": 12}, "C4", "5:5")


def sel(ln, col):
    return f"Calculations!{col}{BLOCK[('sel', ln)]}"


def blk(s, ln, col):
    return f"Calculations!{col}{BLOCK[(s, ln)]}"


# ---------------------------------------------------------------- Outputs (the only sheet the deck reads)
ws = ws_out
title(ws, "Outputs: the numbers the deck uses, in $ billion",
      "Every deck number is copied from this sheet, never retyped from Calculations. Follows the scenario switch unless the row says otherwise.")
put(ws, "A4", "Scenario shown")
put(ws, "C4", "=Scenario", "link", bold=True)
head(ws, 6, ["Headline", None, "Value", "Deck wording"])
OUTR = {}
HEAD_ROWS = [
    ("fy26", "Revenue FY26", f"={sel('total', 'C')}/1000", B, "Northwind is a $1.2B business today"),
    ("fy31", "Revenue FY31", f"={sel('total', 'H')}/1000", B, "Revenue reaches $2.0B by FY31"),
    ("cagr", "Growth a year, FY26–31", "=(C8/C7)^(1/5)-1", PCT, "about 11% a year"),
    ("refits", "Lever: store refits", f"={sel('refits', 'I')}/1000", B, "+$0.28B"),
    ("compact", "Lever: compact stores in new metros", f"={sel('compact', 'I')}/1000", B, "+$0.24B"),
    ("online", "Lever: online and the app", f"={sel('online', 'I')}/1000", B, "+$0.18B"),
    ("trade", "Lever: trade sales", f"={sel('trade', 'I')}/1000", B, "+$0.10B"),
    ("core", "Core business growth", f"=({sel('core', 'H')}-{sel('core', 'C')})/1000", B, "held flat"),
    ("bridge", "Bridge gap: FY26 + levers − FY31", "=C7+SUM(C10:C14)-C8", B, "must be zero"),
    ("stores", "Compact stores opened by FY31", f"={sel('compact_open', 'H')}", INT, "45 compact stores"),
    ("capex", "Capex per compact store ($M)", "=CompactCapex", '"$"0.0"M"', "$1.1M each"),
    ("invest", "Investment FY27–31", f"={sel('inv_total', 'I')}/1000", B, "$0.24B over five years"),
]
for i, (key, label, f, fmt, words) in enumerate(HEAD_ROWS, 7):
    put(ws, f"A{i}", label, bold=key in ("fy31",))
    put(ws, f"C{i}", f, "formula" if key in ("cagr", "bridge") else "link", fmt, bold=key == "fy31")
    put(ws, f"D{i}", words, "note")
    OUTR[key] = i

r = OUTR["invest"] + 2
head(ws, r, ["Revenue by scenario ($B)", None] + YEARS)
SROW = {}
for s in range(3):
    r += 1
    put(ws, f"A{r}", SCEN[s], bold=s == 1)
    for col in YC:
        put(ws, f"{col}{r}", f"={blk(s, 'total', col)}/1000", "link", B, bold=s == 1)
    SROW[s] = r
r += 1
put(ws, f"A{r}", "Scenario rows do not follow the switch: the chart always shows all three, target highlighted.", "note")
setup(ws, {"A": 36, "B": 2, **{c: 11 for c in YC}}, "A7", "6:6")

# Native chart: one highlighted series (target, accent, thick), the others grey, direct labels, no legend.
ch = LineChart()
ch.title = "The target path reaches $2.0B by FY31"
ch.height, ch.width = 8.5, 17
ch.legend = None
ch.roundedCorners = False
ch.y_axis.number_format = '"$"0.0"B"'
ch.y_axis.scaling.min, ch.y_axis.scaling.max = 1.0, 2.4
ch.y_axis.majorGridlines.spPr = GraphicalProperties(ln=LineProperties(solidFill="E6E8EB", w=6350))
ch.x_axis.delete = False
ch.y_axis.delete = False
ch.y_axis.spPr = GraphicalProperties(ln=LineProperties(noFill=True))
hdr_row = SROW[0] - 1
for s, (color, width) in enumerate([("A3A9B3", 19050), (ACCENT, 34925), ("A3A9B3", 19050)]):
    data = Reference(ws, min_col=3, max_col=8, min_row=SROW[s], max_row=SROW[s])
    ch.add_data(data, from_rows=True, titles_from_data=False)
    ser = ch.series[-1]
    ser.tx = SeriesLabel(v=SCEN[s])
    ser.graphicalProperties.line.solidFill = color
    ser.graphicalProperties.line.width = width
    ser.smooth = False
    ser.marker = Marker(symbol="none")
    lbl = DataLabel(idx=5, showSerName=True, showVal=True, showLegendKey=False, showCatName=False, dLblPos="r")
    ser.dLbls = DataLabelList(dLbl=[lbl], showVal=False, showSerName=False, showLegendKey=False, showCatName=False)
    ser.dLbls.numFmt = '"$"0.00"B"'
for ser in ch.series:  # year labels are text, so the categories are a string reference
    ser.cat = AxDataSource(strRef=StrRef(f=f"'Outputs'!$C${hdr_row}:$H${hdr_row}"))
ws.add_chart(ch, f"A{r + 2}")

# ---------------------------------------------------------------- Work plan (90-day pilot Gantt)
ws = ws_plan
title(ws, "Work plan: a 90-day pilot proves the compact store before anything else is funded",
      "Blue cells are inputs (start day, length, status). Dates and bars are formulas, so moving the start date moves the plan.")
put(ws, "A3", "Pilot start")
put(ws, "C3", datetime(2027, 1, 4), "input", DATE)
name("PilotStart", "'Work plan'!$C$3")
WEEKS = 13
WC = [get_column_letter(10 + w) for w in range(WEEKS)]  # J..V
for w, col in enumerate(WC):
    put(ws, f"{col}5", f"W{w + 1}", "label", align="center")
    put(ws, f"{col}6", f"=PilotStart+{7 * w}", "formula", "d mmm", align="center").border = HAIR
    ws.column_dimensions[col].width = 6.5
head(ws, 6, ["Workstream", "Task", "Owner", "Type", "Start day", "Days", "Start", "End", "Status"])
TASKS = [
    ("Mobilise", "Pilot team, governance and weekly rhythm", "PMO", "Task", 0, 7, "Done"),
    ("Mobilise", "Baseline KPIs for the two pilot metros", "Finance", "Task", 0, 14, "In progress"),
    ("Compact stores", "Pick three sites in two metros", "Real estate", "Task", 7, 14, "In progress"),
    ("Compact stores", "Fit out three compact stores", "Store ops", "Task", 21, 35, "Not started"),
    ("Compact stores", "Stores open", "Store ops", "Milestone", 56, 1, "Not started"),
    ("Refits", "Refit two flagship stores", "Store ops", "Task", 14, 42, "Not started"),
    ("Online and app", "Click-and-collect in the app for pilot stores", "Digital", "Task", 14, 35, "Not started"),
    ("Trade sales", "Hire four trade reps", "Sales", "Task", 7, 21, "Not started"),
    ("Trade sales", "Sell to 40 pilot trade accounts", "Sales", "Task", 28, 56, "Not started"),
    ("Measure", "Mid-point review with the steering group", "PMO", "Milestone", 45, 1, "Not started"),
    ("Measure", "Weekly KPI read-out against the model", "Finance", "Task", 21, 66, "Not started"),
    ("Measure", "Go / no-go on the scale-up", "Steering group", "Milestone", 89, 1, "Not started"),
]
first = 7
for i, (wsn, task, owner, typ, start, days, status) in enumerate(TASKS):
    rr = first + i
    if i == 0 or TASKS[i - 1][0] != wsn:  # name each workstream once
        put(ws, f"A{rr}", wsn, bold=True)
    put(ws, f"B{rr}", task)
    put(ws, f"C{rr}", owner)
    put(ws, f"D{rr}", typ)
    put(ws, f"E{rr}", start, "input", "0")
    put(ws, f"F{rr}", days, "input", INT)
    put(ws, f"G{rr}", f"=PilotStart+E{rr}", "formula", "d mmm")
    put(ws, f"H{rr}", f"=G{rr}+F{rr}-1", "formula", "d mmm")
    put(ws, f"I{rr}", status, "input")
last = first + len(TASKS) - 1
grid = f"{WC[0]}{first}:{WC[-1]}{last}"
overlap = f"AND({WC[0]}$6<=$H{first},{WC[0]}$6+6>=$G{first})"
ws.conditional_formatting.add(grid, FormulaRule(formula=[f'AND($D{first}="Milestone",{overlap})'],
                              fill=PatternFill("solid", fgColor=ACCENT, bgColor=ACCENT), stopIfTrue=True))
ws.conditional_formatting.add(grid, FormulaRule(formula=[overlap], fill=PatternFill("solid", fgColor="9AA1AB", bgColor="9AA1AB")))
for rr in range(first, last + 1):  # hairline between rows keeps the bars readable without boxes
    for col in ["A", "B", "C", "D", "E", "F", "G", "H", "I"] + WC:
        ws[f"{col}{rr}"].border = Border(bottom=Side(style="hair", color=LINE))
sv = DataValidation(type="list", formula1='"Not started,In progress,Done,At risk"', allow_blank=True)
ws.add_data_validation(sv)
sv.add(f"I{first}:I{last}")
put(ws, f"A{last + 2}", "Pilot length (days)")
put(ws, f"E{last + 2}", f"=MAX(H{first}:H{last})-PilotStart+1", "formula", INT)
PLAN_LEN = f"'Work plan'!$E${last + 2}"
put(ws, f"A{last + 3}", "Grey bars are tasks, accent bars are milestones (conditional formatting on the week grid). Status is plain text.", "note")
setup(ws, {"A": 16, "B": 42, "C": 14, "D": 10, "E": 9, "F": 7, "G": 9, "H": 9, "I": 12}, f"J{first}", "5:6")

# ---------------------------------------------------------------- Checks
ws = ws_chk
title(ws, "Checks: the model against the deck",
      "Deck column holds the numbers printed in the deck (blue, typed from the deck). Every row must read OK before the deck goes out.")
head(ws, 4, ["Check", "Unit", "Deck says", "Model", "Difference", "Tolerance", "Result"])
o = lambda key: f"Outputs!$C${OUTR[key]}"
CHECKS = [  # label, unit, deck value, model formula, tolerance
    ("Revenue FY26", "$B", 1.20, f"={blk(1, 'total', 'C')}/1000", 0.005),
    ("Revenue FY31, target", "$B", 2.00, f"={blk(1, 'total', 'H')}/1000", 0.01),
    ("Revenue FY31, current path", "$B", 1.70, f"={blk(0, 'total', 'H')}/1000", 0.005),
    ("Revenue FY31, upside", "$B", 2.31, f"={blk(2, 'total', 'H')}/1000", 0.005),
    ("Growth a year, target", "%", 0.11, f"=({blk(1, 'total', 'H')}/{blk(1, 'total', 'C')})^(1/5)-1", 0.005),
    ("Lever: store refits, target", "$B", 0.28, f"={blk(1, 'refits', 'I')}/1000", 0.005),
    ("Lever: compact stores, target", "$B", 0.24, f"={blk(1, 'compact', 'I')}/1000", 0.005),
    ("Lever: online and the app, target", "$B", 0.18, f"={blk(1, 'online', 'I')}/1000", 0.005),
    ("Lever: trade sales, target", "$B", 0.10, f"={blk(1, 'trade', 'I')}/1000", 0.005),
    ("Levers sum to the bridge (2.0 − 1.2)", "$B", 0.80, "=SUM(D10:D13)", 0.005),
    ("Compact stores opened, target", "stores", 45, f"={blk(1, 'compact_open', 'H')}", 0),
    ("Capex per compact store", "$M", 1.1, "=CompactCapex", 0.0001),
    ("Investment FY27–31, target", "$B", 0.24, f"={blk(1, 'inv_total', 'I')}/1000", 0.005),
    ("Outputs bridge closes (selected scenario)", "$B", 0, f"={o('bridge')}", 0.000001),
    ("Phasing reaches 100% in FY31", "%", 1, f"={ph('H')}", 0),
    ("Pilot fits in 90 days", "days", 90, f"={PLAN_LEN}", 0),
]
fmt_for = {"$B": B, "%": PCT, "stores": INT, "$M": '"$"0.0"M"', "days": INT}
CK = {}
for i, (label, unit, deck, model, tol) in enumerate(CHECKS, 5):
    put(ws, f"A{i}", label)
    put(ws, f"B{i}", unit)
    put(ws, f"C{i}", deck, "input", fmt_for[unit])
    put(ws, f"D{i}", model, "link" if "!" in model or "Capex" in model else "formula", fmt_for[unit])
    put(ws, f"E{i}", f"=ROUND(D{i}-C{i},6)", "formula", "0.0000;-0.0000;0")
    put(ws, f"F{i}", tol, "input", "0.0000;-0.0000;0")
    put(ws, f"G{i}", f'=IF(ABS(E{i})<=F{i},"OK","Check")', "formula", align="right")
    CK[label] = i
lastck = 4 + len(CHECKS)
red = Font(name=FONT, size=10, bold=True, color="C42B1C")  # colour only for a real error the reader must fix
ws.conditional_formatting.add(f"G5:G{lastck}", FormulaRule(formula=['G5="Check"'], font=red))
put(ws, f"A{lastck + 2}", "Checks passing", bold=True)
put(ws, f"G{lastck + 2}", f'=COUNTIF(G5:G{lastck},"OK")&" of {len(CHECKS)}"', "formula", bold=True, align="right")
put(ws, f"A{lastck + 3}", "Growth check: (2.0 / 1.2)^(1/5) − 1 = 10.8%, which the deck rounds to “about 11%”.", "note")
setup(ws, {"A": 42, "B": 8, "C": 12, "D": 12, "E": 12, "F": 11, "G": 10}, "A5", "4:4")

# ---------------------------------------------------------------- Cover
ws = ws_cover
title(ws, "Northwind Home growth model, FY26–FY31",
      "Invented example for the Pane playbook (skills/pane/references/spreadsheets.md). All figures are illustrative.")
rows = [
    ("Question", "Can Northwind grow from $1.2B to $2.0B by FY31, and what has to be true?", "label", None),
    ("Scenario shown", "=Scenario", "link", None),
    ("Revenue FY31, scenario shown", f"=Outputs!C{OUTR['fy31']}", "link", B),
    ("Checks passing", f"=Checks!G{lastck + 2}", "link", None),
    ("How to use", "1. Change blue cells on Inputs only.  2. Switch the scenario at Inputs C5.  3. Read Outputs; the deck copies "
                   "its numbers from there.  4. Every row on Checks must read OK before the deck goes out.", "label", None),
    ("Built by", "scripts/build-model.py (openpyxl). Rebuild rather than hand-edit, so the script stays the source of truth.", "label", None),
]
for i, (a, b_, kind, fmt) in enumerate(rows, 4):
    put(ws, f"A{i}", a, bold=True)
    put(ws, f"B{i}", b_, kind, fmt, wrap=True, align="left")
r = 4 + len(rows) + 1
put(ws, f"A{r}", "Colour code", bold=True)
for j, (kind, text) in enumerate([("input", "Blue: typed input, change it here"), ("formula", "Black: formula on this sheet"),
                                   ("link", "Green: pulls from another sheet")]):
    put(ws, f"B{r + j}", text, kind)
r += 4
put(ws, f"A{r}", "Sheets", bold=True)
for j, (sh, what) in enumerate([("Inputs", "every driver, the scenario switch, a source id per row"),
                                 ("Calculations", "one block per scenario, then the selected block"),
                                 ("Outputs", "the deck's numbers in $B, and the scenario chart"),
                                 ("Checks", "deck numbers against the model, OK or Check"),
                                 ("Work plan", "the 90-day pilot as a Gantt"),
                                 ("Sources", "where each input comes from")]):
    put(ws, f"B{r + j}", f"{sh}: {what}")
setup(ws, {"A": 28, "B": 110}, "A4", "1:2", landscape=False)

wb.calculation.fullCalcOnLoad = True  # Excel recomputes on open; openpyxl stores no cached values
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)

# ================================================================= VERIFY: re-evaluate every formula in Python
REF = re.compile(r"(?:(?:'([^']+)'|([A-Za-z][A-Za-z0-9_]*))!)?(\$?[A-Z]{1,3}\$?\d+)(?::(\$?[A-Z]{1,3}\$?\d+))?(?![A-Za-z0-9_(])")


def serial(d):
    return (d - datetime(1899, 12, 30)) / timedelta(days=1)


def evaluator(book):
    names = {n: dn.attr_text for n, dn in book.defined_names.items()}
    name_re = re.compile(r"(?<![A-Za-z0-9_!'])(" + "|".join(sorted(names, key=len, reverse=True)) + r")(?![A-Za-z0-9_(])")
    cache = {}

    def cell(sheet, coord):
        key = (sheet, coord.replace("$", ""))
        if key not in cache:
            v = book[sheet][key[1]].value
            if isinstance(v, datetime):
                v = serial(v)
            cache[key] = run(sheet, v[1:]) if isinstance(v, str) and v.startswith("=") else (0 if v is None else v)
        return cache[key]

    def rng(sheet, a, b):
        (ca, ra), (cb, rb) = (re.match(r"([A-Z]+)(\d+)", x.replace("$", "")).groups() for x in (a, b))
        return [cell(sheet, f"{get_column_letter(c_)}{r_}") for r_ in range(int(ra), int(rb) + 1)
                for c_ in range(column_index_from_string(ca), column_index_from_string(cb) + 1)]

    def flat(*a):
        return [x for v in a for x in (v if isinstance(v, list) else [v])]

    def run(sheet, f):
        def sub(m):
            sh = m.group(1) or m.group(2) or sheet
            return f"RG({sh!r},{m.group(3)!r},{m.group(4)!r})" if m.group(4) else f"RC({sh!r},{m.group(3)!r})"
        conv = []
        for p in re.split(r'("[^"]*")', f):
            if not p.startswith('"'):
                p = name_re.sub(lambda m: names[m.group(1)], p)
                p = REF.sub(sub, p).replace("^", "**").replace("<>", "!=").replace("&", "+")
                p = re.sub(r"(?<![<>!=])=(?!=)", "==", p)
            conv.append(p)
        env = {"RC": cell, "RG": rng, "ABS": abs, "ROUND": round,
               "SUM": lambda *a: sum(flat(*a)), "MAX": lambda *a: max(flat(*a)), "MIN": lambda *a: min(flat(*a)),
               "IF": lambda c, a, b="": a if c else b, "AND": lambda *a: all(flat(*a)),
               "CHOOSE": lambda i, *a: a[int(i) - 1], "MATCH": lambda v, lst, _t=0: lst.index(v) + 1,
               "COUNTIF": lambda lst, v: str(sum(1 for x in lst if x == v))}
        # The expression is one of this script's own formulas, translated above; no builtins are exposed.
        return eval("".join(conv), {"__builtins__": {}}, env)

    return cell


book = load_workbook(OUT)
val = evaluator(book)
n = 0
for s in book.worksheets:
    for rowc in s.iter_rows():
        for c in rowc:
            if isinstance(c.value, str) and c.value.startswith("="):
                n += 1
                v = val(s.title, c.coordinate)
                assert v is not None and not (isinstance(v, float) and not math.isfinite(v)), (s.title, c.coordinate, c.value)

results = [(ws_chk[f"A{i}"].value, val("Checks", f"D{i}"), val("Checks", f"G{i}")) for i in range(5, lastck + 1)]
for label, model, res in results:
    print(f"  {res:5}  {label:46} {model:.4f}")
assert all(res == "OK" for _, _, res in results), "a check failed"
assert abs(val("Outputs", f"C{OUTR['fy31']}") - 2.0) <= 0.01
print(f"wrote {OUT} ({n} formulas, {len(results)} checks OK)")
