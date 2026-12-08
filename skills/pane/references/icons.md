# Icons – app icons, tab icons and marks

How the owner wants an icon or logo made, in any project. The method produced Pane's mark (three options, one
applied) and the tiger icon of his journaling app (eighteen numbered options, then a second round); both landed in
the first or second round, where earlier design rounds had been rejected. His words afterwards: "the icon
thing was amazing".

## Draw options in code, never one design

- **Write the options as a script** that outputs SVG: shared parts (the face, the pane, the tile gradients) in one
  module, each option a small entry with a key, a name, a tile colour, a one-line idea and a draw function. The
  script can then redraw every option at any size, cut and tile in one run.
- **How many**: three when the direction is clear (Pane: two panes, one glass pane, a P made of panes); many when
  it is a search (the tiger: eighteen). After a note from the owner ("cute and professional at the same time"),
  run a second round that changes the idea, not only the details (a paw, a tail, a letter, a badge, circles only).
- **Number every option** in the order shown, so he can answer with a number.

## Judge small first

- Render every option at **16, 32 and 48 px**, enlarged pixel for pixel (16 px at 10×, 32 at 5×, 48 at 3×), on a
  **light and a dark tab colour**, before anyone looks at the large version. A judging sheet puts the 512 tile on
  the left and the six small cells beside it.
- Also show it where it will live: a browser tab strip (active, background, pinned) in light and dark, beside the
  product name in the nav at 24 to 28 px, on a phone home screen.
- **Drop what fails at 16 px**, and write down why: "at 16 px the closed eye sinks into the cheek stripes and the
  tiger reads as one-eyed"; "the sticker edge takes the pixels the face needs". Dropped options stay in the source,
  marked as dropped.

## Two cuts of one drawing

- **Small cut, 16 to 48 px**: fewer parts, thicker strokes, the subject slightly larger. Pane's small cut is one
  pane and one glint; the tiger's small cut draws the face about 7% larger, enlarges the eyes
  and drops ruled lines and extra stripes.
- **Full cut, from 96 px**: the second pane behind, the two-stroke glint, the painted texture.
- Same composition and colours in both, so the icon does not change character between the tab and the home screen.

## The composition that won twice

The subject **large, tilted about 10°, and cropped by the tile edge**. Pane's glass pane is rotated 11° and runs
off the bottom of the tile; the tiger's winning option, "Corner", leans in from the corner at −10° with
one ear cut by the edge. A centred, upright, fully contained subject tends to read smaller and stiffer at 16 px. Start a new
icon from this composition and let the options test it, not replace it.

## Abstract mark or character

- **Tools get abstract marks**: Pane is a pane of glass on a blue tile; the owner rejected a cartoon creature for
  it.
- **Companion products get a character**: the journaling app's agents are pets, so its icon is the tiger's face.
- This split is a reading of his two choices, not a rule he stated; when unsure, put both kinds in the options.

## Ship the whole set

One chosen option becomes every file, drawn from the same script:

| File | How it is drawn |
| --- | --- |
| Tab icon, 32 px (and an SVG favicon) | Small cut, its own rounded corners, transparent outside them. |
| Icons 192 and 512 | Full cut, square: the launcher rounds it. |
| Apple touch icon, 180 | Full cut, square, no transparency. |
| Maskable 512 | Everything drawn at 80% about the middle (with a nudge where the subject sits off-centre), so it survives the safe circle. |
| Light and dark tiles | A second tile colour where the first would vanish: the tiger uses a deep ink tile on light grounds and sky blue on dark, chosen with `media="(prefers-color-scheme: dark)"`, light pair last for browsers that ignore `media`. |
| The mark in the app | The same art in the nav or top bar, following the theme with one CSS rule, not a check in every component. |

- **Add a version stamp** to icon URLs (`?v=20261124`) and bump it whenever the files are redrawn; browsers keep
  icons by address for days and will otherwise show the old one.
- Keep the generator script and the options in the repo (a README listing the numbers, the files, the dropped ones
  and how to ship another option), so the choice can be revisited without redrawing.

## Asking the owner

- Hand the options over as a **contact sheet or a review page** (an Artifact): each option numbered, its large tile,
  its 16 and 32 px tab cells on light and dark, its name and one-line idea, the dropped ones with their reason.
- Lead with your top three and one sentence each on why ("built from circles, so it stays sharp at 16 px").
- After he picks, show the chosen one on every candidate tile colour and in real tab strips before shipping, then
  screenshot it live in the tab, the nav and on a phone, in light and dark.

## Before you hand over

- [ ] Options drawn by a script, numbered, with a second round when the first misses.
- [ ] Every option judged at 16, 32 and 48 px on light and dark before the large version; failures dropped with a reason.
- [ ] Small and full cuts of the chosen drawing.
- [ ] Full set shipped: tab, 192, 512, apple touch, maskable at 80%, dark-ground tile where needed, in-app mark.
- [ ] Version stamp bumped; live screenshots in tab and nav, light and dark.
