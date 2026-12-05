---
name: Märkte
description: Die Börse als Wetterlage. Eine erklärende Marktseite auf nachtblauem Kartengrund.
colors:
  night-chart: "#0b2a5b"
  chart-panel: "#113669"
  chart-deep: "#09224a"
  chart-raised: "#184179"
  isobar: "#234a84"
  isobar-strong: "#3460a6"
  frost-ink: "#eef3fa"
  mist-ink: "#bccbe3"
  haze-ink: "#90a8cc"
  sun: "#ffd23f"
  sun-pale: "#ffe07a"
  sun-soft: "#ffd23f1f"
  on-sun-ink: "#0a1f45"
  warm-front: "#ffa04a"
  warm-front-soft: "#ffa04a24"
  cold-front: "#6cbcff"
  cold-front-soft: "#6cbcff24"
  temp-cold-3: "#2f74cf"
  temp-cold-2: "#5b9ae4"
  temp-cold-1: "#a9cdf3"
  temp-neutral: "#dfe6ef"
  temp-warm-1: "#fcd4a6"
  temp-warm-2: "#f9a35a"
  temp-warm-3: "#ee7420"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "clamp(40px, 4.6vw, 64px)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "clamp(34px, 4.6vw, 56px)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "0.01em"
  card-title:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "23px"
    fontWeight: 700
    lineHeight: 1.12
  lead:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "clamp(19px, 1.9vw, 25px)"
    fontWeight: 600
    lineHeight: 1.15
  figure:
    fontFamily: "Barlow Condensed, Barlow, Arial Narrow, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.05
    fontFeature: "tnum"
  body:
    fontFamily: "Barlow, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  body-small:
    fontFamily: "Barlow, Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Barlow, Helvetica Neue, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.05em"
rounded:
  row: "6px"
  field-sm: "8px"
  tile: "10px"
  box: "12px"
  panel: "14px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "22px"
  section: "48px"
  gutter: "max(3.5vw, 16px)"
  container: "1320px"
components:
  button-primary:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.on-sun-ink}"
    rounded: "{rounded.pill}"
    padding: "10px 18px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.chart-panel}"
    textColor: "{colors.frost-ink}"
    rounded: "{rounded.pill}"
    padding: "10px 18px"
    height: "44px"
  segment:
    backgroundColor: "{colors.chart-deep}"
    textColor: "{colors.mist-ink}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
    height: "40px"
  segment-active:
    backgroundColor: "{colors.frost-ink}"
    textColor: "{colors.on-sun-ink}"
    rounded: "{rounded.pill}"
  nav-link:
    textColor: "{colors.mist-ink}"
    rounded: "{rounded.pill}"
    padding: "8px 13px"
  nav-link-active:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.on-sun-ink}"
    rounded: "{rounded.pill}"
  input:
    backgroundColor: "{colors.chart-deep}"
    textColor: "{colors.frost-ink}"
    rounded: "{rounded.tile}"
    padding: "10px 12px"
    height: "44px"
  panel:
    backgroundColor: "{colors.chart-panel}"
    textColor: "{colors.frost-ink}"
    rounded: "{rounded.panel}"
    padding: "18px"
  pill-up:
    backgroundColor: "{colors.warm-front-soft}"
    textColor: "{colors.warm-front}"
    rounded: "{rounded.pill}"
    padding: "2px 9px"
  pill-down:
    backgroundColor: "{colors.cold-front-soft}"
    textColor: "{colors.cold-front}"
    rounded: "{rounded.pill}"
    padding: "2px 9px"
  chip:
    backgroundColor: "{colors.sun-soft}"
    textColor: "{colors.sun-pale}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
---

# Design System: Märkte

## Overview

**Creative North Star: "The Evening Weather Map"**

Märkte reads the market the way a television weather segment reads the sky. The whole surface is a night-blue map ground; price movement is shown as temperature, not as a ticker of green and red numbers. Rising groups glow warm (amber to burnt orange), falling groups cool to ice blue, and the one sun yellow marks the day's weather and whatever the visitor has selected. Type behaves like a broadcast graphic: condensed, bold, often uppercase, with every figure set in tabular numerals so columns of percentages line up like a forecast board.

