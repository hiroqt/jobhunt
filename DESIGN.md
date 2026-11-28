---
name: sakto ka
description: Every job comes in its own snack pack, with the Fit Facts printed on the back.
colors:
  ground: "hsl(36 20% 98.4%)"
  paper-white: "hsl(0 0% 100%)"
  paper-edge: "hsl(36 8% 80%)"
  stone-paper: "hsl(36 12% 92.5%)"
  ink: "hsl(200 10% 9%)"
  shell: "hsl(200 10% 9%)"
  shell-raised: "hsl(200 6% 17%)"
  rail-foreground: "hsl(36 14% 90%)"
  rail-muted: "hsl(30 5% 62%)"
  wash: "hsl(36 14% 95%)"
  muted-text: "hsl(30 5% 37%)"
  hairline: "hsl(36 10% 90%)"
  field-line: "hsl(36 8% 84%)"
  mango: "hsl(40 100% 58%)"
  mango-soft: "hsl(42 100% 93%)"
  mango-ink: "hsl(35 100% 13%)"
  mango-deep: "hsl(40 100% 41%)"
  calamansi: "hsl(92 51% 51%)"
  calamansi-soft: "hsl(92 52% 92%)"
  calamansi-ink: "hsl(96 70% 22%)"
  watermelon: "hsl(357 86% 64%)"
  watermelon-soft: "hsl(357 90% 95%)"
  watermelon-ink: "hsl(357 70% 38%)"
  destructive: "hsl(357 67% 48%)"
  dark-ground: "hsl(36 6% 7.5%)"
  dark-paper: "hsl(36 5% 11%)"
  dark-paper-cala: "hsl(96 14% 14%)"
  dark-paper-mango: "hsl(40 18% 14%)"
  dark-paper-melon: "hsl(355 14% 15%)"
  dark-stone-paper: "hsl(36 5% 17%)"
  dark-foreground: "hsl(36 14% 93%)"
  dark-hairline: "hsl(36 5% 19%)"
  dark-muted-text: "hsl(30 6% 68%)"
  dark-rail: "hsl(36 6% 5.5%)"
  dark-mascot-line: "hsl(36 14% 88%)"
typography:
  display:
    fontFamily: "M PLUS Rounded 1c, Figtree, system-ui, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "M PLUS Rounded 1c, Figtree, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "M PLUS Rounded 1c, Figtree, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  score:
    fontFamily: "M PLUS Rounded 1c, Figtree, system-ui, sans-serif"
    fontSize: "2.4rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "Figtree, system-ui, -apple-system, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  ui:
    fontFamily: "Figtree, system-ui, -apple-system, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
  label:
    fontFamily: "Figtree, system-ui, -apple-system, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "0.14em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.6
rounded:
  sm: "0.5rem"
  md: "0.625rem"
  lg: "0.875rem"
  slip: "14px"
  xl: "1.125rem"
  pack: "1.375rem"
  3xl: "1.75rem"
  full: "9999px"
spacing:
  unit: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-next:
    backgroundColor: "{colors.mango}"
    textColor: "{colors.mango-ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "40px"
  button-default:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.ground}"
    typography: "{typography.ui}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "40px"
  button-outline:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "40px"
  button-ghost:
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "40px"
  paper-sheet:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pack}"
    padding: "24px"
  paper-slip:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.slip}"
    padding: "16px"
  paper-cala:
    backgroundColor: "{colors.calamansi-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pack}"
  paper-mango:
    backgroundColor: "{colors.mango-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pack}"
  paper-melon:
    backgroundColor: "{colors.watermelon-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pack}"
  paper-sea:
    backgroundColor: "{colors.stone-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pack}"
  paper-flat:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.3xl}"
    padding: "28px"
  input:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "8px 14px"
    height: "44px"
  tabs-list:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.muted-text}"
    rounded: "{rounded.full}"
    height: "44px"
  verdict-apply:
    backgroundColor: "{colors.calamansi}"
    textColor: "{colors.calamansi-ink}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  verdict-review:
    backgroundColor: "{colors.mango-soft}"
    textColor: "{colors.mango-ink}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  verdict-skip:
    textColor: "{colors.muted-text}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  fit-facts:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    width: "10rem"
    padding: "6px 10px"
  nav-rail:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.rail-foreground}"
    width: "16rem"
  nav-item-active:
    backgroundColor: "{colors.shell-raised}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.xl}"
