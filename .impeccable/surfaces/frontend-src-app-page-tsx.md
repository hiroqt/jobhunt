---
version: 1
slug: "frontend-src-app-page-tsx"
primary_target: "frontend/src/app/(app)/app/page.tsx"
related_targets: ["frontend/src/app/layout.tsx"]
---

# Surface brief: sakto ka app shell + Home

Scope: the whole app shell (sidebar, header, Help menu), Home (`/`), onboarding (setup wizard + getting-started checklist), AI loaders, then every page restyled into the same world. Mode: Operate.
Audience/task: early-career job seekers in any field, on phone and laptop, deciding what to do next and whether a job fits.
Constraints: resume PDF templates, API/backend behavior, and MCP page wording unchanged. Light and dark equal. Reduced-motion fallbacks for every animation.
Memorable moment: the Fit Facts label and the resume mascot reacting while AI works.

## Direction contract

THESIS: Every job comes in its own pack with the Fit Facts printed on the back. Refuses the category default of grey SaaS cards with a blue accent and a bare percentage.

OWN-WORLD: White paper surfaces on a pearl-white ground (#FBFAF8); ink shell (#151819) for the nav rail (user change, 2026-11-28: palette matched to the landing page, grain removed, no green neutrals); flavour colours mango #FFB627 (reserved for the next step / one primary action), calamansi #7DC242 (APPLY, done, Find), watermelon #F2545B (Prepare, alerts). M PLUS Rounded 1c 800 for headings and score numerals only; Figtree for all UI. Surfaces are scissor-cut paper sheets (user change, 2026-11-28): a subtly uneven hand-cut edge and a lifted shadow that follows the cut, no grain; no hairline borders, no crimp band. Tinted paper carries meaning: stage counts (calamansi found, mango applied, watermelon interviewing, stone offers), jobs by verdict (calamansi APPLY, mango REVIEW, plain SKIP), the next-step slip (mango) and tips/notices; everything else is plain paper. Scrolling sheets (dialogs, drawer) and full-screen sheets (wizard) use flat paper: same corners and shadow without the edge filter. Dark mode: neutral charcoal ground (#141312), dark paper #1D1C1A-ish, tints become charcoal stock with a hint of flavour plus a coloured cut edge.

STORY: The visitor sees exactly where they are in setup, what is waiting (follow-ups, interviews), and today's best matches with plain reasons; they press the one mango button and move forward.

FIRST VIEWPORT: Left ink rail with Home then FIND (Search jobs, Jobs) / APPLY (Resume, Cover letters) / PREPARE (Interview prep) / SETTINGS (Profile, AI agents) and "Made by @hiroqt" at its foot; white top bar with page title, Notifications, Help menu, mango "+ Add job". Main: left 1.35fr paper setup sheet with the waving resume mascot, progress pips and the 5-step checklist (next step on a mango paper slip); right 1fr four pipeline counts cut from their stage's tinted paper and a tinted tip/follow-up note; below, "Today's matches" as three packs each with score numeral, verdict chip and Fit Facts label.

FORM: Snack Pack (Asian snack and candy packaging with mascots), candidate 4 of 7 on the ordered list; seed:59b234fb9444e63c. Signature move: the fit score rendered as a Fit Facts nutrition panel. Raises: verdicts carry shape + label (APPLY solid ●, REVIEW half ◐, SKIP outline ○); one motion law, 240ms with one overshoot; Fit Facts always same size and row order; mango reserved for the next step; one 4px spacing grid, cards reflow by whole columns.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Unresolved: Rive mascot file (code SVG mascot now, swappable later); FAQ location (Help page).
