"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { FitFacts } from "@/components/brand/FitFacts";
import { VerdictChip } from "@/components/brand/VerdictChip";
import { Button } from "@/components/ui/button";
import { PrivacyNoticeModal } from "@/components/layout/PrivacyNoticeModal";
import { openSetupWizard } from "@/lib/events";

const STEPS = [
  { title: "Set up your profile", body: "Add your resume and the job you want. We pull out your skills so jobs can be scored against them.", href: "/profile" },
  { title: "Find jobs", body: "Save a search and run it, or paste a link to any job post with Add job.", href: "/searches" },
  { title: "Check the fit", body: "Every job gets a score out of 100 and Fit Facts that show where the points came from.", href: "/jobs" },
  { title: "Tailor and apply", body: "Match your resume to the posting's keywords and write a cover letter in a few clicks.", href: "/resume" },
  { title: "Prepare", body: "Practice likely questions with STAR answer outlines, plus smart questions to ask them.", href: "/prep" },
];

const FAQS = [
  {
    q: "What is sakto ka?",
    a: "A free helper for your job hunt. Find jobs from several job boards, see how well you fit each one, tailor your resume and cover letter, practice for interviews, and keep track of where every application stands.",
  },
  {
    q: "Do I need an account?",
    a: "No. Each browser tab gets its own private workspace. It's deleted automatically after 1 hour without activity, and you can't get back to it once the tab is closed. You can also wipe it anytime from Help → Reset workspace.",
  },
  {
    q: "Where do the jobs come from?",
    a: "Searches can pull from LinkedIn, Indeed, JobStreet PH, Kalibrr PH, OnlineJobs.ph, Bossjob PH, PhilJobNet (DOLE), RemoteOK, and public company career pages. You can also paste a link to any job post. Links are cleaned of tracking codes, and you can check whether a posting is still open before you apply.",
  },
  {
    q: "Do I need an AI key or a paid plan?",
    a: "No. AI features use free cloud models when they're available, and fall back to a free offline engine when they aren't, so everything keeps working. Results from the cloud models are usually richer.",
  },
  {
    q: "Is the resume ATS-friendly?",
    a: "The Resume studio builds single-column resumes with standard section headings and selectable text, the format applicant tracking systems read most reliably. No tool can promise a pass, so tailor each resume to the job's own wording.",
  },
  {
    q: "Can I use sakto ka from Claude or ChatGPT?",
    a: "Yes. The AI agents page shows how to connect your workspace so an AI assistant can search, score, and track jobs for you.",
  },
];

export default function HelpPage() {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <div className="mx-auto max-w-3xl space-y-14 pb-16">
      <header className="space-y-3">
        <h2 className="font-display text-[2.1rem] leading-tight text-foreground">How sakto ka works</h2>
        <p className="max-w-prose text-base leading-relaxed text-muted-foreground">
          Five steps from “where do I even start” to a strong application. The checklist on Home walks you through them.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button variant="next" onClick={openSetupWizard}>
            Run setup
          </Button>
          <Button variant="outline" asChild>
            <Link href="/app">Open the checklist</Link>
          </Button>
        </div>
      </header>

      <ol className="space-y-3">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <Link
              href={s.href}
              className="paper paper-lift flex gap-4 p-4 sm:p-5"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-display text-base text-primary-foreground tabular">
                {i + 1}
              </span>
              <span>
                <span className="block text-base font-extrabold text-foreground">{s.title}</span>
                <span className="mt-0.5 block text-[15px] leading-relaxed text-muted-foreground">{s.body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <section aria-labelledby="score-title" className="space-y-6">
        <div className="space-y-2">
          <h2 id="score-title" className="font-display text-2xl text-foreground">
            How the fit score works
          </h2>
          <p className="max-w-prose text-[15px] leading-relaxed text-muted-foreground">
            Your score is the same every time for the same job and profile: it's a fixed formula, not a guess. Each part of the job is
            compared with your profile and weighted like this:
          </p>
        </div>
        <div className="grid items-start gap-8 sm:grid-cols-[10rem_1fr]">
          <FitFacts
            score={81}
            breakdown={{
              technical_skills_score: 80,
              role_compatibility_score: 92,
              experience_score: 73,
              education_score: 80,
              location_score: 70,
              other_score: 80,
            }}
          />
          <dl className="space-y-4">
            <div>
              <dt><VerdictChip verdict="APPLY" /></dt>
              <dd className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
                Score of 75 or more, at most one must-have skill missing, and no more than a year short on experience.
              </dd>
            </div>
            <div>
              <dt><VerdictChip verdict="REVIEW" /></dt>
              <dd className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
                Score of 60 to 74 with up to two must-have skills missing, or 60 and up with a hard requirement you don't meet yet.
                Read the gaps and decide.
              </dd>
            </div>
            <div>
              <dt><VerdictChip verdict="SKIP" /></dt>
              <dd className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
                Score under 60, three or more must-have skills missing, or more than two years short on experience.
              </dd>
            </div>
          </dl>
        </div>
        <p className="text-xs text-muted-foreground">The label above is an example, not your data.</p>
      </section>

      <section aria-labelledby="faq-title" className="space-y-4">
        <h2 id="faq-title" className="font-display text-2xl text-foreground">
          Questions people ask
        </h2>
        <div className="paper rounded-pack px-5 sm:px-7">
          <Accordion type="single">
            {FAQS.map((f, i) => (
              <AccordionItem key={f.q} value={`faq-${i}`}>
                <AccordionTrigger className="py-5 text-left text-base font-extrabold text-foreground">{f.q}</AccordionTrigger>
                <AccordionContent className="pb-5 text-[15px] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        <p className="text-sm text-muted-foreground">
          Wondering what happens to your data?{" "}
          <button type="button" onClick={() => setPrivacyOpen(true)} className="font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4">
            Read the privacy notes
          </button>
        </p>
      </section>

      <PrivacyNoticeModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}