---

# Design System: sakto ka

## Overview

**Creative North Star: "The Snack Pack"**

Every job arrives in its own pack, with its nutrition panel printed on the back. The world borrows from Asian snack and candy packaging: sheets of scissor-cut paper on a clean pearl-white ground (the same palette as the landing page), an ink shell holding the navigation, and three fruit flavours that each mean one thing. A friendly resume mascot, Sakto, reacts while the AI works. The fit score is never a bare percentage. It is printed as a Fit Facts panel, at one size, with the same rows in the same order, so two jobs compare at a glance.

Surfaces are paper, not boxes. Each sheet has a slightly uneven hand-cut edge and a soft shadow that follows the cut, with no grain, so the screen reads as a table of cut-out cards. When paper is tinted, the tint says what the sheet is about: a job's verdict, a pipeline stage, the next step, a tip. Plain sheets are everything else. The density is relaxed but purposeful. Each screen points to one next step and paints it mango. Copy is plain, and the interface promises only what the code actually does. The pack also refuses the category default: grey SaaS cards with a blue accent and a bare percentage score.

Light and dark are equal citizens. In dark mode the ground becomes neutral charcoal, the paper a slightly lighter charcoal stock, tinted sheets become charcoal stock with a hint of flavour and a coloured cut edge, and the flavours keep their meaning. The rail stays dark in both themes. No neutral is green.

**Key Characteristics:**
- Surfaces are scissor-cut paper: hand-cut asymmetric corners (about 22px), no grain, a 1px cut edge and a drop shadow that follows the cut. No hairline borders on surfaces.
- Tinted paper carries meaning: calamansi, mango, watermelon and stone stock mark verdicts, stages, the next step and tips.
- Mango marks the single next step on a screen and nothing else.
- Fit Facts is the signature component: fixed 10rem width, six fixed rows, nutrition-label rules.
- Verdicts read without colour: solid, half or outline SVG marks plus a word.
- One motion law: a 240ms pop with one overshoot, plus ease-out-expo entrances, all with reduced-motion fallbacks.
- M PLUS Rounded 1c 800 only for headings, score numerals and dialog titles. Figtree for everything else.

## Colors

A pearl-and-ink base with three fruit flavours, shared with the landing page. Each flavour carries one meaning, and a soft and an ink partner give it fills, paper stock and text. All values are HSL custom properties in `globals.css`. Light values live on `:root` and dark values on `.dark`.

### Primary
- **Mango** (`--mango`): the next-step flavour. It fills the one `next` button per screen, the current-step number in the setup checklist, the current step in the wizard progress, the brand wordmark in the rail, and colours text selection (45% alpha). **Mango Deep** (`--mango-deep`) is the caret colour, the button's inner lip and its glow. **Mango Ink** is text on mango. **Mango Soft** is the REVIEW verdict fill and the mango paper stock (`--paper-mango`).

### Secondary
- **Calamansi** (`--cala`): apply, done and find. It fills the APPLY verdict, completed checklist ticks and progress pips, the AI progress bar and the Find nav tiles. **Calamansi Soft** is the calamansi paper stock (`--paper-cala`) and the success badge fill; **Calamansi Ink** is its text and the "Tip:" lead-in.

### Tertiary
- **Watermelon** (`--melon`): prepare and alerts. It covers the Interview prep nav tile, the unread-notification dot and badge, link-problem notes on job rows and the soft destructive badge. **Watermelon Soft** is the watermelon paper stock (`--paper-melon`). **Destructive** (`--destructive`) is the deeper red kept for destructive buttons.

