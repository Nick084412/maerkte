---
name: Märkte
description: Banknote. An explanatory market site printed like money, each view in the colour of a Euro note.
colors:
  note-20-blue: "#2f6fa8"
  note-5-grey: "#5f6e76"
  note-200-ochre: "#b4862b"
  note-50-orange: "#b85d1c"
  note-100-green: "#2f7a4c"
  note-500-violet: "#6a4f8f"
  note-20-blue-light: "#8dbbe6"
  note-5-grey-light: "#b4c0c6"
  note-200-ochre-light: "#e0b65e"
  note-50-orange-light: "#f0a066"
  note-100-green-light: "#7cc99a"
  note-500-violet-light: "#b9a2dc"
  up: "#5cc28a"
  down: "#ff806c"
  heat-minus-3: "#c2412f"
  heat-minus-2: "#8e3b31"
  heat-minus-1: "#4a2b2b"
  heat-zero: "#272e39"
  heat-plus-1: "#22412f"
  heat-plus-2: "#2b6a45"
  heat-plus-3: "#3d9a62"
  ground: "#10151d"
  ground-raised: "#161c26"
  ground-shade: "#1c2330"
  ink: "#efe9dc"
  ink-soft: "#c9c3b6"
  ink-muted: "#9d998f"
  hairline: "#283140"
  hairline-strong: "#38414f"
  hairline-cream: "#efe9dc1c"
  field-white: "#ffffff"
  field-ink: "#16202c"
