# Prototypes – clickable mock-ups and option pages

How the owner wants a standalone product mock-up and a design-options review page made. A prototype shows a
product that does not exist yet as something a reader can click; an options page puts a few directions side by
side so he can decide with one number. Use invented companies and places (Northwind, Harbor & Finch, "City A" to
"City I"); never a real client, its numbers or its wording.

## When a prototype beats slides

- **The idea is a tool someone would use.** A strategy that ends in "a cockpit that ranks cities and gates each
  opening" is believed once the reader opens the cockpit, picks a city and sees why it is on hold.
- **The audience will ask "what happens when…".** A clicked answer settles it faster than a backup slide.
- **A film or walkthrough will be made from it.** The prototype is the set: the film captures its real screens.
- **Not** when the point is one argument or one number: that is a slide (see `presentations`). A deck and a
  prototype work together: the deck makes the case, the prototype shows the mechanism, and both use the same
  rule set and the same numbers.

## One HTML file or a Pane-based app

| | One self-contained HTML file | A Pane-based app |
| --- | --- | --- |
| Use when | It travels: emailed, opened from a shared drive, shown on a borrowed laptop, frozen with a deliverable. | It lives in a repo, needs real components, or will become the product. |
| How | Inline CSS and JS, no network, inline SVG for marks and charts drawn in code, system or bundled fonts. One `DATA` object at the top holds every figure. | Screens built from Pane pieces and an app shell, one file per screen, routed by hash, stills shot by a script. |
| Example | The growth-cockpit mock-up: seven views in about 130 KB, opened by double-click. | Pane's eight Meridian screens: ops, dashboard, tasks, accounting, finance, research, co-editing, evals. |

Either way: a calm shell (a slim top bar, a rail of views, one content area), Pane's look (ink-alpha neutrals,
hairlines, one accent, one easing), works from 1280 to 1920 wide and degrades sensibly to a laptop.

## Sample data, believable and labelled

- **Believable**: figures with units, plausible ranges and totals that add up; names that sound like a business
  ("Commercial Director", "City G, tier 2"). Recompute anything shown twice so it matches everywhere.
- **Labelled**: the page title says it ("Growth Cockpit (illustrative mockup)"); each view with sample figures
  carries one quiet line ("Sample cities, invented numbers"); table headers say "Sample city". No tinted banner;
  muted text is enough.
- **Separated**: keep real public facts apart from sample data. The cockpit had a "How it works" view saying what
  is real, what is sample, and what a pilot would need from the client, and a facts panel where every fact has a
  source.
- **Honest about the engine**: if no model runs, say so ("Rules today, models after the pilot. A person approves
  every action."). Never let a mock-up imply AI or data that does not exist.
- **One place to change it**: a comment above the data block, "all figures are illustrative sample data. Replace
  values here only."

## Scripted states

A prototype has to look right in every view on demand, for a film, a screenshot set or a live walkthrough.

- **A guided demo**: a list of steps, each with a caption and the view it shows, and a small bar with Back, Next,
  Play and Restart. Keyboard: Space pauses, arrows step, Escape leaves.
- **Every step can be entered cold.** A `prepare(i)` function resets the state and replays what earlier steps
  would have done (create the action, select the city, open the "why"), so Back, Next and a jump to step 4 always
  land in the same state. This is what makes captures repeatable.
- **Expose it to scripts.** The capture script loads the file, calls `prepare(3)`, waits, and screenshots; a list
  of `[option, step, name]` jobs produces every still in one run at a fixed viewport and device scale.
- A demo cursor and a highlight ring may point at what the caption names; both hide under reduced motion.
- Each state change is a real interaction (approve, send back, change a weight), so a person can also drive it by
  hand and see the same result.

## Presenting options

The options page is how a design decision gets made. One self-contained page, one section per decision.

- **Three options for a decision** (a deck direction, a product look, a film style). **Many for a visual search**
  (marks, icons, names): six marks, eighteen icons. Fewer than three is a proposal, not a choice.
- **Number every option** ("Option 2, Annual Report"; icons 1 to 18) so the owner can answer "2" or "4, but on the
  dark tile".
- **Show each option on the same content**: the same two pages plus the title, the same dashboard view, the same
  three film frames. Put today's version first "for reference" so the change is visible.
- **Judge at the size that matters**: slides at 1280 × 720, screens at 1440 × 900, marks at 24 and 64 px and on the
  dark ground, icons at 16 px in a tab. An option that fails at its real size is dropped and said to be dropped.
- **Per option**: the idea in one sentence, "What changes" (concrete: sizes, fonts and their fallbacks, layout),
  "What it costs" (hours, risk, what breaks), and an honest flaw where there is one.
- **End each section with "My recommendation"**, one or two sentences naming the number and the condition that
  would change it ("ship Option 1 now if there is not a full day before Friday"). Close with a summary of all
  picks.
- **Options are copies.** Restyle a copy (`cockpit-1.html` to `-3.html`) and link it so he can click through every
  view; leave the original untouched and say so at the end ("these are samples only").
- Real screenshots of the options, not descriptions; every number copied from the source, none invented.

## Handing it over

- Publish the options page or the prototype as an Artifact and give the link; screenshots go in with the files.
- For a prototype, the handoff lists the views, how to start the guided demo, the keyboard, and what is sample.
- Shoot stills of every view and step (light and dark where both exist) with the same script, and keep them next
  to the file. A film made from it uses the same captures.
- Freeze the prototype with the deck it belongs to (see `agentic-work`), so the version shown and the version
  filmed are the same file.

## Before you hand over

- [ ] Title and every sample view say the data is sample; real facts are separated and sourced.
- [ ] Every view and every demo step can be entered cold and looks finished; Back and Next are repeatable.
- [ ] Numbers match the deck and the model wherever they appear twice.
- [ ] Options are numbered, shown on the same content at their real size, with change, cost and a recommendation.
- [ ] The file works offline from a double-click (single-file) or from its hash route (Pane app).
- [ ] Checked against the unslop signs list; screenshots at 1440 and the smallest supported width.
