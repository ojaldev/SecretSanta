---
name: Secret Santa
description: The draw is a parcel. A lacquer bar over a kraft sheet, and one tear that stays sealed for the organizer.
colors:
  lacquer: "#9d1c28"
  pine: "#1e4636"
  pine-deep: "#163528"
  pine-hover: "#265743"
  kraft: "#e0c39a"
  kraft-light: "#f3e2c4"
  ink: "#241c16"
  cream: "#f6e7c1"
  cream-hover: "#fff6de"
  error: "#6e1020"
  placeholder: "#5c4030"
  disabled-fill: "#cdb48a"
  disabled-ink: "#4a3224"
typography:
  display:
    fontFamily: "Alfa Slab One, serif"
    fontSize: "clamp(2.4rem, 7vw, 4rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0"
  headline:
    fontFamily: "Alfa Slab One, serif"
    fontSize: "clamp(2.25rem, 5vw, 3.75rem)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "0"
  title:
    fontFamily: "Alfa Slab One, serif"
    fontSize: "clamp(1.5rem, 3vw, 2.625rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0"
  body:
    fontFamily: "Source Sans 3, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tabular-nums"
  label:
    fontFamily: "Source Sans 3, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.45
spacing:
  "2xs": "8px"
  xs: "12px"
  sm: "16px"
  md: "24px"
  lg: "28px"
  xl: "40px"
  "2xl": "48px"
rounded:
  none: "0"
components:
  button-primary:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.cream}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.pine-hover}"
    textColor: "{colors.cream}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-disabled:
    backgroundColor: "{colors.disabled-fill}"
    textColor: "{colors.disabled-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-ghost-hover:
    backgroundColor: "{colors.kraft-light}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0"
  button-text-hover:
    backgroundColor: "transparent"
    textColor: "{colors.lacquer}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0"
  button-open:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.pine-deep}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px"
    width: "100%"
  button-open-hover:
    backgroundColor: "{colors.cream-hover}"
    textColor: "{colors.pine-deep}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px"
    width: "100%"
  field:
    backgroundColor: "{colors.kraft-light}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 12px"
  bar:
    backgroundColor: "{colors.lacquer}"
    textColor: "{colors.cream}"
    height: "96px"
    padding: "16px 40px"
  row:
    textColor: "{colors.ink}"
    height: "62px"
  seal:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.cream}"
    padding: "36px"
  parcel:
    backgroundColor: "{colors.pine}"
    textColor: "{colors.cream}"
    rounded: "{rounded.none}"
    width: "min(520px, 100%)"
    height: "min(640px, calc(100svh - 220px))"
---

# Design System: Secret Santa

## Overview

**Creative North Star: "The Parcel"**

The draw is a parcel. A lacquer bar runs the full width over a kraft sheet, and pine is both the action and the sealed face. The organizer gets a printed list and a tear that stays shut. The person who holds the link tears the kraft and reads one name, in slab type, on the pine underneath. The world refuses a white centered form with a gift icon.

The sheet is dense and flat. People are rows ruled in ink, with actions at the trailing edge, and exclusions sit on one line under the list. Corners are square. The only irregular silhouette is the torn lip, cut with an SVG mask, never a clip-path. Depth is the stack of lacquer, kraft, and pine. The parcel is the only object with a shadow, and that shadow is a soft ink shade, not a hard offset.

Motion belongs to the tear. The paper can be dragged down or sent with the button; once it settles, the name is still there. If motion is reduced, the drag and the replay go away and the name remains readable. Alfa Slab One carries the gathering name and the revealed name. Source Sans 3 carries every control.

**Key Characteristics:**

- Lacquer bar, kraft sheet, pine seal
- Square corners and 2px ink rules
- Printed rows, not cards
- One torn edge, cut with an SVG mask
- Slab for names, sans for controls
- The match stays readable when motion is off

## Colors