typography:
  display:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(48px, 5.2vw, 80px)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(42px, 5vw, 68px)"
    fontWeight: 750
    lineHeight: 1.04
    letterSpacing: "-0.028em"
  title:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(26px, 2.4vw, 32px)"
    fontWeight: 750
    lineHeight: 1.04
    letterSpacing: "-0.008em"
  story-title:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.012em"
  brand:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "25px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(17px, 1.5vw, 20px)"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    letterSpacing: "0.1em"
  microtext:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "6.5px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.32em"
  figure-lead:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(44px, 6vw, 72px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  figure-large:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(26px, 2.4vw, 34px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  figure-tile:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(24px, 2.4vw, 34px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  drawer-price:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(38px, 6vw, 52px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.015em"
    fontFeature: "lnum, tnum"
  figure:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    fontFeature: "tnum"
rounded:
  tile: "3px"
  check: "5px"
  control: "6px"
  field: "10px"
  overlay: "14px"
  pill: "999px"
spacing:
  row: "12px"
  rule-gap: "16px"
  gap: "22px"
  story-row: "26px"
  field-block: "clamp(22px, 2.4vw, 32px)"
  gutter: "max(3.5vw, 16px)"
  container: "1320px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.control}"
    padding: "10px 18px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.ground-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 18px"
    height: "44px"
  seg-option:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.control}"
    padding: "6px 15px"
    height: "36px"
  seg-option-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.control}"
  nav-link:
    textColor: "{colors.ink-muted}"
    padding: "10px 10px"
  nav-link-active:
    textColor: "{colors.ink}"
  input-field:
    backgroundColor: "{colors.ground-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "10px 12px"
    height: "44px"
  search-trigger:
    backgroundColor: "{colors.ground-raised}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    height: "40px"
  checkbox-checked:
    backgroundColor: "{colors.note-20-blue}"
    textColor: "{colors.ground}"
    rounded: "{rounded.check}"
    size: "18px"
  note-field:
    backgroundColor: "{colors.note-20-blue}"
    textColor: "{colors.field-white}"
    padding: "clamp(26px, 3.4vw, 44px) 0 clamp(34px, 3.8vw, 50px)"
  note-field-ochre:
    backgroundColor: "{colors.note-200-ochre}"
    textColor: "{colors.field-ink}"
  heat-tile:
    textColor: "{colors.ground}"
    typography: "{typography.figure-tile}"
    rounded: "{rounded.tile}"
    padding: "12px 14px"
---

# Design System: Märkte

## Overview

**Creative North Star: "The Printed Note"**

Märkte is printed like money, at night: the "Nachtdruck" palette. The ground is a deep intaglio blue-black (not paper white) with warm cream ink like banknote paper, ruled by hairlines the way a security print is ruled by fine lines, and a faint guilloche texture lies over the whole page. Every view carries the colour of one Euro note: Heute and Erklärungen are the 20 € blue, Alle Werte and Screener the 5 € grey, Unterbewertet and Wissen the 200 € ochre, Vergleich the 50 € orange, Sparplan the 100 € green, Watchlist the 500 € violet. That colour lives in one place per view at its printed shade: a full-bleed note field at the top, filled with faint white guilloche waves and closed by a line of microtext, plus the fills of selection (checked box, focus ring, text selection). Where the note colour has to read as text or a thin line on the dark ground (nav underline, sorted column, chips, quiet links), it switches to its light reading.

The signature is the daily rosette on the Heute field: a guilloche rosette of interlaced hypotrochoid bands drawn from the day's real market data. Its lobe count comes from the share of stocks that are up, its depth from the spread between the strongest and weakest sector, its rotation from the average move. Everything below the field is print, not app: sections sit directly on the ground under a 1.5px cream rule, lists and tables are separated by hairlines, numbers are set in tabular figures, and nothing rests on a card, a shadow or a decorative gradient.

One typeface, Hanken Grotesk (self-hosted), carries brand, headings, prose, labels and every figure. Density is calm and editorial for reading views and tighter for tables and the screener; the note field is the only loud surface on any screen.

**Key Characteristics:**
- Night ground (#10151d) with cream ink (#efe9dc), two hairline weights and a fixed guilloche texture at opacity .32.
- One Euro-note colour per view: printed shade for the note field and selection fills, light reading for text and thin lines.
- Data-drawn guilloche rosette as the signature; static guilloche waves and microtext as the field's texture.
- Hanken Grotesk for everything; tabular figures for every number.
- Print structure: 1.5px cream top rules and hairline dividers instead of cards; flat charts.

## Colors

Night ground and cream ink carry the page; one note colour per view marks where you are; green and red are reserved for direction.

### Primary
- **20 € Blue** (note-20-blue): the default note colour and the value of `--sonne` on Heute and Erklärungen. Fills the note field, checked boxes, the focus ring and text selection, and borders toasts.
- **The per-view note colours** override `--sonne` via `body[data-v]`: **5 € Grey** (note-5-grey) for Alle Werte and Screener; **200 € Ochre** (note-200-ochre) for Unterbewertet and Wissen; **50 € Orange** (note-50-orange) for Vergleich, a contrast adaptation of the note's #d0702a so white text holds 4.5:1; **100 € Green** (note-100-green) for Sparplan, a contrast adaptation of #3d8a58; **500 € Violet** (note-500-violet) for Watchlist. The printed shades are unchanged from the light print.
- **Light readings** (note-20-blue-light, note-5-grey-light, note-200-ochre-light, note-50-orange-light, note-100-green-light, note-500-violet-light): the value of `--sonne2` per view. They carry the note colour as text and thin lines on the night ground: the 3px active-nav underline, the sorted table column, chips, filter summaries, quiet link buttons and hover text.

### Secondary
- **Rising Green** (up): positive changes, always with a "+" sign; also the Termine dividend tag. Its 12 % tint (#5cc28a1f) is the soft fill.
- **Falling Red** (down): negative changes, always with a typographic minus; soft fill #ff806c1f.

### Tertiary: the heat scale
- **Seven flat stops** (heat-minus-3 through heat-plus-3) form a diverging scale for the sector and country map that runs from a saturated red through dark, desaturated tiles near zero to a saturated green, so the strongest moves glow and calm sectors sink into the ground. Tile fills are interpolated between stops on a 0.55 power curve, scaled to the selected period. The only gradient on the site is the small legend bar under the map that shows this scale.

### Comparison series
- Vergleich draws up to four series in cream #efe9dc, blue #5b9ad6, orange #f0a066 and violet #b9a2dc (in that order); line-end dots carry a ground-raised ring. Series colours never signal direction.

### Neutral
- **Night Ground** (ground): page ground, detail drawer, heat-map ground and tile seams; also the text on ink-filled controls (`--auf-ink`). The sticky header is this ground at 94 % (#10151df0) with blur.
- **Raised Ground** (ground-raised): inputs, selects, secondary buttons, "mehr", search trigger, popovers and toasts.
- **Shade Ground** (ground-shade): segment track.
- **Cream Ink** (ink): text, the 1.5px section rule, primary buttons, active segment, nav badge, selected-tile ring. Link underlines are cream at 30 % (#efe9dc4d); row hover is a cream wash at 4 % (#efe9dc0a).
- **Ink Soft** (ink-soft) and **Ink Muted** (ink-muted): secondary prose; labels, inactive nav, captions, footnotes.
- **Hairline** (hairline), **Hairline Strong** (hairline-strong), **Cream Hairline** (hairline-cream, 11 % cream): dividers between rows, filter bands and table heads; field borders; header and drawer edges.
- **Field White** (field-white) and **Field Ink** (field-ink): text set on a note field. White on every field except the 200 € ochre, which keeps the dark #16202c it had in the light print.

### Named Rules
**The One Note Rule.** Each view shows exactly one note colour, and only in the note field and the marks of selection. It never appears on badges, rank numbers or general emphasis.

**The Light Reading Rule.** On the night ground a note colour is never set as text or a thin line at its printed shade; it uses its light reading (`--sonne2`). The printed shade is kept for fields and fills.

**The Contrast Before Fidelity Rule.** A note colour that cannot carry white text at 4.5:1 is darkened (50 € and 100 €) or switches its field text to dark ink #16202c (200 € ochre). Legibility wins over the exact printed shade.

**The Sign-First Rule.** Direction is carried by the sign (+ / −) first; green and red only reinforce it. Inside a note field, changes are set in white with their sign, not in green or red.

## Typography

**Display Font:** Hanken Grotesk (with Helvetica Neue, Arial)
**Body Font:** Hanken Grotesk
**Label/Mono Font:** Hanken Grotesk, tabular figures for all numbers

**Character:** one grotesk across the whole site, heavy (750 to 800) and tightly tracked for headings like the bold numerals on a note, plain 400 for reading, and 600 tabular for figures.

### Hierarchy
- **Display** (800, clamp(48px, 5.2vw, 80px), 0.92): the day's market word in the Heute note field.
- **Headline** (750, clamp(42px, 5vw, 68px), 1.04): view titles in their note field.
- **Title** (750, clamp(26px, 2.4vw, 32px), 1.04): section titles (Branchenkarte, Gewinner, Termine).
- **Story title** (700, 26px, 1.1): Erklärungen entries; the first entry grows to clamp(30px, 3.2vw, 42px).
- **Lead** (400, clamp(17px, 1.5vw, 20px), 1.45): the field sentence, max 36ch.
- **Body** (400, 15.5px, 1.6): prose, max 66 to 80ch.
- **Label** (500, 11px, 0.1em, uppercase): table heads, index-band names, group labels in detail lists. Labels name data, never sit above a headline.
- **Microtext** (600, 6.5px, 0.32em, uppercase): the note field's closing line; decorative, hidden from assistive tech.
- **Figures** (600, tabular): figure-lead for the Sparplan result, figure-large for field key figures, figure-tile on heat tiles, figure (15px) in rows; drawer-price is 700 with lining tabular figures.

### Named Rules
**The One Face Rule.** Hanken Grotesk is the only typeface; no serif, no condensed face, no system display face. Hierarchy comes from weight, size and tracking.

**The Tabular Figure Rule.** Every number (changes, prices, key figures, ranks, dates in Termine) uses tabular figures so columns align.

## Layout

Centred container of 1320px with gutters of max(3.5vw, 16px). The header is sticky (brand, horizontally scrolling nav, search) with the index band below it. The first block of each view is the note field: it breaks out to full bleed, sits flush under the header and is followed by 22 to 28px of ground. On Heute the field is a three-column grid (text, key figures behind a white 25 % rule, rosette at 160 to 210px); the start grid below is map (1.55fr) beside movers (1fr), stacking under 1060px. Sections are separated by a 1.5px cream rule with 16px above their content; rows use 12px vertical padding, Erklärungen 26px.

Responsive: at 900px and below the field becomes one column, the rosette moves into a row with its caption to its right (110px, 92px under 520px), and the three key figures move under a white rule, top-aligned in three columns. Tables drop optional columns under 760 and 700px; Termine drop the type column under 520px.

## Elevation & Depth

Flat print on a night ground. Nothing resting in the layout has a shadow; depth is conveyed by the cream rule, hairlines, the one coloured field and a single fixed texture: `guilloche.svg` repeated down the page (100% × 46vh) behind everything at opacity .32. Floating layers (drawer, popovers, toasts) separate from the page mainly by the raised ground and a hairline border; their casts are kept as shipped.

### Shadow Vocabulary
- **Drawer cast** (`box-shadow: -24px 0 60px -20px #16202c33`): the detail drawer over the #16202c66 scrim.
- **Popover cast** (`box-shadow: 0 24px 50px -18px #16202c33`): search results and suggestion lists.
- **Toast cast** (`box-shadow: 0 18px 40px -14px #16202c33`): alarm toasts.
- **Tile seam** (`box-shadow: inset 0 0 0 2px #10151d`): the ground showing between heat tiles; the selected tile adds `inset 0 0 0 4px #efe9dc`.

### Named Rules
**The Flat Print Rule.** Resting sections, lists, rows and filters get no shadow and no card fill.

**The Flat Fill Rule.** Charts fill under their line with the series colour at fill-opacity .07, never a gradient.

## Shapes

Mostly square print geometry: sections and lists have no radius, the heat map has square corners with 3px tiles. Controls are gently rounded at 6px (buttons, segments, "mehr"), checkboxes at 5px, input fields at 10px, the search overlay at 14px, and the search trigger, chips and close button are pills. The rosette is the one circular figure, framed by two thin rings.

## Components

### Buttons
- **Shape:** gently rounded (6px).
- **Primary:** cream ink fill with night-ground text, 600 weight, at least 44px tall. Primary is ink in every view, never the note colour.
- **Secondary:** raised ground with a hairline-strong border and cream text.
- **Hover / Focus:** focus ring is 2px in the view's note colour, offset 2px.

### Segment switches
- Shade-ground track with a hairline border and 2px padding; options ink-muted 400; active option cream fill, night-ground text, 600. Small variant 32px tall.

### Navigation
- Text links in ink-muted 14.5px; active link turns cream 500 with a 3px underline in the view's light reading. Watchlist count is a small cream badge with night-ground figures. On narrow screens the nav scrolls horizontally and the search trigger collapses to its icon.

### Inputs / Fields
- **Style:** raised-ground fill, hairline-strong border, 10px radius, 44px tall; selects carry a chevron.
- **Focus:** border turns the note colour.
- **Checkbox:** 18px, 5px radius; checked fills the note colour with a night-ground tick.

### Note field (signature)
The full-bleed head of every view (the Heute "Lage" and each view's first title row): note colour at its printed shade with `guilloche.svg` (white waves at 13 % opacity, stretched to fit), white headline and text, and a microtext line along the bottom edge in white at 55 % opacity (dark ink #16202c in the ochre field). The microtext is a CSS `::after` with empty alt text so screen readers skip it.

### Daily rosette (signature)
An SVG of two counter-rotating sets of seven hypotrochoid bands plus an inner six-band ring, white 0.55px strokes at 82 % opacity inside two thin rings. Lobes = round(4 + share up / 7), clamped 5 to 17; depth from the sector spread, clamped .18 to .62; rotation = average change × 40°. A short white caption under it (beside it on mobile) explains how it is drawn.

### Heat map
Treemap of sectors or countries on the night ground, tiles filled by the heat scale, separated by a 2px seam of ground; selected tile gets an inner cream ring. Flat tiles place name and value side by side. Tile text follows the contrast test in `farbe()`: night-ground text (#10151d) on the bright stops, white on the dark stops near zero.

### Hairline lists and tables
Movers, Termine, Erklärungen, detail facts and tables are open rows on the ground divided by hairlines, with a faint cream wash (#efe9dc0a) on hover. Table heads use the label style above a hairline-strong rule; the sorted column is set in the light reading.

### Footnote
Every view ends with an ink-muted 13px footnote naming the source, the delay and "Keine Anlageberatung".

## Do's and Don'ts

### Do:
- **Do** give each view exactly one Euro-note colour through `body[data-v]` overriding `--sonne` and `--sonne2`, and use it only for the note field and selection marks.
- **Do** use the light reading (`--sonne2`) whenever the note colour is text or a thin line on the night ground.
- **Do** open every view with the full-bleed note field: guilloche waves, white type (dark ink #16202c on 200 € ochre), microtext line with empty alt text.
- **Do** draw the Heute rosette from the data: lobes from the share up, depth from the sector spread, rotation from the average.
- **Do** separate sections with a 1.5px cream top rule and rows with hairlines, directly on the ground.
- **Do** set every number in Hanken Grotesk 600 with tabular figures, and give every change a sign (+ / −).
- **Do** keep primary buttons cream with night-ground text and controls at 6px radius.
- **Do** end every view with the source, delay and "Keine Anlageberatung" footnote.

### Don't:
- **Don't** put sections, filters or list items on cards with fills, borders all round or shadows.
- **Don't** use gradients as decoration; chart areas are flat at fill-opacity .07, and the heat legend bar is the only gradient.
- **Don't** use a note colour for badges, rank numbers or as a direction signal.
- **Don't** bring back the old weather world: sun yellow, weather icons, Newsreader, IBM Plex.
- **Don't** add a second typeface.
- **Don't** put a small upper-case label above a headline as a kicker; labels name data columns and groups only.
- **Don't** use a note colour at its printed shade where white text on it falls under 4.5:1; darken it or switch the field text to dark ink.


## Appendix: Light theme (toggle)

Nachtdruck is the default. The header button `#thema` (sun/moon, aria-pressed) toggles `html[data-thema=hell]`, persisted as `localStorage maerkte:thema`; an inline script in the head applies it before first paint, and `themaSetzen()` in werkzeuge.js updates theme-color and redraws the sector map (heat stops are read from CSS). The light block at the end of site/fein.css restores the paper palette: ground #f6f7f4, raised #ffffff, shade #eceee9, ink #16202c / #46515c / #5d6770, hairlines #dde1dc / #c4cac3 / #16202c17, up #2e7d4f, down #c2412f, heat #b23a2c #d27565 #ecc3ba #e3e6e1 #b9dcc4 #62a87d #2e7d4f, light readings #24578a #4a565d #7a5a18 #974a14 #24603b #553e74, comparison lines #16202c #2f6fa8 #b85d1c #6a4f8f, no page texture. Tints use `rgb(var(--wash) / a)` so hovers work in both.


## Appendix: Depots view

The Depots view (site/depots.js, #v-depots) takes the 10 € note: field #a3364b, light reading #ee95a5 (paper theme #86293b). Up to three portfolio columns ruled by a 1.5px ink top line, inline-editable name, Betrag/Anteil segment, position rows on hairlines, then Auswertung: shared line chart (series colours --v0..--v2, same as Vergleich), a metrics table with one column per depot, and per-depot feedback columns with bullet points (6px dot in the light reading), a "Streuung" mark (eng = down colour, breit = up colour, outlined, never filled) and 4px proportion bars in the light reading. All data stays in localStorage (maerkte:depots).


## Appendix: Depotauszüge einlesen

Each depot column has a drop field (.dp-ablage: 1.5px dashed hairline, radius 10, upload icon in the light reading; solid border and wash tint while dragging). Files are read in the browser only: PDFs via self-hosted pdf.js (site/lib), scanned pages and images via self-hosted tesseract.js with German data, both loaded lazily. A review list (.dp-import) follows between hairlines: checkbox, matched name with source name, ISIN and file in small muted text, unmatched rows in the down colour with a search field to replace, editable amount; actions "Ins Depot übernehmen" (ink button), "Bisherige Positionen ersetzen", "Verwerfen". ISIN/WKN map: site/isin.json from isin_bauen.py (Xetra instrument list).