Density is moderate. The first screen is a working tool (weather sentence, temperature map, ranking boards), deeper views are tables, cards and calculators on the same flat panels. Depth comes from stepping between four shades of night blue and from fine isobar-blue hairlines, never from decorative gradients or heavy shadows. Motion is small and meteorological: a slowly turning sun, a drifting cloud, falling rain, a ticker band, and panels that slide in; all of it stops under reduced motion.

**Key Characteristics:**
- Night-blue map ground with four tonal steps and isobar-blue hairlines.
- Warm means up, cold means down; a seven-step temperature scale carries the heatmap.
- Sun yellow is the single accent for weather, selection and the primary action.
- Barlow Condensed for headings and figures, Barlow for reading; numbers always tabular.
- Pill-shaped controls, flat colour fields, soft-cornered panels.

## Colors

A night-sky map with a warm/cold weather scale and a single sun.

### Primary
- **Sun** (`sun`): the day's weather symbol, the active navigation pill, the selected heatmap tile outline, focus rings, primary buttons and the highlighted result in the savings calculator. It is the only saturated accent that is not a temperature.
- **Pale Sun** (`sun-pale`): sun-toned text on dark ground (secondary actions, links styled as buttons, signal chips, filter summaries), where full sun would read too loud.
- **Sun Haze** (`sun-soft`): translucent sun wash behind signal chips, earnings-date tags and the analyst target band.
- **Ink on Sun** (`on-sun-ink`): the dark text colour on every sun or light temperature surface (active pills, primary buttons, warm heat tiles, selection).

### Secondary
- **Warm Front** (`warm-front`) and its wash (`warm-front-soft`): rising values in pills, tables, sparklines, charts and "Kaufen" segments of the analyst bar.
- **Cold Front** (`cold-front`) and its wash (`cold-front-soft`): falling values in the same places, plus rain in the weather symbol.

### Tertiary
- **Temperature Scale** (`temp-cold-3` through `temp-warm-3`): the seven stops of the heatmap, interpolated continuously by the group's average move and scaled to the chosen period. The neutral stop (`temp-neutral`) doubles as "Halten" in the analyst bar. Tiles beyond roughly 72% of the scale switch to white text.

### Neutral
- **Night Chart** (`night-chart`): page ground, sticky header (at 94% opacity with blur), detail drawer.
- **Chart Panel** (`chart-panel`): every card, board, map container, fact box and form panel.
- **Chart Deep** (`chart-deep`): recessed wells: inputs, segmented-control tracks, the heatmap bed, empty states, date tiles.
- **Chart Raised** (`chart-raised`): the one surface above a panel, used for toasts.
- **Isobar** (`isobar`) and **Isobar Strong** (`isobar-strong`): hairline borders, table rules, input strokes, link underlines; the strong step for interactive outlines.
- **Frost Ink** (`frost-ink`): primary text and the active segment fill.
- **Mist Ink** (`mist-ink`): body copy inside cards, inactive navigation and segment labels.
- **Haze Ink** (`haze-ink`): metadata, table headers, units, timestamps and the source/disclaimer footer.

### Named Rules
**The Weather Not Traffic-Light Rule.** Gains are warm orange and losses are ice blue. Green and red never encode direction, and every change also carries its sign (+/−), so colour is never the only signal.

**The One Sun Rule.** Sun yellow marks the weather, the current selection, focus and the single primary action in a view. It is never a decorative fill, a heading colour or a temperature.

## Typography

**Display Font:** Barlow Condensed (with Barlow, Arial Narrow)
**Body Font:** Barlow (with Helvetica Neue, Arial)

**Character:** A broadcast-graphics pairing: the condensed cut gives headings and large numbers the compact authority of an on-screen weather board, while regular Barlow keeps explanatory sentences friendly and readable for laypeople.

