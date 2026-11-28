---
version: 1
slug: "frontend-src-app-site-page-tsx"
primary_target: "frontend/src/app/(site)/page.tsx"
related_targets: []
---

# Surface brief: landing page (saktoka.click /)

Scope: the public landing page at `/` (the app moves to `/app`). Mode: Persuade.
Audience: early-career job seekers in any field, arriving cold from posts, search or links, on phone and desktop equally.
Job: understand in seconds that sakto ka tells you how well you fit a job before you apply, then start: paste a job or open the app.
Proof on hand: the product itself (live Fit Facts, verdicts, checklist, the Rive mascot) and a built-by note. No testimonials, user counts or ratings exist: do not invent any; sample jobs are labelled as samples.
Constraints: the established Snack Pack world (DESIGN.md) at marketing scale; English with light Filipino touches; claims match the code (free, no sign-up, works without an AI key, private temporary workspace).
Memorable moment: flipping a job pack on the shelf to read its Fit Facts on the back.

## Direction contract

THESIS: Every job comes with its Fit Facts: the visitor picks a sample job and reads why it scores what it does before they ever apply. Refuses the category's stock hero (laptop screenshot beside a headline) and rows of same-size icon feature cards.

OWN-WORLD: (Revised 2026-11-28 at the user's request: "no green theme in the bg, clean white pearl, remove the paper effect, not too many cards, no symmetrical cards".) A clean pearl-white ground (hsl 40 27% 97.5%) scoped to the landing via `.landing`; plain white surfaces with a hairline border and one soft lift shadow; no `.paper` material, no seaweed surfaces; ink-black primary buttons; mango only for the one next step in view; the Fit Facts label in black ink; M PLUS Rounded 1c 800 at poster scale, Figtree for everything else; Sakto (Rive) beside the label and at the close. Always pearl white, in both themes (user, 2026-11-28: "make it clean white pearl"). Job sources show their own logos.

STORY: The visitor reads "Stop applying blind.", sees one sample job scored 86 with its strongest part, biggest gap and Fit Facts label, switches to another sample job themselves, then pastes a job link (or taps Start free). Below: the 9 sources as one line of text, how it works as an editorial numbered list, the verdict scale and the six weights, then one tabbed panel for resume, cover letter, interview prep and follow-up, a built-by note, and the closing offer.

FIRST VIEWPORT: Top bar: logo + "sakto ka" left, How it works / What it does anchors, ink "Open the app" right. Centered poster headline with "blind." in watermelon, one-sentence subline, a pill paste bar with the mango "Check my fit", the line "Free. No sign-up. Works without an AI key.", and the top of the annotated-score demo: sample-job text tabs on a hairline, the job title, a giant score numeral with its verdict, and the six-part bars beside it.

FORM: Asymmetric single-composition hero (seed:29eb0408d9a9ec5b kept for provenance; the shelf form was retired by the user). Kept from the user's picks: Voogle-style centered headline, Larpr sticky offer bar, a closing offer. Few containers: the paste bar and one tabbed showcase panel; everything else sits on the page as text, lists and rules. Signature interaction: pick a sample job and the giant number counts to its score while the six bars redraw (750ms ease-out-expo, instant under reduced motion).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
