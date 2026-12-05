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

## Overview

**Creative North Star: "The Night Weather Map"**

Märkte reads the market the way a late-evening forecast reads the sky. The ground is a near-black night blue; on it sit one large word for the day's condition (Heiter, Wechselhaft, Stürmisch) set in a light editorial serif, and a temperature map where every sector or country is a tile warmed toward orange or cooled toward ice blue by its average move. Thin isobar lines and closed rings marked H and T sit over the map like pressure systems. Everything else, the rankings, explanations, dates and calculators, recedes into hairline-ruled lists so the weather stays the first read.

The voice is a calm newspaper at night, not a trading terminal. Newsreader carries the moments a person should pause on (the weather word, page titles, story headlines, a company name and its price); IBM Plex Sans carries reading and operation; every number is IBM Plex Sans Condensed 600 with tabular figures so columns of percentages line up without effort. Colour is spent on meaning: warm and cold for direction, sun yellow for the weather and for whatever the visitor has chosen. Density is medium: generous at the top of each view, compact in tables and lists.

This system replaced a first Barlow and #0b2a5b chart-blue version that read as cheaper than its predecessor (05.12.2026). The night ground, serif headlines and hairline lists are the correction; do not drift back toward bright panel blue, condensed all-caps headings or pill-filled navigation.

**Key Characteristics:**
- Night-sky ground with a faint radial sky glow, flat hairline-bordered surfaces on top.
- One serif weather word per day as the hero; the temperature map as the signature.
- A seven-step temperature scale symmetric around a dark neutral zero, mapped with a power curve.
- All figures condensed, tabular, weight 600; plus and minus always carry a sign, never colour alone.
- Editorial lists separated by 1px hairlines instead of card grids.
- Sun yellow as a scarce signal: weather, selection, primary action.

## Colors

A night palette of blue-blacks and warm off-white ink, with a symmetric warm/cold temperature scale and a single sun-yellow signal.

