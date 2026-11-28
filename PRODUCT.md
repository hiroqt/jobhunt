# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Early-career job seekers in any field: fresh graduates, junior professionals, and career switchers. They hunt in short, anxious bursts between other obligations, on both laptop and phone, and many are applying for the first time, so rejection and uncertainty are part of the scene. Geography is open: the job sources include Philippine boards (JobStreet PH, Kalibrr) alongside LinkedIn, Indeed, RemoteOK and Google Jobs, but the audience is not limited to the Philippines.

## Product Purpose

sakto ka (Filipino for roughly "you fit / just right") turns a messy job search into one structured pipeline: find postings, check how well you fit each one before applying, tailor an ATS-safe resume and cover letter, prepare for interviews, and track every application through its stages. Success is a user who applies to fewer, better-matched roles with stronger materials, and gets more callbacks.

## Positioning

- **Transparent fit score.** A deterministic, weighted 0–100 score (technical skills 35%, role compatibility 25%, experience gap 15%, education 10%, workplace type and location 10%, salary and other 5%) with plain APPLY / REVIEW / SKIP verdicts. The user can see why, not just a number.
- **Free with no API key.** An offline heuristic engine works with zero keys. Cloud AI providers (OpenRouter, Gemini, NVIDIA NIM, Groq, GLM) are optional upgrades.
- **No account, private workspace.** No sign-up. Each visitor gets a temporary private workspace they can wipe at any time.
- **Works inside AI assistants.** An MCP connector lets Claude and ChatGPT read and act on the user's pipeline.

## Operating Context

- Main flow: set up profile (resume upload or paste, then skill extraction) → discover jobs (saved searches across boards, "Discover Now") or add a single job by URL or pasted text → review fit score and skill gaps → tailor resume / curate cover letter → interview prep (STAR answers, technical questions, questions to ask) → move the application through pipeline stages (Saved → Applied → Screening → Technical Round → Final Round → Offer), with Day 5 / Day 10 follow-up reminders.
- AI calls (job analysis, prep kits, cover letters, resume tailoring, resume extraction) take roughly 5–30 seconds, so waiting states are a frequent, real part of the experience.

## Capabilities and Constraints

- Frontend: Next.js 15, React 19, Tailwind 3, Radix/shadcn primitives, Hugeicons. Deployed on Vercel (Vercel Analytics is loaded).
- Backend: FastAPI. The guest session ID lives in the browser tab's `sessionStorage`; the server keeps each session in a temporary SQLite database, purged after 1 hour idle or on explicit Reset. Closing the tab loses access to the workspace. Returning visitors therefore usually arrive with an empty workspace.
- Text the user analyzes is sent to whichever AI provider they choose (or stays on the server with the offline engine).
- Out of scope for the frontend redesign: backend and API behavior, the exported resume PDF templates, and the MCP / AI Agents page's instructions and endpoints (restyle only, words unchanged).
- Open: whether persistent accounts or saved workspaces will ever exist.

## Brand Commitments

- Name: "sakto ka", written lowercase.
- Personality: playful and energetic, encouraging rather than gamified. A mascot (a "living resume" character) and celebrations at real milestones; no streaks, XP, points, or badges.
- Copy: plain, short, friendly language. Privacy and capability claims must state only what the code actually does.
- Developer credit: Arnel Baylon (@hiroqt), with TikTok (@yheelllls) and GitHub (@hiroqt) links, shown in the sidebar footer / About, not in onboarding.

## Evidence on Hand

- App icon: `frontend/public/job_hunt.png`, `frontend/public/icon.png`.
- No testimonials, user counts, callback-rate data, or press exist. Do not invent any, and do not claim ATS pass rates or scores ("90%+ ATS Score") that are not computed for the user.

## Product Principles

1. **Show the why.** Every score, verdict, and suggestion explains itself in plain words.
2. **Next step, always.** At any point the user can see the one thing worth doing next.
3. **Honest by default.** Claims about privacy, data, and AI match what the system really does.
4. **Encourage, don't pressure.** Celebrate progress; never shame inactivity or rejection.
5. **Works for free.** Every core flow works without an API key or account.

## Accessibility & Inclusion

Equal quality on mobile and desktop. Light and dark themes equally polished. Respect `prefers-reduced-motion`: every loader and mascot animation needs a still, readable fallback.
