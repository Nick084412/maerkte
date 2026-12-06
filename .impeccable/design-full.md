---
name: Märkte
description: Banknote. An explanatory market site printed like money, each view in the colour of a Euro note.
colors:
  note-20-blue: "#2f6fa8"
  note-20-blue-deep: "#24578a"
  note-5-grey: "#5f6e76"
  note-200-ochre: "#b4862b"
  note-50-orange: "#b85d1c"
  note-100-green: "#2f7a4c"
  note-500-violet: "#6a4f8f"
  up: "#2e7d4f"
  down: "#c2412f"
  heat-minus-3: "#b23a2c"
  heat-minus-2: "#d27565"
  heat-minus-1: "#ecc3ba"
  heat-zero: "#e3e6e1"
  heat-plus-1: "#b9dcc4"
  heat-plus-2: "#62a87d"
  heat-plus-3: "#2e7d4f"
  paper: "#f6f7f4"
  paper-white: "#ffffff"
  paper-shade: "#eceee9"
  ink: "#16202c"
  ink-soft: "#46515c"
  ink-muted: "#5d6770"
  hairline: "#dde1dc"
  hairline-strong: "#c4cac3"
  hairline-ink: "#16202c17"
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
    textColor: "{colors.paper-white}"
    rounded: "{rounded.control}"
    padding: "10px 18px"
    height: "44px"
  button-secondary:
    backgroundColor: "transparent"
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
    textColor: "{colors.paper-white}"
    rounded: "{rounded.control}"
  nav-link:
    textColor: "{colors.ink-muted}"
    padding: "10px 10px"
  nav-link-active:
    textColor: "{colors.ink}"
  input-field:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "10px 12px"
    height: "44px"
  search-trigger:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    height: "40px"
  checkbox-checked:
    backgroundColor: "{colors.note-20-blue}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.check}"
    size: "18px"
  note-field:
    backgroundColor: "{colors.note-20-blue}"
    textColor: "{colors.paper-white}"
    padding: "clamp(26px, 3.4vw, 44px) 0 clamp(34px, 3.8vw, 50px)"
  note-field-ochre:
    backgroundColor: "{colors.note-200-ochre}"
    textColor: "{colors.ink}"
  heat-tile:
    textColor: "{colors.ink}"
    typography: "{typography.figure-tile}"
    rounded: "{rounded.tile}"
    padding: "12px 14px"
---

# Design System: Märkte

## Overview

**Creative North Star: "The Printed Note"**

Märkte is printed like money. The page is cool paper white with dark ink, ruled by hairlines the way a security print is ruled by fine lines, and every view carries the colour of one Euro note: Heute and Erklärungen are the 20 € blue, Alle Werte and Screener the 5 € grey, Unterbewertet and Wissen the 200 € ochre, Vergleich the 50 € orange, Sparplan the 100 € green, Watchlist the 500 € violet. That colour lives in one place per view: a full-bleed note field at the top, filled with faint white guilloche waves and closed by a line of microtext, plus the small marks of selection (nav underline, checked box, sorted column, focus ring).

The signature is the daily rosette on the Heute field: a guilloche rosette of interlaced hypotrochoid bands drawn from the day's real market data. Its lobe count comes from the share of stocks that are up, its depth from the spread between the strongest and weakest sector, its rotation from the average move. Everything below the field is print, not app: sections sit directly on paper under a 1.5px ink rule, lists and tables are separated by hairlines, numbers are set in tabular figures, and nothing rests on a card, a shadow or a decorative gradient.

One typeface, Hanken Grotesk (self-hosted), carries brand, headings, prose, labels and every figure. Density is calm and editorial for reading views and tighter for tables and the screener; the note field is the only loud surface on any screen.

