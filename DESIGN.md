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

<!-- impeccable:design-map -->
Name: Märkte
Colors: note-20-blue #2f6fa8, note-20-blue-deep #24578a, note-5-grey #5f6e76, note-200-ochre #b4862b, note-50-orange #b85d1c, note-100-green #2f7a4c, note-500-violet #6a4f8f, up #2e7d4f, down #c2412f, heat-minus-3 #b23a2c (+15 more in the frontmatter)
Fonts: Hanken Grotesk (display, headline, title, story-title, brand, lead, body, label, microtext, figure-lead, figure-large, figure-tile, drawer-price, figure)
Spacing: row 12px, rule-gap 16px, gap 22px, story-row 26px, field-block clamp(22px, 2.4vw, 32px), gutter max(3.5vw, 16px), container 1320px
Radius: tile 3px, check 5px, control 6px, field 10px, overlay 14px, pill 999px
North Star: "The Printed Note"
Rules:
- The One Note Rule. Each view shows exactly one note colour, and only in the note field and the marks of selection.
- The Contrast Before Fidelity Rule. A note colour that cannot carry white text at 4.5:1 is darkened (50 € and 100 €) or switches its field text to ink (200 € ochre).
- The Sign-First Rule. Direction is carried by the sign (+ / −) first; green and red only reinforce it.
- The One Face Rule. Hanken Grotesk is the only typeface; no serif, no condensed face, no system display face.
- The Tabular Figure Rule. Every number (changes, prices, key figures, ranks, dates in Termine) uses tabular figures so columns align.
- The Flat Print Rule. Resting sections, lists, rows and filters get no shadow and no card fill.
- (+1 more)
Elevation:
- Drawer cast: -24px 0 60px -20px #16202c33
- Popover cast: 0 24px 50px -18px #16202c33
- Toast cast: 0 18px 40px -14px #16202c33
- Tile seam: inset 0 0 0 2px #ffffff
Don't:
- Don't put sections, filters or list items on cards with fills, borders all round or shadows.
- Don't use gradients as decoration; chart areas are flat at fill-opacity .07, and the heat legend bar is the only gradient.
- Don't use a note colour for badges, links, rank numbers or as a direction signal.
- Don't bring back the night weather world: dark ground, sun yellow, weather icons, Newsreader, IBM Plex.
- Don't add a second typeface.
- Don't put a small upper-case label above a headline as a kicker; labels name data columns and groups only.
- Don't use a note colour at its printed shade where white text on it falls under 4.5:1; darken it or switch the field text to ink.
Full: .impeccable/design-full.md (read a section when you need its detail)