### Hierarchy
- **Display** (700, clamp(40px, 4.6vw, 64px), 0.92, uppercase): the weather headline on the start view only ("Heiter", "Wechselhaft").
- **Headline** (700, clamp(34px, 4.6vw, 56px), 1.04, uppercase): the title of each view (Alle Werte, Screener, Sparplan). The instrument name in the detail drawer uses the same face without uppercase.
- **Title** (700, 26px, uppercase): section headings such as "Temperaturkarte" and "Warum bewegt sich das?"; boards use 22px.
- **Card Title** (700, 22–23px, 1.12, sentence case): explanation cards, screener cards, knowledge questions.
- **Lead** (Barlow Condensed 600, clamp(19px, 1.9vw, 25px), max 36ch): the one weather sentence under the display headline.
- **Figure** (Barlow Condensed 700, 24–44px, tabular): key numbers: weather ratios, detail price, savings results, heat tile percentages.
- **Body** (400, 16px, 1.55, max ~72ch): explanations and running text; 14px for notes and secondary lines.
- **Label** (600, 12–13px, uppercase, 0.05–0.06em): table headers, list column headings, small section labels inside cards and the detail drawer.

### Named Rules
**The Forecast Board Rule.** Every number that can sit next to another number uses tabular figures and does not wrap. Percentages, prices and counts must line up in columns.

**The Condensed Is For Headings And Figures Rule.** Barlow Condensed sets headings, figures and the weather sentence; it never sets running explanatory text.

## Layout

A single centred column with a 1320px maximum and fluid side gutters of max(3.5vw, 16px). The start view is a two-column grid at roughly 1.55 : 1 (temperature map left, ranking boards right) that collapses to one column below 1060px. Content views stack: title row (heading left, count or link right, wrapping), control row, then a table, a card grid or a form panel.

Card grids use auto-fill columns with a 340px minimum (explanations), 170px (fact boxes) or 145–190px (filter fields). Gaps step through 6, 10, 12, 16, 18 and 22px; sections are separated by 40–48px. The header is sticky with the index ticker beneath it; below 760px the navigation drops to its own horizontally scrolling row and the search button collapses to an icon. Tables hide optional columns below 700px and the ranking sparkline disappears below 480px. Touch targets are at least 40px, primary controls 44px.

The heatmap is a squarified treemap whose tile area follows the number of stocks in the group. Its height is clamp(320px, min(40vw, 100svh − 410px), 600px), fixed at 440px on phones; groups too small to label are repeated as coloured pills beneath the map.

## Elevation & Depth

The system is flat and tonal. Resting surfaces never carry a shadow; depth is the step from Night Chart to Chart Panel (raised) or Chart Deep (recessed), outlined by an Isobar hairline. Shadows appear only on layers that float above the page and need separation from it.

### Shadow Vocabulary
- **Drawer edge** (`box-shadow: -24px 0 60px -20px #000c`): the detail drawer that slides in from the right.
- **Floating list** (`box-shadow: 0 24px 50px -18px #000d`): search results and suggestion dropdowns.
- **Toast** (`box-shadow: 0 18px 40px -14px #000d`): alarm and confirmation toasts.
- **Scrim** (`background: #030b1cb3`): the dimmed page behind the drawer and the search.

### Named Rules
**The Flat Map Rule.** Panels, cards, tiles and buttons sit flat on the map. A shadow means "this layer floats above the page" and nothing else.

## Shapes

Two shape families. Every control is a full pill (999px): navigation links, segmented controls, buttons, value pills, chips, filter tags, the search trigger. Containers use soft corners: panels and cards 14px, smaller boxes 12px, inputs and fact boxes 10px, compact filter fields 8px, hover rows 6–8px. The heatmap is the deliberate exception: square tiles packed edge to edge inside a 10px-rounded bed, separated only by a 1.5px inset line in Chart Deep, like regions on a map.

Isobars are the signature line: three fine white curves laid over the heatmap in soft-light blend, seeded by the date so they stay put for the day. Small icons are 18px stroked line drawings (1.8px stroke, round caps and joins) in currentColor.

## Components