**Key Characteristics:**
- Cool paper (#f6f7f4, not cream) with ink (#16202c) and two hairline weights.
- One Euro-note colour per view, carried by the full-bleed note field and the selection marks only.
- Data-drawn guilloche rosette as the signature; static guilloche waves and microtext as the field's texture.
- Hanken Grotesk for everything; tabular figures for every number.
- Print structure: 1.5px ink top rules and hairline dividers instead of cards; flat charts.

## Colors

Paper and ink carry the page; one note colour per view marks where you are; green and red are reserved for direction.

### Primary
- **20 € Blue** (note-20-blue): the default note colour and the value of `--sonne` on Heute and Erklärungen. Fills the note field, underlines the active nav link, fills checked boxes, colours the sorted column, focus ring, selection, the chart line of the visitor's own series. Its deep step (note-20-blue-deep) is used for hover and chip text.
- **The per-view note colours** override `--sonne` (and its deep and 10 % soft steps) via `body[data-v]`: **5 € Grey** (note-5-grey) for Alle Werte and Screener; **200 € Ochre** (note-200-ochre) for Unterbewertet and Wissen; **50 € Orange** (note-50-orange) for Vergleich, a contrast adaptation of the note's #d0702a so white text holds 4.5:1; **100 € Green** (note-100-green) for Sparplan, a contrast adaptation of #3d8a58; **500 € Violet** (note-500-violet) for Watchlist.

### Secondary
- **Rising Green** (up): positive changes, always with a "+" sign; also the heat scale's strongest plus step and the Termine dividend tag.
- **Falling Red** (down): negative changes, always with a typographic minus.

### Tertiary: the heat scale
- **Seven flat stops** (heat-minus-3 through heat-plus-3) form a diverging red, grey, green scale for the sector and country map. Tile fills are interpolated between stops on a 0.55 power curve, scaled to the selected period. The only gradient on the site is the small legend bar under the map that shows this scale.

### Comparison series
- Vergleich draws up to four series in ink, 20 € blue, 50 € orange and 500 € violet (in that order). Series colours never signal direction.

### Neutral
- **Cool Paper** (paper): page ground, header (at 95 % with blur), detail drawer.
- **Paper White** (paper-white): inputs, search trigger, toasts, and every piece of text set on a note field.
- **Paper Shade** (paper-shade): segment track, heat-map ground.
- **Ink** (ink): text, the 1.5px section rule, primary buttons, active segment, nav badge.
- **Ink Soft** (ink-soft) and **Ink Muted** (ink-muted): secondary prose; labels, inactive nav, captions, footnotes (5.4:1 on paper).
- **Hairline** (hairline), **Hairline Strong** (hairline-strong), **Ink Hairline** (hairline-ink, 9 % ink): dividers between rows, filter bands and table heads; header and drawer edges.

### Named Rules
**The One Note Rule.** Each view shows exactly one note colour, and only in the note field and the marks of selection. It never appears on badges, rank numbers, links or general emphasis.

**The Contrast Before Fidelity Rule.** A note colour that cannot carry white text at 4.5:1 is darkened (50 € and 100 €) or switches its field text to ink (200 € ochre). Legibility wins over the exact printed shade.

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

Centred container of 1320px with gutters of max(3.5vw, 16px). The header is sticky (brand, horizontally scrolling nav, search) with the index band below it. The first block of each view is the note field: it breaks out to full bleed, sits flush under the header and is followed by 22 to 28px of paper. On Heute the field is a three-column grid (text, key figures behind a white 25 % rule, rosette at 160 to 210px); the start grid below is map (1.55fr) beside movers (1fr), stacking under 1060px. Sections are separated by a 1.5px ink rule with 16px above their content; rows use 12px vertical padding, Erklärungen 26px.

Responsive: at 900px and below the field becomes one column, the rosette moves into a row with its caption to its right (110px, 92px under 520px), and the three key figures move under a white rule, top-aligned in three columns. Tables drop optional columns under 760 and 700px; Termine drop the type column under 520px.

## Elevation & Depth

Flat print. Nothing resting in the layout has a shadow; depth is conveyed by the ink rule, hairlines and the one coloured field. Shadows appear only on things that float over the page.

### Shadow Vocabulary
- **Drawer cast** (`box-shadow: -24px 0 60px -20px #16202c33`): the detail drawer over the dimmed page (#16202c66 scrim).
- **Popover cast** (`box-shadow: 0 24px 50px -18px #16202c33`): search results and suggestion lists.
- **Toast cast** (`box-shadow: 0 18px 40px -14px #16202c33`): alarm toasts.
- **Tile seam** (`box-shadow: inset 0 0 0 2px #ffffff`), selected tile adds `inset 0 0 0 4px #16202c`.

### Named Rules
**The Flat Print Rule.** Resting sections, lists, rows and filters get no shadow and no card fill.

**The Flat Fill Rule.** Charts fill under their line with the series colour at fill-opacity .07, never a gradient.

## Shapes

Mostly square print geometry: sections and lists have no radius, the heat map has square corners with 3px tiles. Controls are gently rounded at 6px (buttons, segments, "mehr"), checkboxes at 5px, input fields at 10px, the search overlay at 14px, and the search trigger, chips and close button are pills. The rosette is the one circular figure, framed by two thin rings.

## Components

### Buttons
- **Shape:** gently rounded (6px).
- **Primary:** ink fill with white text, 600 weight, at least 44px tall. Primary is ink in every view, never the note colour.
- **Secondary:** transparent with a hairline-strong border and ink text.
- **Hover / Focus:** focus ring is 2px in the view's note colour, offset 2px.

### Segment switches
- Paper-shade track with a hairline border and 2px padding; options ink-muted 400; active option ink fill, white, 600. Small variant 32px tall.

### Navigation
- Text links in ink-muted 14.5px; active link turns ink 500 with a 3px underline in the view's note colour. Watchlist count is a small ink badge. On narrow screens the nav scrolls horizontally and the search trigger collapses to its icon.

### Inputs / Fields
- **Style:** paper-white fill, hairline-strong border, 10px radius, 44px tall; selects carry an ink-muted chevron.
- **Focus:** border turns the note colour.
- **Checkbox:** 18px, 5px radius; checked fills the note colour with a white tick.

### Note field (signature)
The full-bleed head of every view (the Heute "Lage" and each view's first title row): note colour with `guilloche.svg` (white waves at 13 % opacity, stretched to fit), white headline and text, and a microtext line along the bottom edge in white at 55 % opacity (ink in the ochre field). The microtext is a CSS `::after` with empty alt text so screen readers skip it.

### Daily rosette (signature)
An SVG of two counter-rotating sets of seven hypotrochoid bands plus an inner six-band ring, white 0.55px strokes at 82 % opacity inside two thin rings. Lobes = round(4 + share up / 7), clamped 5 to 17; depth from the sector spread, clamped .18 to .62; rotation = average change × 40°. A short white caption under it (beside it on mobile) explains how it is drawn.

### Heat map
Treemap of sectors or countries on paper-shade, tiles filled by the heat scale, separated by a 2px white seam; selected tile gets an inner ink ring. Flat tiles place name and value side by side. Tile text follows the contrast test in `farbe()` (ink on light fills, white where ink falls under 3:1); white on the deepest stops passes 4.5:1.

### Hairline lists and tables
Movers, Termine, Erklärungen, detail facts and tables are open rows on paper divided by hairlines, with a faint ink wash (#16202c06) on hover. Table heads use the label style above a hairline-strong rule.

### Footnote
Every view ends with an ink-muted 13px footnote naming the source, the delay and "Keine Anlageberatung".

## Do's and Don'ts

### Do:
- **Do** give each view exactly one Euro-note colour through `body[data-v]` overriding `--sonne`, and use it only for the note field and selection marks.
- **Do** open every view with the full-bleed note field: guilloche waves, white type (ink on 200 € ochre), microtext line with empty alt text.
- **Do** draw the Heute rosette from the data: lobes from the share up, depth from the sector spread, rotation from the average.
- **Do** separate sections with a 1.5px ink top rule and rows with hairlines, directly on paper.
- **Do** set every number in Hanken Grotesk 600 with tabular figures, and give every change a sign (+ / −).
- **Do** keep primary buttons ink with white text and controls at 6px radius.
- **Do** end every view with the source, delay and "Keine Anlageberatung" footnote.

### Don't:
- **Don't** put sections, filters or list items on cards with fills, borders all round or shadows.
- **Don't** use gradients as decoration; chart areas are flat at fill-opacity .07, and the heat legend bar is the only gradient.
- **Don't** use a note colour for badges, links, rank numbers or as a direction signal.
- **Don't** bring back the night weather world: dark ground, sun yellow, weather icons, Newsreader, IBM Plex.
- **Don't** add a second typeface.
- **Don't** put a small upper-case label above a headline as a kicker; labels name data columns and groups only.
- **Don't** use a note colour at its printed shade where white text on it falls under 4.5:1; darken it or switch the field text to ink.
