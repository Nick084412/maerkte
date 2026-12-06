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

<!-- impeccable:design-map -->
Name: Märkte
Colors: note-10-carmine #a3364b (Depots; light reading #ee95a5, paper reading #86293b), note-20-blue #2f6fa8, note-5-grey #5f6e76, note-200-ochre #b4862b, note-50-orange #b85d1c, note-100-green #2f7a4c, note-500-violet #6a4f8f, ground #10151d, ground-raised #161c26, ink #efe9dc, ink-muted #9d998f (+22 more in the frontmatter: light readings, up/down, heat scale, hairlines, field text)
Fonts: Hanken Grotesk (display, headline, title, story-title, brand, lead, body, label, microtext, figure-lead, figure-large, figure-tile, drawer-price, figure)
Spacing: row 12px, rule-gap 16px, gap 22px, story-row 26px, field-block clamp(22px, 2.4vw, 32px), gutter max(3.5vw, 16px), container 1320px
Radius: tile 3px, check 5px, control 6px, field 10px, overlay 14px, pill 999px
North Star: "The Printed Note" (Nachtdruck: night ground, cream ink, fixed guilloche texture at opacity .32)
Themes: Nachtdruck is the default. A header toggle (#thema, stored as maerkte:thema, set before first paint by an inline script) switches to html[data-thema=hell], the light paper reading: ground #f6f7f4, raised #fff, ink #16202c / #46515c / #5d6770, hairlines #dde1dc / #c4cac3, up #2e7d4f, down #c2412f, light heat scale #b23a2c→#2e7d4f, light readings darkened (#24578a etc.), with no page texture. The note fields are identical in both. Theme-dependent colours go through variables (--wash for tints, --v0..--v3 for comparison lines, --auf-ink for text on ink); never hard-code one theme's value.
Rules:
- The One Note Rule. Each view shows exactly one note colour, and only in the note field and the marks of selection.
- The Light Reading Rule. On the night ground a note colour is never text or a thin line at its printed shade; it uses its light reading (--sonne2).
- The Contrast Before Fidelity Rule. A note colour that cannot carry white text at 4.5:1 is darkened (50 € and 100 €) or switches its field text to dark ink #16202c (200 € ochre).
- The Sign-First Rule. Direction is carried by the sign (+ / −) first; green and red only reinforce it.
- The One Face Rule. Hanken Grotesk is the only typeface; no serif, no condensed face, no system display face.
- The Tabular Figure Rule. Every number (changes, prices, key figures, ranks, dates in Termine) uses tabular figures so columns align.
- (+2 more: Flat Print, Flat Fill)
Elevation:
- Flat print; resting layers have no shadow, floating layers sit on ground-raised with a hairline
- Drawer cast: -24px 0 60px -20px #16202c33 (scrim #16202c66)
- Popover cast: 0 24px 50px -18px #16202c33
- Toast cast: 0 18px 40px -14px #16202c33
- Tile seam: inset 0 0 0 2px #10151d; selected adds inset 0 0 0 4px #efe9dc
Don't:
- Don't put sections, filters or list items on cards with fills, borders all round or shadows.
- Don't use gradients as decoration; chart areas are flat at fill-opacity .07, and the heat legend bar is the only gradient.
- Don't use a note colour for badges, rank numbers or as a direction signal.
- Don't bring back the old weather world: sun yellow, weather icons, Newsreader, IBM Plex.
- Don't add a second typeface.
- Don't put a small upper-case label above a headline as a kicker; labels name data columns and groups only.
- Don't use a note colour at its printed shade where white text on it falls under 4.5:1; darken it or switch the field text to dark ink.
Full: .impeccable/design-full.md (read a section when you need its detail)
