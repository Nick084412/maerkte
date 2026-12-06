---
name: Märkte
description: Die Börse als Wetterlage. An explanatory market site on a night-sky ground, read like a weather map.
colors:
  night-ground: "#07111f"
  night-surface: "#0b1828"
  night-well: "#050c17"
  night-raised: "#122238"
  rule: "#16253a"
  rule-strong: "#24374f"
  hairline: "#ffffff0f"
  ink: "#f2efe8"
  ink-muted: "#b9c2ce"
  ink-faint: "#8593a6"
  sonne: "#f3c34f"
  sonne-pale: "#f7d47f"
  sonne-soft: "#f3c34f1a"
  up: "#efa463"
  down: "#82b6e6"
  temp-cold-3: "#7fb3e6"
  temp-cold-2: "#3d78b8"
  temp-cold-1: "#27507e"
  temp-zero: "#1f2d42"
  temp-warm-1: "#94561c"
  temp-warm-2: "#c26a24"
  temp-warm-3: "#ee9440"
  series-violet: "#c9a7ff"
  series-teal: "#5fc4a8"
typography:
  weather-word:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(56px, 6.4vw, 96px)"
    fontWeight: 300
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(42px, 5vw, 68px)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(26px, 2.4vw, 32px)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.008em"
  story-title:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "26px"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.012em"
  drawer-price:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "clamp(38px, 6vw, 52px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.015em"
    fontFeature: "lnum, tnum"
  brand:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "29px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(17px, 1.5vw, 20px)"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "IBM Plex Sans, Helvetica Neue, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    letterSpacing: "0.1em"
  figure-lead:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, Arial Narrow, sans-serif"
    fontSize: "clamp(44px, 6vw, 72px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  figure-large:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, Arial Narrow, sans-serif"
    fontSize: "clamp(30px, 3vw, 40px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  figure-tile:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, Arial Narrow, sans-serif"
    fontSize: "clamp(24px, 2.4vw, 34px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  figure:
    fontFamily: "IBM Plex Sans Condensed, IBM Plex Sans, Arial Narrow, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    fontFeature: "tnum"
rounded:
  tile: "6px"
  check: "5px"
  field: "10px"
  map: "12px"
  surface: "18px"
  pill: "999px"
spacing:
  hair-row: "12px"
  gap: "22px"
  story-row: "26px"
  section: "48px"
  gutter: "max(3.5vw, 16px)"
  container: "1320px"
components:
  button-primary:
    backgroundColor: "{colors.sonne}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.pill}"
    padding: "10px 18px"
    height: "44px"
  button-secondary:
    backgroundColor: "#ffffff06"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "10px 18px"
    height: "44px"
  seg-option:
    backgroundColor: "transparent"
    textColor: "{colors.ink-faint}"
    rounded: "{rounded.pill}"
    padding: "6px 15px"
    height: "36px"
  seg-option-active:
    backgroundColor: "{colors.night-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  nav-link:
    textColor: "{colors.ink-faint}"
    padding: "10px 10px"
  nav-link-active:
    textColor: "{colors.ink}"
  input-field:
    backgroundColor: "#ffffff06"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "10px 12px"
    height: "44px"
  surface-panel:
    backgroundColor: "{colors.night-surface}"
    rounded: "{rounded.surface}"
    padding: "22px 22px 18px"
  heat-tile:
    textColor: "{colors.night-ground}"
    typography: "{typography.figure-tile}"
    rounded: "{rounded.tile}"
    padding: "12px 14px"
  heat-tile-light-text:
    textColor: "{colors.ink}"
  search-trigger:
    backgroundColor: "#ffffff08"
    textColor: "{colors.ink-faint}"
    rounded: "{rounded.pill}"
    height: "40px"
---

# Design System: Märkte

<!-- impeccable:design-map -->
Name: Märkte
Colors: primary: sonne #f3c34f; secondary: up #efa463; tertiary: temp-cold-3 #7fb3e6; neutral: night-ground #07111f; primary: sonne-pale #f7d47f; primary: sonne-soft #f3c34f1a; secondary: down #82b6e6 (+17 more in the sidecar)
Fonts: Newsreader (weather-word, headline, title, story-title, drawer-price, brand); IBM Plex Sans (lead, body, label); IBM Plex Sans Condensed (figure-lead, figure-large, figure-tile, figure)
Spacing: hair-row 12px, gap 22px, story-row 26px, section 48px, gutter max(3.5vw, 16px), container 1320px
Radius: tile 6px, check 5px, field 10px, map 12px, surface 18px, pill 999px
North Star: "The Night Weather Map"
Rules:
- The Scarce Sun Rule. Sun yellow marks the weather, the visitor's current choice and the one primary action in view.
- The Sign-First Rule. Direction is carried by the sign (+ / −, typographic minus) and only reinforced by Warm Front or Cold Front.
- The Computed Temperature Rule. Heat tiles take their fill from the interpolated scale and their text colour from the contrast test.
- The Condensed Figure Rule. Every number on the site, from a 13px tile value to the 72px Sparplan result, is IBM Plex Sans Condensed 600 with tabular figures.
- The Quiet Serif Rule. Newsreader runs at 300 or 400, sentence case, slightly negative tracking.
- The Flat Night Rule. Panels and lists are flat.
Elevation:
- Drawer cast: -24px 0 60px -20px #000c
- Popover cast: 0 24px 50px -18px #000d
- Tile seam: inset 0 0 0 2px #0b1828
Don't:
- Don't lay out editorial lists as card grids; Erklärungen are a newspaper column, Termine an agenda.
- Don't use gradients as decoration on panels, buttons, tiles or text.
- Don't use yellow for badges, tags, links, rank numbers or general emphasis.
- Don't return to the replaced world: #0b2a5b panel blue, Barlow or Barlow Condensed, upper-case bold headings, pill-filled nav.
- Don't put a small upper-case label above a headline as a kicker; labels name data columns and groups only.
- Don't use Warm Front or Cold Front as comparison series colours, or a series colour to signal direction.
- Don't add shadows to resting panels or list rows.
Do:
- Do set every number in IBM Plex Sans Condensed 600 with tabular figures, and give every change a sign (+ / −).
- (+6 more)
Full: .impeccable/design-full.md (read a section when you need its detail)