### Neutral
- **Ground** (`--background`): pearl white (`36 20% 98.4%`), the plain page ground (light theme) that the paper sits on. No grain (`--grain: none`).
- **Paper White** (`--paper`, `--card`, `--popover`): plain paper stock, and the fill of inputs, popovers and Fit Facts.
- **Paper Edge** (`--paper-edge` at `--paper-edge-alpha` 0.55): the 1px inset cut edge on plain paper. In dark mode it becomes the pale foreground at 0.09.
- **Stone Paper** (`--sea-soft`): a pale warm-stone stock for the Offers count, with a faint rail-coloured edge (0.18).
- **Ink** (`--foreground`): body text, and the mascot's face in every theme.
- **Shell** (`--primary`, `--rail`): ink, the default button fill and the nav rail.
- **Shell Raised** (`--rail-raised`): the active nav item and hover states inside the rail.
- **Rail Foreground / Rail Muted**: text and group labels on the rail.
- **Wash** (`--secondary`, `--muted`, `--accent`): tab tracks, secondary buttons, hover fills and code wells.
- **Muted Text** (`--muted-foreground`): supporting sentences and meta lines.
- **Hairline / Field Line** (`--border`, `--input`): strokes for fields, popovers, the header bar's bottom edge and dashed empty states. Never around a paper surface.
- **Dark set**: Dark Ground, Dark Paper, the three Dark Paper tints, Dark Stone Paper, Dark Foreground, Dark Hairline, Dark Muted Text, Dark Rail and Dark Mascot Line. In dark mode `--primary` flips to the pale foreground, `--ring` turns mango, and tinted paper raises its coloured edge to 0.5 (`--paper-tint-edge`, 0.4 in light).

### Named Rules
**The One Mango Rule.** Solid mango is reserved for the single next-step action on a screen: Button variant `next`, or the current-step marker in the setup checklist. If two solid mango things on one screen compete, one of them is wrong. Header actions such as "+ Add job" use the ink default. Mango paper is the quiet stock behind that step, not a second call to action.

**The Flavour Means Something Rule.** Calamansi means apply, done or find. Watermelon means prepare or alert. Mango means next, or your move: the REVIEW verdict, the Applied stage with its follow-ups, the current step. The same meanings hold for tinted paper. Never use a flavour, or a tinted sheet, for decoration that contradicts its meaning.

**The Always-Ink Rail Rule.** The navigation rail is dark ink in both themes. In dark mode it goes deeper (`--rail` charcoal at 5.5% lightness) rather than lighter.

## Typography

**Display Font:** M PLUS Rounded 1c, weight 800 (falls back to Figtree, then system-ui)
**Body Font:** Figtree (falls back to system-ui and -apple-system)
**Mono Font:** JetBrains Mono, used only for code, setup commands and log wells

**Character:** a chunky, rounded, candy-wrapper display face paired with a clean geometric-humanist sans. The rounded face sets the headline, and Figtree does all the work.

### Hierarchy
- **Display** (800, 1.9rem, tight): the hero sheet greeting on Home, job-detail titles (1.6–1.85rem) and AI-working titles (up to 1.7rem).
- **Headline** (800, 1.5rem): section heads such as "Top matches" and the header-bar page title (1.25–1.35rem).
- **Title** (800, 1.125rem): card titles and dialog titles.
- **Score** (800, 2.4rem, tabular): pipeline counts and fit-score numerals (2.6rem in match packs, 1.75rem in job rows).
- **Body** (400, 15px, relaxed): page-intro sentences, empty-state explanations and tips. Keep it within `max-w-prose` / `max-w-2xl`.
- **UI** (700, 14px): buttons, tab triggers and badges. The base UI size is 14px.
- **Label** (800, 11px, 0.14em tracking, uppercase): only for nav group names in the rail (Find, Apply, Prepare, Settings) and the verdict chip word (0.08em tracking).

### Named Rules
**The Rounded-Is-Rare Rule.** M PLUS Rounded 1c 800 appears only in headings, score numerals and dialog titles. Body copy, buttons, labels and data always use Figtree.

**The Tabular Numbers Rule.** Any number that gets compared (scores, counts, Fit Facts rows, tables) uses tabular numerals.

## Layout

