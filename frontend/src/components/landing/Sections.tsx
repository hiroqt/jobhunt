import React from "react";
import Link from "next/link";
import { ArrowRight01Icon as ArrowRight, Tick02Icon as Check } from "hugeicons-react";
import { VerdictChip } from "@/components/brand/VerdictChip";
import { Mascot } from "@/components/brand/Mascot";
import { buttonVariants } from "@/components/ui/button";
import { TikTokIcon, GitHubIcon } from "@/components/layout/SocialIcons";
import { FIT_PARTS, SAMPLE_JOBS } from "@/components/landing/data";
import { cn } from "@/lib/utils";

const SECTION = "px-4 sm:px-6 lg:px-16";
const WRAP = "mx-auto max-w-[1240px]";
const H2 = "font-display text-[2.4rem] leading-[1.04] tracking-[-0.01em] text-foreground sm:text-[3.4rem]";
const LEAD = "mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted-foreground sm:text-[19px]";
const KICKER = "text-[13px] font-bold uppercase tracking-[0.08em] text-muted-foreground";

/* ---------------------------------------------------------------- how it works */

const chip = "rounded-full bg-secondary px-2.5 py-0.5 text-[13px] font-semibold text-foreground";

const STEPS: { title: string; body: string; ui: React.ReactNode }[] = [
  {
    title: "Tell sakto ka about you",
    body: "Upload or paste your resume. We pull out your skills, then ask what job you want and where.",
    ui: (
      <p className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 inline-flex items-center gap-1.5 text-[14px] font-bold text-foreground">
          <Check className="h-4 w-4 text-cala-ink" strokeWidth={3} /> Found 8 skills
        </span>
        {["Customer Service", "Canva", "Copywriting", "Excel", "Communication"].map((s) => (
          <span key={s} className={chip}>
            {s}
          </span>
        ))}
        <span className={cn(chip, "text-muted-foreground")}>+3</span>
      </p>
    ),
  },
  {
    title: "Find jobs, or paste one",
    body: "Search nine job sources in one go, or paste any job link you already found.",
    ui: (
      <p className="text-[14px] text-muted-foreground">
        Checking JobStreet PH, Kalibrr PH, LinkedIn…{" "}
        <span className="font-display text-[1.15rem] text-foreground">Found 7 new jobs!</span>
      </p>
    ),
  },
  {
    title: "Read the Fit Facts, then apply better",
    body: "Every job gets a score and the reasons behind it. Tailor your resume, write the cover letter and prepare, all from the same job.",
    ui: (
      <p className="flex items-center gap-3">
        <span className="font-display text-[2rem] leading-none text-foreground tabular">86</span>
        <VerdictChip verdict="APPLY" />
      </p>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className={cn(SECTION, "scroll-mt-8 pt-28 sm:pt-36")}>
      <div className={cn(WRAP, "grid gap-12 lg:grid-cols-12")}>
        <div className="lg:col-span-4">
          <h2 id="how-title" className={H2}>
            How it works
          </h2>
          <p className={LEAD}>About a minute to set up. After that, every job you look at comes with its fit.</p>
        </div>
        <ol className="lg:col-span-7 lg:col-start-6">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-t border-border py-8 first:border-t-0 first:pt-1 sm:grid-cols-[4rem_1fr] sm:gap-x-6"
            >
              <span className="font-display text-[2rem] leading-none text-foreground tabular sm:text-[2.5rem]" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3 className="text-[21px] font-extrabold leading-snug text-foreground sm:text-[23px]">{s.title}</h3>
                <p className="mt-2 max-w-[34rem] text-[16px] leading-relaxed text-muted-foreground">{s.body}</p>
                <div className="mt-5">{s.ui}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- the score */

const ZONES = [
  { from: 0, to: 60, verdict: "SKIP" as const, fill: "bg-foreground/[0.09]" },
  { from: 60, to: 75, verdict: "REVIEW" as const, fill: "bg-mango/70" },
  { from: 75, to: 100, verdict: "APPLY" as const, fill: "bg-cala/80" },
];

export function ScoreSection() {
  return (
    <section id="features" aria-labelledby="score-title" className={cn(SECTION, "scroll-mt-8 pt-28 sm:pt-40")}>
      <div className={cn(WRAP, "grid gap-14 lg:grid-cols-12 lg:items-center")}>
        <div className="lg:col-span-5">
          <h2 id="score-title" className={H2}>
            Every job, scored the same way
          </h2>
          <p className={LEAD}>
            A score out of 100, built from six parts that always weigh the same. The verdict comes from that score and from
            any must-have skills you&apos;re missing, so you see why, not just what.
          </p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <figure>
            <figcaption className={KICKER}>Where the sample jobs land</figcaption>
            <div className="relative mt-16" aria-hidden="true">
              {SAMPLE_JOBS.map((j) => (
                <span
                  key={j.id}
                  className="absolute bottom-full mb-2 flex -translate-x-1/2 flex-col items-center"
                  style={{ left: `${j.score}%` }}
                >
                  <span className="rounded-full bg-foreground px-2.5 py-1 font-display text-[15px] leading-none text-background tabular">
                    {j.score}
                  </span>
                  <span className="h-3 w-0.5 bg-foreground" />
                </span>
              ))}
              <div className="flex h-4 gap-1">
                {ZONES.map((z) => (
                  <span
                    key={z.verdict}
                    className={cn("h-full first:rounded-l-full last:rounded-r-full", z.fill)}
                    style={{ width: `${z.to - z.from}%` }}
                  />
                ))}
              </div>
              <div className="relative mt-2 h-5 text-[13px] font-semibold text-muted-foreground tabular">
                {[0, 60, 75, 100].map((t) => (
                  <span
                    key={t}
                    className={cn("absolute", t === 0 ? "left-0" : t === 100 ? "right-0" : "-translate-x-1/2")}
                    style={t === 0 || t === 100 ? undefined : { left: `${t}%` }}
                  >
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-1">
                {ZONES.map((z) => (
                  <span key={z.verdict} className="flex justify-center" style={{ width: `${z.to - z.from}%` }}>
                    <VerdictChip verdict={z.verdict} size="sm" />
                  </span>
                ))}
              </div>
            </div>
            <p className="sr-only">
              Under 60 is Skip, 60 to 74 is Review, 75 and up is Apply. The sample jobs score 50, 64 and 86.
            </p>
          </figure>

          <div className="mt-14">
            <p className={KICKER}>Where the points come from</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3">
              {FIT_PARTS.map((p) => (
                <div key={p.key}>
                  <dt className="flex items-baseline justify-between gap-2 text-[14px]">
                    <span className="font-bold text-foreground">{p.label}</span>
                  </dt>
                  <dd className="mt-2 flex items-center gap-2.5">
                    <span className="h-1.5 flex-1 rounded-full bg-secondary">
                      <span className="block h-full rounded-full bg-foreground" style={{ width: `${(p.weight / 35) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right text-[14px] font-bold text-muted-foreground tabular">{p.weight}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- built by + close */

export function BuiltBy() {
  return (
    <section aria-label="Who made sakto ka" className={cn(SECTION, "pt-28 sm:pt-32")}>
      <div className={cn(WRAP, "flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6")}>
        <p className="max-w-[44rem] text-[17px] leading-relaxed text-muted-foreground">
          <span className="font-extrabold text-foreground">Built by Arnel Baylon.</span> Free to use, and open about how it
          scores you. Salamat for trying it!
        </p>
        <span className="flex items-center gap-2 sm:ml-auto">
          <a
            href="https://github.com/hiroqt"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <GitHubIcon className="h-4 w-4" /> @hiroqt
          </a>
          <a
            href="https://www.tiktok.com/@yheelllls"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <TikTokIcon className="h-4 w-4" /> @yheelllls
          </a>
        </span>
      </div>
    </section>
  );
}

export function FinalBand() {
  return (
    <section id="closing-offer" aria-labelledby="close-title" className={cn(SECTION, "pt-24 sm:pt-28")}>
      <div className={cn(WRAP, "flex flex-col gap-10 border-t border-border pt-16 sm:pt-20 md:flex-row md:items-end")}>
        <div className="min-w-0 flex-1">
          <h2 id="close-title" className="font-display text-[3rem] leading-[1] tracking-[-0.02em] text-foreground sm:text-[5.25rem]">
            Apply where you <span className="text-cala-ink">fit.</span>
          </h2>
          <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted-foreground sm:text-[19px]">
            Free, no sign-up. Your first fit score is about a minute away.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/app" className={cn(buttonVariants({ variant: "next", size: "lg" }))}>
              Start free <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href="#hero-offer"
              className="text-[15px] font-bold text-foreground underline decoration-border decoration-2 underline-offset-4 hover:decoration-foreground"
            >
              Paste a job instead
            </a>
          </div>
        </div>
        <div className="flex items-end gap-1 self-end md:mr-6" aria-hidden="true">
          <span className="mb-24 -rotate-[5deg] whitespace-nowrap rounded-2xl border border-border bg-card px-3 py-1.5 text-[15px] font-extrabold text-foreground shadow-lift">
            Tara!
          </span>
          <Mascot state="celebrating" size={150} />
        </div>
      </div>
    </section>
  );
}