### Primary
- **Sonne** (sonne): the weather icon strokes, the active-nav underline, the selected heat-tile ring, checked checkboxes, the focus outline, text selection, the sorted table column, the set watchlist star, the primary button, and the Sparplan "Wert des Depots" line (the visitor's own result). **Sonne Pale** (sonne-pale) is its lighter text form; **Sonne Soft** (sonne-soft) its 10% wash.

### Secondary
- **Warm Front** (up): text colour for every positive change, sparklines and price charts that ended higher, dividend dates in the agenda.
- **Cold Front** (down): text colour for every negative change and for charts that ended lower.

### Tertiary: the temperature scale
Seven stops, coldest to warmest: **Ice Blue** (temp-cold-3), **Cold Blue** (temp-cold-2), **Cool Slate** (temp-cold-1), **Calm Zero** (temp-zero), **Ember** (temp-warm-1), **Rust** (temp-warm-2), **Heat Orange** (temp-warm-3). The scale is symmetric: lightness rises away from zero in both directions, so a calm day reads dark and a strong day in either direction reads bright. Tile colour is computed per tile, never picked by hand:
1. The group's average move is normalised against a period factor (`v / (1.6 × factor)`, clamped to −1…+1).
2. A power curve with exponent 0.55 (`sign(t) · |t|^0.55`) lifts small moves off the dull centre.
3. The result is linearly interpolated in sRGB between the two neighbouring stops.
4. Text colour is chosen per tile by WCAG contrast: whichever of Ink and Night Ground has the higher contrast ratio against the interpolated colour wins. Isobar rings and the H/T letter on a tile follow the same choice.

The legend bar under the map shows all seven stops left to right between "kalt" and "warm".

### Comparison series
The Vergleich chart assigns series in fixed order: 1 Ink, 2 Ice Blue (temp-cold-3), 3 **Violet** (series-violet), 4 **Teal** (series-teal). The same colour marks the chip dot, the line, the end dot and the table swatch of that series. Series never use Warm Front or Cold Front, so a series line is never mistaken for a direction.

### Neutral
- **Night Ground** (night-ground): page and drawer background; dark text on light tiles and on the yellow button.
- **Night Surface** (night-surface): panels (temperature map frame, ranking boards, Sparplan form, Vergleich chart), select option lists.
- **Night Well** (night-well): the recessed field behind the heat tiles.
- **Night Raised** (night-raised): the active segment of a switch.
- **Rule** / **Rule Strong** (rule, rule-strong): chart gridlines; Rule Strong for field borders, table-head underlines and the top rule of a list.
- **Hairline** (hairline): the 6% white line that separates list rows, frames panels and divides the header.
- **Ink** / **Ink Muted** / **Ink Faint** (ink, ink-muted, ink-faint): primary text and figures; secondary prose and the weather sentence; captions, labels, inactive nav, axis text and footnotes.

### Named Rules
**The Scarce Sun Rule.** Sun yellow marks the weather, the visitor's current choice and the one primary action in view. If yellow appears on something that is neither weather, selected, nor the main button, it is wrong.

**The Sign-First Rule.** Direction is carried by the sign (+ / −, typographic minus) and only reinforced by Warm Front or Cold Front. Never show a change in colour without its sign.

**The Computed Temperature Rule.** Heat tiles take their fill from the interpolated scale and their text colour from the contrast test. No hand-picked tile colours, no fixed "white text on every tile".

## Typography

**Display Font:** Newsreader (with Georgia, Times New Roman), self-hosted, weights 300/400/500, optical sizing on.
**Body Font:** IBM Plex Sans (with Helvetica Neue, Arial), self-hosted.
**Label/Mono Font:** IBM Plex Sans Condensed 500/600 (with IBM Plex Sans, Arial Narrow), tabular numerals, for figures only.

**Character:** A literary serif for the things worth pausing on, a neutral humanist sans for everything you read or press, and a narrow engineered sans that makes every number line up. The serif is never bold and never upper case.

### Hierarchy
- **Weather word** (Newsreader 300, clamp(56px, 6.4vw, 96px), 0.9): the single word for the day's condition. One per page.
- **Headline** (Newsreader 400, clamp(42px, 5vw, 68px), 1.04): page titles ("Sparplan-Rechner", "Starke Bewegungen, verständlich erklärt") and the drawer's company name (clamp(38px, 5vw, 56px)).
- **Title** (Newsreader 400, clamp(26px, 2.4vw, 32px)): section heads; 28px on panel heads ("Temperaturkarte", "Aktien") and drawer sections, 30px for the opened map group.
- **Story title** (Newsreader 400, 26px, 1.1): each Erklärung headline; the first story in a list grows to clamp(30px, 3.2vw, 42px) with 17px Ink body. Wissen questions (24px) and screener card names (26px) use the same voice.
- **Drawer price** (Newsreader 400, clamp(38px, 6vw, 52px), lining tabular): the one large figure set in the serif, as the drawer's name-plate.
- **Lead** (Plex Sans 400, clamp(17px, 1.5vw, 20px), 1.45, max 36ch, Ink Muted): the weather sentence and comparable one-sentence explanations.
- **Body** (Plex Sans 400, 15.5px, 1.6): prose capped at 66ch in stories, 60–80ch in explanatory paragraphs.
- **Label** (Plex Sans 500, 10.5–11px, 0.1em tracking, upper case, Ink Faint): table column heads, the column heads under an opened map group, index names in the ticker, group labels inside a story's side column. Labels name data; they never sit above a headline.
- **Figures** (Plex Sans Condensed 600, tabular): Sparplan result clamp(44px, 6vw, 72px); weather figures clamp(30px, 3vw, 40px); tile values clamp(24px, 2.4vw, 34px) stepping down to 20/19/15/13px as tiles shrink; list changes 15px; prices, dates, ranks and fact values near body size.

### Named Rules
**The Condensed Figure Rule.** Every number on the site, from a 13px tile value to the 72px Sparplan result, is IBM Plex Sans Condensed 600 with tabular figures. The drawer price is the single exception and is still lining and tabular.

**The Quiet Serif Rule.** Newsreader runs at 300 or 400, sentence case, slightly negative tracking. Bold or upper-case serif headings belong to the replaced world.

## Layout

A single centred column (max 1320px, side gutter max(3.5vw, 16px)) under a sticky header. The header holds the serif brand with a line-drawn sun, an underline nav of nine destinations and a search trigger with a "/" hint, followed by a full-width index ticker that scrolls continuously (70s loop, paused on hover, static under reduced motion).

The start view opens with the weather row: icon, weather word with its sentence and timestamp, and three figures (share in plus, average, warmest group) set figure-above-caption. Below, a two-column grid (1.55fr / 1fr, 22px gap) puts the temperature map left and the Aktien and ETFs & Fonds ranking boards right; under 1060px it stacks.

The temperature map is a squarified treemap sized by number of holdings, height clamp(320px, min(40vw, 100svh − 510px), 600px), 440px on phones. Tiles add size classes as they shrink, dropping first the count, then the label; groups too small to read are repeated as coloured pill buttons under the map. Clicking a tile opens its holdings below the map in two columns (one under 600px); on wide screens the warmest group opens by default.

Editorial lists run full width. Erklärungen place text left and a 240–320px side column (3-month sparkline, headlines) right with a 48px gap; the side column drops below at a container width of 720px. Termine use a 110px date column, title and type (78px and two rows under 520px). Fact grids in the drawer run four columns, two under 620px.

The detail drawer slides in from the right at min(680px, 100%) over a dimmed page, so on phones it covers the screen.

Breakpoints in use: 1060px (start grid stacks), 900px (weather figures wrap below), 760px (header wraps, nav gets its own scrolling row, search shrinks to an icon, forms go two-column), 720px container (story side column drops), 620px, 600px, 520px (phone: map 440px, weather word clamp(40px, 12vw, 60px), tighter rows), 480px (sparklines hidden in ranks).

## Elevation & Depth

The system is flat. Depth comes from three tones of night (well, ground, surface) and 6% white hairlines, not from shadows. The page carries one atmospheric device: two faint radial glows at the top of the body (cool blue upper left, warm amber upper right), like city light on a night sky. Shadows exist only on things that float above the page.

### Shadow Vocabulary
- **Drawer cast** (`box-shadow: -24px 0 60px -20px #000c`): the detail drawer's left edge.
- **Popover cast** (`box-shadow: 0 24px 50px -18px #000d`): search results, suggestion lists, toasts.
- **Tile seam** (`box-shadow: inset 0 0 0 2px #0b1828`): separates heat tiles; the selected tile adds an inner sun ring (`inset 0 0 0 3.5px #f3c34f`).

### Named Rules
**The Flat Night Rule.** Panels and lists are flat. A shadow means the element floats over the page (drawer, popover, toast); nothing resting in the layout gets one.

## Shapes

Soft but not bubbly. Panels round at 18px, the map well at 12px, heat tiles at 6px so the seams read as a grid, inputs and selects at 10px, checkboxes at 5px. Interactive pills (buttons, segment switches, search trigger, close button, comparison chips) are fully round. The nav underline is a 2px bar with rounded ends. Lists and tables have no corners at all: rows are open, divided only by hairlines. Selects draw a thin chevron in Ink Faint; disclosures draw a rotating 7px chevron; icons are 1.6–1.8px line drawings.

## Components

### Buttons
Rounded and plain, one strong option per view.
- **Shape:** fully round pill (999px), min height 44px.
- **Primary:** sun yellow with Night Ground text, weight 600, optional 18px line icon ("Zur Watchlist").
- **Secondary:** 2% white wash with a Rule Strong border and Ink text, weight 500 ("Vergleichen", "Sparplan rechnen", "Mehr laden"). Hover moves the border toward yellow.
- **Focus:** 2px sun outline, 2px offset, everywhere.

### Segment switches
Two to eight options in a pill track (2% white, hairline border). Inactive options are Ink Faint weight 400; the active one sits on Night Raised with a 1px Rule Strong inset and Ink weight 500. Used for period (Heute / Woche / Monat / Seit 1. Januar), map mode (Branchen / Länder), Gewinner / Verlierer and chart ranges (1 M … Max). A smaller variant runs 32px high.

### Navigation
Underline navigation: 14.5px Plex Sans in Ink Faint, Ink on hover, the current page in Ink weight 500 with a 2px sun underline inset 10px from each side. No pill fills. Under 760px the nav becomes its own horizontally scrolling row below the brand. The header is 90% opaque Night Ground with backdrop blur and a hairline bottom.

### Inputs / Fields
- **Style:** 2% white fill, Rule Strong border, 10px radius, 44px min height, 16px text, sun caret.
- **Focus:** border turns sun yellow, no glow.
- **Selects:** native arrow removed; a drawn chevron sits 12px from the right; option lists on Night Surface.
- **Checkboxes:** 18px drawn box, 5px radius; checked fills sun yellow with a Night Ground tick.

### Weather headline (signature)
Line-drawn weather icon (sun, sun and cloud, cloud, rain, storm; sun strokes in yellow; slow ray rotation and cloud drift, stopped under reduced motion), the weather word, a one-sentence explanation in Lead, a timestamp line in Ink Faint, and three figures in figure-large with captions below. Figures take Warm Front or Cold Front by sign.

### Temperature map with isobars (signature)
A Night Surface panel with a serif title, both switches on the same row, a one-line reading aid, the treemap in a Night Well, and the seven-stop legend. Each tile shows the group name (Plex 500, 14px, a short name when narrow), its average in figure-tile and the holding count. Over the tiles an SVG draws two gentle wavy isobars across the map (Ink at 22% opacity, 1px) and three closed, slightly irregular rings (radii 15/30/50) around the warmest large group, labelled **H** in 19px Newsreader, and around the coldest, labelled **T**; ring and letter colour follow that tile's contrast choice at 42% opacity. Ring shapes are seeded by the date, so they stay stable within a day. Hover brightens a tile by 12%; the selected tile gets the sun ring.

### Hairline lists
The default for anything editorial or sequential.
- **Rankings:** rank, name with sub-line and value-rating tags, 64px sparkline, price and signed change; rows divided by hairlines.
- **Erklärungen:** newspaper list under a Rule Strong top rule; each story is an open row with 26px vertical padding and a hairline below, the first story larger; sources fold away behind a "N Quellen der Erklärung" disclosure.
- **Termine:** agenda rows with date (figure, 15px), title and type label; past dates dim to 62%.
- **Fakten / Performance:** label-over-value cells divided by hairlines (top for performance, bottom for facts), never boxed.
- **Tables:** upper-case labels over a Rule Strong underline, hairline rows, a 2% white row hover, the sorted column head in yellow.

### Sparplan lead figure
One sentence in Lead ("Wer ab Januar 2015 jeden Monat 100 € … hätte heute"), then the result in figure-lead, Ink. Below a hairline, secondary figures in one row (Eingezahlt, Gewinn, Rendite pro Jahr) at 20px, signed values in Warm or Cold Front. The chart draws the depot value as a 2.2px sun line over a faint sun-to-transparent area and the paid-in amount as a dashed Ink Faint line.

### Vergleich
Chips for up to four holdings, each with its series dot and a round remove button; a search field adds more. The chart sits in a Night Surface panel with 2.2px series lines and end dots ringed in Night Surface; the table below repeats each series swatch.

### Detail drawer
Right-hand sheet on Night Ground with a hairline left edge and the drawer cast. Company name in headline serif, type line in Ink Faint, price in drawer-price serif with the signed day change beside it, "Das macht …" in title serif, facts, performance strip, range switch, price chart (line in Warm or Cold Front by period result, faint area, three gridlines with right-hand labels), then primary and secondary buttons. Close is a 44px round button.

### Footnote
Every view ends with a 13px Ink Faint note naming the source (Yahoo Finance), the delay (up to 15 minutes) and "Keine Anlageberatung". Views that compute something (Sparplan, Vergleich, Unterbewertet) state their assumptions in the same note.

## Do's and Don'ts

### Do:
- **Do** set every number in IBM Plex Sans Condensed 600 with tabular figures, and give every change a sign (+ / −).
- **Do** colour heat tiles by the interpolated seven-stop scale with the 0.55 power curve, and choose tile text (and isobar ink) by contrast per tile.
- **Do** separate editorial and sequential content (Erklärungen, Termine, facts, performance, rankings, tables) with 1px hairlines (#ffffff0f) and open rows.
- **Do** keep sun yellow to the weather, the current selection (nav underline, selected tile, checked box, sorted column, set star, focus, the visitor's Sparplan line) and the primary button.
- **Do** use Newsreader at 300/400 in sentence case for the weather word, page titles, panel and story titles, and the drawer name and price.
- **Do** end every view with the source, delay and "Keine Anlageberatung" footnote.
- **Do** stop the ticker, weather icon motion and panel entrances under prefers-reduced-motion.

### Don't:
- **Don't** lay out editorial lists as card grids; Erklärungen are a newspaper column, Termine an agenda.
- **Don't** use gradients as decoration on panels, buttons, tiles or text. The only gradients are the faint sky glow behind the page, the temperature legend bar and area fills under a chart line.
- **Don't** use yellow for badges, tags, links, rank numbers or general emphasis.
- **Don't** return to the replaced world: #0b2a5b panel blue, Barlow or Barlow Condensed, upper-case bold headings, pill-filled nav.
- **Don't** put a small upper-case label above a headline as a kicker; labels name data columns and groups only.
- **Don't** use Warm Front or Cold Front as comparison series colours, or a series colour to signal direction.
- **Don't** add shadows to resting panels or list rows.