The app shell is a fixed 16rem ink rail on the left (from `md` up; below that it opens as a mobile sheet from a header menu button) and a sticky 64px top bar. The bar is translucent (background at 90% with blur) over a hairline bottom edge. It carries the page title as the h1, Notifications, Help and the page's header action.

Spacing sits on a 4px grid: 8, 12, 16, 24 and 32px steps. Sheets use 24px padding (32px for the hero, 16–20px for slips and count cards), sections are separated by 32px, and grids use 12–24px gutters, which leave room for each sheet's shadow. Content reflows by whole columns. The Home hero row splits 1.35fr / 1fr at `xl` and stacks below. Match packs run 1, 2, then 3 columns (`md`, `xl`), and pipeline counts are a fixed 2×2.

Each page opens with a PageIntro: one plain sentence on what the page is for, plus the page actions aligned right. It never repeats the title and never carries an eyebrow.

## Elevation & Depth

Depth comes from paper. Every surface is a cut sheet lifted off the ground by a two-layer drop shadow tinted warm ink (pure black in dark mode) that follows the cut edge, not the bounding box. The sheet is painted on a `::before` layer behind the content, so text stays crisp while the edge is gently displaced by an SVG filter (`<PaperDefs/>`: fractal noise into `feDisplacementMap`, scale 4, three seeds). Interactive sheets lift 2px on hover with a deeper shadow. Scrolling and full-screen sheets (dialogs, drawers, the setup wizard work area) use flat paper: the same stock, corners and a single heavier shadow, with no edge filter, because a scroll container would clip it. Buttons, the active tab chip and floating menus keep their own small shadows.

### Shadow Vocabulary
- **Paper drop** (`drop-shadow(0 1px 0.6px hsl(var(--paper-shade)/var(--paper-shadow-1))) drop-shadow(0 7px 12px hsl(var(--paper-shade)/var(--paper-shadow-2)))`): every `.paper` sheet. Shade is warm ink (`30 14% 18%`) at 0.13 / 0.11 in light, black at 0.45 / 0.32 in dark.
- **Slip drop** (`drop-shadow(0 1px 0.5px …) drop-shadow(0 3px 5px …)`): small slips and notes laid on a sheet.
- **Paper lift** (`drop-shadow(0 2px 1px …) drop-shadow(0 14px 18px … ×1.25)` with `translateY(-2px)`): hover and focus on interactive sheets.
- **Flat sheet** (`0 1px 1px hsl(var(--paper-shade)/var(--paper-shadow-1)), 0 30px 60px -24px hsl(var(--paper-shade)/calc(var(--paper-shadow-2)*3))`): dialogs, drawers and the wizard work area.
- **Button drop** (`0 6px 16px -8px hsl(var(--primary)/0.6)`): ink default buttons.
- **Mango lift** (`0 8px 18px -8px hsl(var(--mango-deep)/0.75), inset 0 -2px 0 hsl(var(--mango-deep)/0.35)`): the next-step button only.
- **Tab chip** (`0 2px 8px -2px hsl(var(--foreground)/0.18)`): the active tab trigger.
- **Float** (`0 18px 40px -16px hsl(30 14% 10% / 0.35)`): select and dropdown menus.

### Named Rules
**The Cut Paper Rule.** Every surface is paper: a Card, `.paper` sheet or `.paper-slip`, never a hairline-bordered `bg-card` box. Neighbouring sheets take different cuts (by position, or `.cut-a/-b/-c` when each is an only child) so none look stamped. Colour on paper means something; plain paper is the default. A sheet that scrolls or fills the screen goes flat (`.paper-flat`) and never carries the edge filter.

## Shapes

Everything is soft and hand-cut. Paper corners are deliberately uneven: each sheet has four different elliptical radii between 21 and 25px (three cut variants), slips 13–16px, flat sheets 27–31px. Docked drawers cut only their free edge, and the right drawer squares off below 640px. Under the corners, the edge itself wobbles by a pixel or two from the displacement filter.

Controls stay smooth and machine-made against the paper: buttons, chips, badges, tab tracks and avatars are full capsules; inputs and rail items use 18px (`--radius`); nav icon tiles 10px. Fields keep a 1.5px stroke. The exceptions are Fit Facts (2.5px solid foreground, like a printed label stuck on the sheet) and empty states (a 2px dashed outline at 22px, an empty place where a sheet would go).