### Buttons
- **Shape:** full pill (999px), minimum height 44px.
- **Primary:** Sun fill with Ink on Sun, 700 weight, 10px 18px padding ("Zur Watchlist", "Speichern").
- **Outline:** Chart Panel fill, Frost Ink text, Isobar Strong border; the border turns Sun on hover. "Mehr laden" and the drawer close button follow this pattern.
- **Quiet:** transparent with Pale Sun text and an Isobar Strong border, for secondary actions beside a primary one.
- **Focus:** a 2px Sun outline with 2px offset, everywhere.

### Segmented Control
- **Style:** Chart Deep track with an Isobar border and 3px inner padding; segments are pills in Mist Ink.
- **Active:** Frost Ink fill with Ink on Sun text, 600 weight. Used for period (Heute, Woche, Monat, Seit 1. Januar), map type (Branchen, Länder) and winner/loser switches. The compact size is 34px high at 14px.

### Navigation
- **Style:** a row of pill links in Mist Ink, 15px, 500 weight; hover adds a faint white wash and Frost Ink.
- **Active:** Sun fill with Ink on Sun. The watchlist count rides inside the link as a small sun badge.
- **Mobile:** below 760px the links scroll horizontally on their own row under the brand and search icon.

### Value Pills
- **Style:** tabular, 700 weight, 15px, 2px 9px padding. Rising: Warm Front text on its wash. Falling: Cold Front text on its wash. Unchanged: Haze Ink, no fill. Always signed.

### Chips
- **Style:** small 12.5px 600 pills in Pale Sun on Sun Haze for screener signals; earnings and dividend tags reuse the same pill with warm or neutral washes.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** Chart Panel with a 1px Isobar border.
- **Shadow Strategy:** none (see The Flat Map Rule).
- **Internal Padding:** 16–22px. Clickable screener cards lift 2px and take a Sun border on hover.

### Inputs / Fields
- **Style:** Chart Deep fill, 1px Isobar Strong stroke, 10px radius, 44px minimum height, 16px text, sun caret.
- **Focus:** the border turns Sun; no glow.
- **Labels:** stacked above the field in 13px Haze Ink.

### Temperature Map (signature)
Square heat tiles coloured continuously on the temperature scale, sized by stock count, each showing group name, signed average and count. Light tiles use Ink on Sun text, the extremes switch to white. Selection draws a 3px Sun inset ring; the selected group opens a two-column list of its strongest and weakest values beneath the map. A 7-stop scale bar labelled "kalt" and "warm" sits underneath.

### Weather Line (signature)
An animated weather symbol (sun, sun with cloud, rain, thunderstorm) beside the display headline and one lead sentence, with three condensed key figures on the right (share of stocks up and similar). The symbol is drawn in Sun, cloud greys and Cold Front rain.

### Detail Drawer
A full-height panel from the right (max 680px) on Night Chart with an Isobar Strong left edge and the drawer shadow; price in a large condensed figure, a five-period performance strip of small boxes, a line chart in Warm or Cold Front, fact boxes and source lists.

## Do's and Don'ts

### Do:
- **Do** encode up as warm (Warm Front, temp-warm steps) and down as cold (Cold Front, temp-cold steps), and always print the sign.
- **Do** keep Sun for weather, selection, focus and the one primary action per view.
- **Do** set every comparable figure in tabular numerals with no wrapping.
- **Do** build surfaces by stepping Night Chart, Chart Panel and Chart Deep with an Isobar hairline instead of adding shadows.
- **Do** make every control a pill of at least 40px height (44px for primary actions and inputs).
- **Do** stop the ticker, weather animation and panel slides under prefers-reduced-motion.

### Don't:
- **Don't** use green and red to show gains and losses.
- **Don't** use gradients as decoration; the only gradients are data encodings (the temperature scale bar, the fade under a price line) and the ticker's edge mask.
- **Don't** put shadows on resting panels, cards or buttons.
- **Don't** set running text in Barlow Condensed or in uppercase.
- **Don't** introduce a second saturated accent beside Sun and the two temperature fronts; series colours in the comparison chart are the only exception.
