"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight01Icon as ArrowRight } from "hugeicons-react";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/brand/Mascot";
import { VerdictChip } from "@/components/brand/VerdictChip";
import { FIT_PARTS, SAMPLE_JOBS, fitHighlights } from "@/components/landing/data";
import { savePendingJob } from "@/lib/events";
import { cn } from "@/lib/utils";

/** The offer, in its working form: paste a job, get its fit. */
function PasteBar() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [hint, setHint] = useState(false);

  return (
    <form
      id="hero-offer"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) {
          setHint(true);
          document.getElementById("hero-job")?.focus();
          return;
        }
        savePendingJob(value);
        router.push("/app");
      }}
      className="mx-auto w-full max-w-[700px] rounded-[26px] border border-border bg-card p-2 text-left shadow-lift sm:rounded-full"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="hero-job" className="sr-only">
          A job link, or the job text
        </label>
        <input
          id="hero-job"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (hint) setHint(false);
          }}
          placeholder="Paste a job link from JobStreet, LinkedIn, Indeed…"
          autoComplete="off"
          aria-invalid={hint || undefined}
          aria-describedby={hint ? "hero-job-hint" : undefined}
          className="h-12 w-full min-w-0 rounded-full bg-transparent px-4 text-[16px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-14 sm:flex-1 sm:px-5 sm:text-[17px]"
        />
        <Button type="submit" variant="next" size="lg" className="h-12 shrink-0 sm:h-14">
          Check my fit <ArrowRight className="h-5 w-5" />
        </Button>
      </div>
      {hint && (
        <p id="hero-job-hint" role="alert" className="px-4 pb-1.5 pt-2 text-sm font-bold text-melon-ink">
          Paste a job link or the job text first.
        </p>
      )}
    </form>
  );
}

/** Count from the last value to the new one (ease-out-expo); instant under reduced motion. */
function useCountUp(target: number, ms = 750) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || start === target) {
      setValue(target);
      from.current = target;
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      const eased = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
      setValue(Math.round(start + (target - start) * eased));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = target;
    };
  }, [target, ms]);
  return value;
}

/**
 * The product proving itself, as an annotated score rather than a card: pick
 * a sample job, the big number counts to its fit, and the six parts behind it
 * redraw beside it. No containers; it sits on the page.
 */
function FitDemo() {
  const [activeId, setActiveId] = useState(SAMPLE_JOBS[0].id);
  const job = SAMPLE_JOBS.find((j) => j.id === activeId) ?? SAMPLE_JOBS[0];
  const { strong, gap } = fitHighlights(job.breakdown);
  const shown = useCountUp(job.score);
  const total = FIT_PARTS.reduce((sum, p) => sum + Math.round((Number(job.breakdown[p.key] ?? 0) * p.weight) / 100), 0);

  return (
    <div className="mx-auto mt-16 max-w-[1120px] sm:mt-20">
      {/* Sample job switcher: text tabs on a hairline */}
      <div role="group" aria-label="Sample jobs" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div className="flex min-w-max gap-7 border-b border-border">
          {SAMPLE_JOBS.map((j) => {
            const on = j.id === activeId;
            return (
              <button
                key={j.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActiveId(j.id)}
                className={cn(
                  "-mb-px flex items-baseline gap-2 border-b-2 pb-3 pt-1 text-[15px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  on ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {j.title}
                <span className="font-display text-[15px] tabular">{j.score}</span>
              </button>
            );
          })}
          <span className="ml-auto hidden self-center pb-2 text-[13px] font-semibold text-muted-foreground sm:block">
            Sample jobs
          </span>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {job.title} at {job.company}: fit {job.score} out of 100, {job.verdict.toLowerCase()}. Strongest part{" "}
        {strong.label}, biggest gap {gap.label}.
      </p>

      <div className="mt-10 grid gap-9 lg:grid-cols-12 lg:gap-10" aria-hidden="true">
        {/* The number */}
        <div className="lg:col-span-7">
          <p className="text-[19px] font-extrabold leading-snug text-foreground">{job.title}</p>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {job.company} · {job.place}
          </p>
          <p className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-3">
            <span className="font-display text-[8.5rem] leading-[0.8] tracking-[-0.04em] text-foreground tabular sm:text-[11rem] lg:text-[13.5rem]">
              {shown}
            </span>
            <span className="mb-3 flex flex-col items-start gap-3 sm:mb-5">
              <span className="text-[17px] font-bold text-muted-foreground">out of 100</span>
              <VerdictChip verdict={job.verdict} />
            </span>
          </p>
          <p className="mt-7 max-w-[30rem] text-[17px] leading-relaxed text-muted-foreground">
            Strongest on <span className="font-bold text-cala-ink">{strong.label.toLowerCase()}</span> ({strong.points}/
            {strong.weight}). Biggest gap is <span className="font-bold text-melon-ink">{gap.label.toLowerCase()}</span> (
            {gap.points}/{gap.weight}).
          </p>
        </div>

        {/* What the number is made of */}
        <div className="relative lg:col-span-5 lg:pt-3">
          <ul>
            {FIT_PARTS.map((p) => {
              const raw = Number(job.breakdown[p.key] ?? 0);
              const pts = Math.round((raw * p.weight) / 100);
              const tone = p.label === strong.label ? "bg-cala" : p.label === gap.label ? "bg-melon" : "bg-foreground";
              return (
                <li key={p.key} className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-4 border-b border-border py-3 text-[15px]">
                  <span className="font-semibold text-foreground">{p.label}</span>
                  <span className="h-2 rounded-full bg-secondary">
                    <span
                      className={cn("block h-full rounded-full transition-[width] duration-700 ease-out-expo motion-reduce:transition-none", tone)}
                      style={{ width: `${raw}%` }}
                    />
                  </span>
                  <span className="text-right font-bold text-foreground tabular">
                    {pts}
                    <span className="font-medium text-muted-foreground">/{p.weight}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="flex items-baseline justify-between pt-4 text-[15px]">
            <span className="font-extrabold text-foreground">Total fit</span>
            <span className="font-display text-[1.35rem] text-foreground tabular">{total}/100</span>
          </p>
          <div className="pointer-events-none absolute -bottom-[104px] right-0 hidden items-end gap-1 sm:flex lg:-right-6">
            <span className="mb-14 -rotate-[4deg] whitespace-nowrap rounded-2xl border border-border bg-card px-3 py-1.5 text-[14px] font-extrabold text-foreground shadow-lift">
              Sakto ka ba?
            </span>
            <Mascot state="wave" size={80} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative px-4 pt-10 sm:px-6 sm:pt-16 lg:px-16">
      <div className="mx-auto max-w-5xl text-center">
        <h1
          id="hero-title"
          className="font-display text-[3.25rem] leading-[0.98] tracking-[-0.02em] text-foreground sm:text-[5rem] lg:text-[6rem]"
        >
          Stop applying <span className="text-melon">blind.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-[40rem] text-[17px] leading-relaxed text-muted-foreground sm:text-[20px]">
          sakto ka scores how well you fit every job before you apply, then helps you tailor your resume and get ready for
          the interview.
        </p>
        <div className="mt-9">
          <PasteBar />
        </div>
        <p className="mt-4 text-[14px] font-semibold text-muted-foreground">Free. No sign-up. Works without an AI key.</p>
      </div>

      <FitDemo />
    </section>
  );
}