## Components

### Buttons
Tactile capsules that press in.
- **Shape:** full capsule. Heights are 40px (default), 36px (sm), 48px (lg) and 40px square (icon). Text is bold Figtree.
- **Next (mango):** mango fill, mango-ink text and the mango lift shadow. On hover it rises 1px. Disabled, it falls back to a muted fill, not a faded mango. Use one per screen.
- **Default:** ink fill with pearl text and the button drop. This is the workhorse for every other primary-ish action.
- **Outline:** a white capsule with a 1.5px field-line border. Hover gives an accent fill and a darker border.
- **Secondary / Ghost:** wash fill, or transparent with an accent hover.
- **Success:** calamansi fill with dark calamansi text.
- **Link:** text with a 2px mango underline at a 4px offset.
- **Press / Focus:** `active:scale(0.97)`. The focus ring is 2px with a 2px offset (ink in light, mango in dark). Transitions run 200ms on ease-out-expo.

### Chips / Badges
- **Badges:** capsules in 12px bold, in soft-fill flavour pairs: success (calamansi), warning (mango), destructive (watermelon), muted and outline.
- **Verdict chip:** see the signature section below.

### Cards / Containers (Paper)
- **Sheet (`.paper`, the Card component):** plain paper stock (no grain), a 1px inset cut edge, the paper drop and an uneven 21–25px cut. Padding 24px; hero 32px.
- **Slip (`.paper-slip`):** the small version for notes and callouts laid on a sheet: the current checklist step, the sticky save bar, gap and keyword notes, copy rows. 13–16px cut, slip drop.
- **Tinted stock:** `.paper-cala`, `.paper-mango`, `.paper-melon`, `.paper-sea` (stone) swap the stock and colour the cut edge. Pipeline counts are cut from their stage's paper (calamansi Jobs found, mango Applied, watermelon Interviewing, stone Offers). Job packs, job rows and the job detail sheet are cut by verdict (calamansi APPLY, mango REVIEW, plain SKIP). The next-step slip and the follow-up note are mango; tips and success notices are calamansi; gaps are watermelon.
- **Lift and select:** `.paper-lift` on anything clickable (count cards, match packs, job rows, help links). `.paper-selected` draws a firm 2px foreground cut line on the selected job row.
- **Flat sheet (`.paper-flat`):** dialogs, the right and left drawers (`.paper-drawer-right/-left`), and the setup wizard work area. Same stock and corners, the flat-sheet shadow, and a border in the cut-edge colour instead of the filter.

### Inputs / Fields
- **Style:** 44px tall, 18px radius, 1.5px field-line border, white fill. The caret is mango-deep.
- **Hover / Focus:** hover darkens the border to foreground at 25%. Focus adds the 2px ring with offset.
- **Disabled:** 50% opacity, not-allowed cursor.

### Tabs
A capsule track in wash, 44px tall. The active trigger becomes a white chip with the tab-chip shadow.

### Navigation (Ink Rail)
- The wordmark "sakto ka" is in display type and mango.
- Groups follow a fixed order: Home, then Find (Search jobs, Jobs), Apply (Resume, Cover letters), Prepare (Interview prep) and Settings (Profile, AI agents). Group names use the uppercase label style in rail-muted.
- Each item has a 32px icon tile. Idle, the icon wears its group's flavour colour. Active, the tile fills with that flavour and the row takes shell-raised with white text.
- The footer holds the profile avatar and summary, then the theme toggle and maker credit.
- On mobile the rail becomes a sheet opened from the header menu button and closes with Escape or on route change.

### Fit Facts (signature)
The fit score printed as a nutrition-facts panel, stuck on the paper like a label.
- **Fixed size:** always 10rem wide, never resized per context, so any two panels line up.
- **Fixed rows, fixed order:** Skills /35, Role /25, Experience /15, Education /10, Location /10, Salary & other /5. These weights mirror the backend scorer. Missing data shows "–", never a guess.
- **Label anatomy:** a 2.5px foreground frame with a 10px radius on a plain white (dark paper) fill, even on tinted sheets; a 15px black-weight "Fit Facts" caption over a 6px rule, 12px rows with 1px rules, and an optional "Total fit n/100" row under a 4px rule. Points are extra-bold, and the "/weight" is muted. Numerals are tabular.