Wrapping, not a theme kit. Lacquer is the outside, pine is the sealed face, kraft is the sheet, ink is what you read. The build keeps the four locked inks and adds the lighter sheet, the cream type, the deeper pine, and the literal hover and disabled colors.

### Primary

- **Lacquer** (#9d1c28): The full-width bar, the browser theme color, the focus ring on kraft, and the hover of an underlined text action. It is the outside of the wrapping. It does not fill buttons or the sheet.

### Secondary

- **Pine** (#1e4636): The action fill, the sealed panel, the parcel body, text selection, and the scrollbar thumb. The face under the paper.
- **Pine deep** (#163528): Type on the cream button that opens the draw, so the label stays darker than pine.
- **Pine hover** (#265743): Hover fill of a pine button. A stylesheet literal, not a custom property. The border stays pine.

### Neutral

- **Kraft** (#e0c39a): The page sheet, the torn paper, the sealed note, and the supporting line under a revealed name.
- **Kraft light** (#f3e2c4): Field and select fill, and the ghost-button hover. A step lighter than the sheet so a control reads as set into the paper.
- **Ink** (#241c16): Reading text, 2px rules, field borders, and the warning band's ground. Also the shadow tint.
- **Cream** (#f6e7c1): Type on lacquer and on the revealed name, the skip-link chip, and the fill of the open-draw button. Selection text.
- **Cream hover** (#fff6de): Hover fill of that cream button. A stylesheet literal.
- **Placeholder** (#5c4030): Field placeholder at full opacity. Dark enough to read on kraft light.
- **Disabled fill** (#cdb48a): Disabled buttons, fields, and selects. A stylesheet literal. The pine border on a button does not change.
- **Disabled ink** (#4a3224): Type on that disabled fill. A stylesheet literal.
- **Error ink** (#6e1020): Failed actions only. Weight 600. Not a brand fill.

### Named Rules

**The Lacquer Bar Rule.** Lacquer is the bar and the focus ring on kraft. It is not a button fill and not the sheet.

**The Pine Action Rule.** Pine is the action and the sealed face. Kraft is what you write on and tear. They do not swap.

**The Two-Ink Rule.** Ink reads on kraft. Cream reads on lacquer and on the revealed name. The line under that name is kraft on pine. Error ink is only for a failed action.

## Typography

**Display Font:** Alfa Slab One (with serif)
**Body Font:** Source Sans 3 (with sans-serif)

Both faces are self-hosted, Latin, `font-display: swap`. Alfa is weight 400 only. Source Sans 3 is 400 and 600. There is no third family and no monospace role. Body sets tabular numbers so a count does not wobble.

**Character:** A heavy slab for the names that matter, and a plain sans for everything you operate. The slab is never tracked. The wordmark is the only uppercase.

### Hierarchy

- **Display** (400, clamp(2.4rem, 7vw, 4rem), line-height 1): The name printed on the kraft. Below 900px it steps to clamp(2rem, 10vw, 3.25rem). Balance the wrap.
- **Headline** (400, clamp(2.25rem, 5vw, 3.75rem), line-height 0.95): The revealed match, on pine. Page questions (the home and confirm headings) use the same face at clamp(2.5rem, 6vw, 3.5rem) and line-height 1.02. The seal heading is the same face at 2.25rem and line-height 1.05.
- **Title** (400, clamp(1.5rem, 3vw, 2.625rem), line-height 1.05): The gathering name in the bar, beside the wordmark.
- **Body** (400, 1.125rem, line-height 1.45): Reading text on the sheet. Instructions on the seal and on the paper run 1.5rem, capped near 28ch and 22ch. The sealed note is 1.625rem. A list name is 1.75rem, and 1.25rem below 900px. A lede stays within 65ch; a pair line within 68ch. The line under a match is 1.25rem in kraft.
- **Label** (600, 1.375rem): Buttons, field labels, and status. The wordmark is this size and weight, uppercase, tracked 0.18em (0.875rem and 0.1em below 900px). The drawn-state word is body size, weight 600, tracked 0.04em. An underlined text action stays at body size with the underline 0.18em off the baseline.

### Named Rules

**The Slab for Names Rule.** Alfa Slab One carries the gathering name, the name on the kraft, the revealed name, and the short page questions. Source Sans 3 carries every control, row, label, and instruction.

**The Still Slab Rule.** Alfa Slab One is weight 400 and letter-spacing 0. Uppercase and the wide track belong to the wordmark, not to names.

## Layout

The page is a lacquer bar over a kraft body. The bar is at least 96px, padded 16px 40px, with a 24px gap: wordmark, then the gathering name, then the person pushed to the end. The organizer's desk is two columns, list fluid and seal fixed at 420px, at least the viewport minus the bar. The list is padded 28px 40px 48px. A home column is min(40rem, calc(100% - 40px)), centered, padded 48px 0 72px. The tear stage is a centered grid, 18px gap, padded 28px 20px 48px, min-height the small viewport minus the bar. The parcel is min(520px, 100%) wide and min(640px, calc(100svh - 220px)) tall, never under 420px until the narrow break.

The repeated rhythm is 8px under a label, 12px between controls, 16px inside a row, 24px in the bar, 28px before a block, 40px of page inset, and 48px to close a section. Rows are at least 62px. A warning band is padded 14px 40px.

Below 900px the bar wraps, padding 14px 16px, gap 8px 12px, and the person's name drops under the wordmark. The desk becomes one column. List padding tightens to 22px 16px 36px, the seal to 28px 16px 36px. A row becomes two tracks, name and actions, and the copy action shrinks to 1rem. The stage aligns to the start, and the parcel's minimum height lifts. Below 520px the add row and the home actions stack to full width. The tear button matches the parcel width until that break, then it is simply the column.

**The Printed List Rule.** People are rows with a 2px ink rule, not cards. The name is at reading size. Actions sit on the trailing edge.

**The Desk Rule.** At rest the organizer sees the list, then a 420px pine seal. Below 900px the seal stacks under the list. The seal never becomes a second page.

## Elevation & Depth

Depth is tonal. Lacquer sits on kraft, and pine sits on kraft as the seal and as the parcel. Rows, fields, and buttons are flat. One shadow exists, and it is ambient: it lifts the parcel off the sheet and does nothing else. A pressed button moves down 1px; it does not grow a shadow. Focus is a ring, not a glow.

### Shadow Vocabulary

- **Parcel shade** (`box-shadow: 0 16px 32px rgba(36, 28, 22, 0.25)`): Only under the parcel. The tint is ink at 25%. No other surface uses it.

### Named Rules

**The One Shadow Rule.** The parcel's soft ink shade is the only shadow. Bars, rows, fields, and buttons stay flat.

## Shapes

Corners are cut square. Buttons, fields, selects, the bar, the seal, and the parcel all set radius 0. Fields and selects are stroked 2px solid ink. Buttons are stroked 2px solid pine, or 2px solid ink when they are ghosts, or 2px solid cream when they open the draw. Row dividers are 2px solid ink. The warning band and the pine panels have no radius and no stroke.

The torn lip is the only irregular edge. A solid mask covers the sheet except a 22px band, and a 56px-tall tear silhouette (the hand-authored mask, viewBox 600 by 64, jagged along its top) sits across that band. It is a mask, layered with a linear gradient, not a clip-path. The same lip is on the sealed note and on paper once it is torn. Open paper rests at translateY(72%) and rotate(3deg). While a drag is live, the tilt is the drag divided by 90, capped at 4deg.

### Named Rules

**The Square Cut Rule.** If it is a control, a field, a bar, or a panel, the radius is 0. The tear is the only edge that is not straight.

**The Tear Mask Rule.** The torn edge is the SVG mask. Do not replace it with a clip-path, a border image, or a second illustration.

## Components

### Buttons

Pine, square, 2px solid pine, padding 10px 16px, label type in cream. Hover fills pine hover and leaves the border pine. Active shifts down 1px. Disabled fills the disabled kraft and the disabled ink, cursor not-allowed, border still pine. Focus is the 3px ring.

- **Primary:** The add, the copy, the save, the tear, and the confirm. On the tear stage the button is as wide as the parcel, up to 520px.
- **Ghost:** Transparent, ink type, 2px ink stroke. Hover fills kraft light. Used for the whole-list copy and for keeping a gathering.
- **Text:** No border, no padding, body size, underlined 0.18em off the baseline. Hover turns the type lacquer and stays transparent. Used to remove a name or a rule.
- **Open:** Full width of the seal, cream fill, pine-deep type, cream border, padding 14px. Hover fills cream hover. This is the button on pine, so its focus ring is cream, not lacquer.

### Cards / Containers

There are no cards. The seal is a pine column, padded 36px, cream type, with a slab heading at 2.25rem and instructions at 1.5rem within 28ch. The parcel is the pine rectangle with the kraft sheet over it. The sheet is padded 36px 32px (28px 24px below 900px), and the name underneath is padded 36px 32px with the bottom 30% left clear of the torn scrap.

### Inputs / Fields

Square, kraft light, 2px ink, padding 10px 12px, type 1.5rem, caret ink. Placeholder is the placeholder brown at opacity 1. A select matches the field and is at least 48px tall, at least 10rem wide. Focus is the 3px lacquer ring, 3px out. Disabled uses the disabled fill and ink. Errors are a weight-600 line in error ink under the form, not a restyle of the stroke.

### Navigation

The bar is the only navigation. Lacquer, cream type, minimum 96px. The wordmark is a link home when a gathering is open, and plain text when it is not. The gathering name sits beside it in the title size. On a person's link, their name is label size, weight 600, at the end. Focus inside the bar is a cream ring. A skip link sits off-screen at the top and drops to 12px from the corner on focus, cream chip, ink type. Below 900px the bar wraps and the wordmark shrinks.

### The tear

The signature. Kraft over pine. Until the draw is open the sheet says it is sealed and does not offer a tear. Once it is open, the sheet invites a downward tear and the button repeats that action. Dragging past the greater of 120px and 28% of the parcel height commits; a shorter drag eases back. Commit and replay settle in 700ms with cubic-bezier(0.16, 1, 0.3, 1). A rejected tear returns in 500ms on the same curve. Replay hides the name for 40ms, then settles again. A fresh open waits 350ms, then settles. Reduced motion drops the drag, hides replay, and still shows the name. The organizer never gets this open state: their note uses the same mask and stays shut.

**The Sealed Name Rule.** The organizer's pine panel shows the torn lip and no match. The match is only under the paper, on the person's own link, and it is still in the page when the animation is done.

## Do's and Don'ts

### Do:

- **Do** keep the bar lacquer, at least 96px tall, with the tracked wordmark on the left and the gathering name in Alfa Slab One beside it.
- **Do** print people as rows on kraft, divided by 2px ink rules, with the copy action in pine at the row's end.
- **Do** keep controls, fields, the bar, and the parcel square (0 radius), and stroke fields with 2px ink on the lighter kraft.
- **Do** set the revealed name in Alfa Slab One on pine, and leave that name in the page when motion is reduced.
- **Do** ring focus with 3px, lacquer on kraft and cream on lacquer, pine, and the match panel, 3px outside the edge.

### Don't:

- **Don't** center a white form, and don't hang a gift icon on it.
- **Don't** turn the roster into cards, and don't round corners.
- **Don't** put a match on the organizer's seal. The kraft note there stays sealed.
- **Don't** set Alfa Slab One on buttons, rows, or instructions.
- **Don't** cut the tear with a clip-path. The edge is the SVG mask.
- **Don't** add a second shadow. The parcel's soft ink shade is the only one.