### Verdict Chip (signature)
Verdicts carry a shape and a word, so they read without colour.
- **APPLY:** a solid circle mark on a calamansi fill.
- **REVIEW:** a half-filled circle mark, with a mango ring on a mango-soft fill.
- **SKIP:** an outline circle mark, with a hairline ring and muted text on a transparent fill.
- Marks are drawn as inline SVG, never as glyphs. The word is uppercase extra-bold with 0.08em tracking. A plain-language hint ships as a title and as screen-reader text.

### Mascot (Sakto)
A resume sheet with a face. It plays as a Rive animation (`/mascot/sakto.riv`, state machine `Mascot`), with the SVG + CSS version as the fallback for the server render, while Rive loads, if it fails, and under reduced motion. Rive starts only once a mascot is on screen.
- **States:** idle, wave, reading, scanning, thinking and celebrating (`state` input 0–5). Callers pass a state, never animation details. The Rive file is generated by `scripts/rive/build_sakto_riv.py`; a designer-made file can replace it under the same contract (`scripts/rive/README.md`).
- **Colour:** the outline and limbs use `--mascot-line`, which flips with the theme; the Rive version reads the same variable and sets its `dark` input. The face stays dark ink on the white sheet in both themes.
- **Uses:** the hero sheet (wave), empty states (idle/scanning) and AI-working states (reading/scanning/thinking). It is decorative (`aria-hidden`) unless given a label.

### AI Working
A shared loader that pairs the mascot acting out the task with a display title, a calamansi progress bar with a moving sheen, and a live list of steps. Steps advance on a gentle clock, but the last step never completes on its own and the bar caps at 92%. The list finishes only when the real work does.

### Empty State
A 2px dashed outline (no paper) holding a mascot, one bold line saying what is missing, one plain line saying what to do, and the actions.

### Motion
- **Pop:** 240ms `cubic-bezier(0.34, 1.56, 0.64, 1)`, one overshoot, for ticks and things appearing.
- **Entrances:** 420ms rise from 6px on `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out-expo), starting from visible, never from hidden.
- **State transitions:** 200ms ease-out-expo; paper lift 300ms ease-out-expo.
- **Fit Facts printing:** on the one job being read (the Jobs detail panel and the Add job result), the score numeral ticks up over 600–700ms ease-out-expo, and the Fit Facts rows tick in top to bottom: 420ms each, 45ms apart, Total last (`FitFacts animate`, `CountUp`). Lists, packs and Home show still numbers. A changed score ticks from the old value, never from blank.
- **Travelling markers:** the rail's active pill, the Jobs tab chip and the checklist's mango slip are each one element that moves to its new place (300ms ease-out-expo, no overshoot), always in a layer beneath the labels it passes. The rail pill moves on click, not when the route finishes loading.
- **Celebrations:** paper-snip confetti (mango, calamansi, watermelon, ink; `celebrate()` in `src/lib/celebrate.ts`) only at real milestones: the setup checklist finished (once per workspace, from the mascot) and a job marked as applied (from the tick). Never for counts, streaks or repeat visits.
- **Libraries:** Motion (`motion/react`) for layout and number motion, always inside `MotionProvider` (`reducedMotion="user"`). Proton (`proton-engine`) only inside `celebrate()`, loaded on the first celebration. CSS keyframes stay the tool for the pop, the rise and the mascot.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, every animation and transition collapses to 0.01ms and a single iteration, so the mascot holds a still pose. Numbers show their final value at once, travelling markers jump to their new place, and confetti does not run (nor in a hidden tab).

### Landing page (marketing surface, `/`)
The public landing page at `src/app/(site)/page.tsx` shares the app's pearl-and-ink palette but drops the paper material, at the user's request, while keeping its type, mango rule, verdicts, Fit Facts and mascot.
- **Scope:** everything sits under a `.landing` wrapper that re-declares every token the page reads. The ground is clean pearl white (`36 20% 98.4%`) in both themes; the landing never goes dark or green, even when the app is in dark mode. Primary buttons are ink.
- **Surfaces:** plain `bg-card` with a hairline `border-border` and the single `shadow-lift`. No `.paper`, `.paper-slip`, cut filters or tints. Keep containers few: the paste bar and one tabbed showcase panel. Everything else is text, lists and hairline rules on the page.
- **Rhythm:** never a row of equal cards. Sections alternate an editorial heading column with an uneven content column (4/7 or 5/6 of 12).
- **Job sources:** shown with each site's own icon (`public/sources/*.png`, 96px, in a white 36px tile with a hairline ring) beside its name, running as a slow infinite marquee (48s loop, two identical lists sliding -50%, faded edges) that pauses on hover; under reduced motion it is a still, wrapping list. A footer note says names and logos belong to their owners.
- **Hero demo:** an annotated score, not a card. Text tabs switch three sample jobs; a giant M PLUS Rounded numeral counts to the score (ease-out-expo, instant under reduced motion) beside "out of 100" and the verdict chip; one sentence names the strongest part (calamansi ink) and biggest gap (watermelon ink); the six Fit Facts parts sit beside it as hairline rows with bars in fixed order and weights, the strongest bar calamansi, the gap bar watermelon, the rest ink. Sakto stands on the sources strip's top rule.
- **Copy:** every sample is labelled as a sample, and claims match the code: 9 job sources, one reminder 5 business days after applying, APPLY at 75+ (and missing must-haves can lower a verdict), works offline without an AI key.

## Do's and Don'ts

### Do:
- **Do** give each screen exactly one mango `next` action and make every other action ink, outline or ghost.
- **Do** build every new surface from paper: Card or `.paper` for sheets, `.paper-slip` for notes on a sheet, `.paper-flat` for anything that scrolls or fills the screen.
- **Do** tint paper only to say what the sheet is about: calamansi for APPLY, found, tips and success; mango for REVIEW, applied and the next step; watermelon for interviewing and gaps; stone for offers. Leave everything else plain.
- **Do** render Fit Facts at 10rem with all six rows in the fixed order (Skills 35, Role 25, Experience 15, Education 10, Location 10, Salary & other 5), showing "–" for missing data.
- **Do** pair every verdict with its SVG shape and its word: APPLY solid, REVIEW half, SKIP outline.
- **Do** keep the rail ink in both themes, and check every new surface, plain and tinted, in light and dark.
- **Do** drive the mascot by state only, and let its outline follow `--mascot-line`.
- **Do** use the 240ms pop and the ease-out-expo entrance for motion, and make sure each one degrades under reduced motion.
- **Do** write plain copy that claims only what the code does. AI progress never fakes completion.
- **Do** keep spacing on the 4px grid, with gutters wide enough for each sheet's shadow.

### Don't:
- **Don't** use solid mango for decoration, secondary actions, or more than one action per screen.
- **Don't** draw a hairline border or add a box-shadow around a paper surface, or fall back to a plain `bg-card` box for a new container.
- **Don't** put the paper edge filter on a scrolling container; use `.paper-flat`.
- **Don't** tint paper for variety. A tint that does not match its flavour's meaning is wrong.
- **Don't** resize, reorder, drop or add Fit Facts rows, or show the fit as a bare percentage without the panel.
- **Don't** signal a verdict by colour alone, or draw its mark with a text glyph.
- **Don't** set body copy, buttons or data in M PLUS Rounded 1c. It is for headings, scores and dialog titles only.
- **Don't** add eyebrow labels or kickers above page content. The page name lives in the header bar and the PageIntro is one sentence.
- **Don't** use cool grey or blue SaaS styling, or green-tinted neutrals, in place of the pearl-ink-and-paper world. Don't bring back the paper grain.
- **Don't** apply this system to the resume PDF and print area (`#ats-resume-print-area`). That output is deliberately outside the design system and stays plain black on white for ATS parsing.
