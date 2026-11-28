"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft01Icon as ArrowLeft,
  ArrowDown01Icon as ArrowDown,
  ArrowRight01Icon as ArrowRight,
  Bookmark01Icon as Bookmark,
  BookmarkCheck01Icon as BookmarkCheck,
  Delete02Icon as Trash,
  LinkSquare01Icon as ExternalLink,
  Tick02Icon as Check,
  TaskAdd01Icon as TaskAdd,
  SlidersHorizontalIcon as Sliders,
  Mail01Icon as Mail,
  Mortarboard01Icon as GraduationCap,
  RefreshIcon as Refresh,
  Search01Icon as SearchIcon,
} from "hugeicons-react";
import { Job, LinkVerificationResponse, MatchBreakdown, MatchResult } from "@/types";
import { FitFacts } from "@/components/brand/FitFacts";
import { VerdictChip, Verdict } from "@/components/brand/VerdictChip";
import { Spinner } from "@/components/brand/Spinner";
import { CountUp } from "@/components/motion/CountUp";
import { Button } from "@/components/ui/button";
import { openCoverLetterStudio } from "@/lib/events";
import { sourceName } from "@/lib/sources";
import { cn, formatSalaryRange } from "@/lib/utils";
import {
  NOTE_TONE,
  VERDICT_LINE,
  isSearchLink,
  linkCheckCopy,
  minutesBetween,
  mustHaveLine,
  plainHardRequirement,
  timeAgo,
} from "./format";

type Breakdown = MatchBreakdown & { critical_constraint_failed?: boolean; hard_requirement_reason?: string | null };

interface JobDetailProps {
  job: Job;
  /** undefined while loading, null when it couldn't be loaded */
  analysis: MatchResult | null | undefined;
  tracked: boolean;
  tracking: boolean;
  verifying: boolean;
  linkCheck: LinkVerificationResponse | null;
  error: string | null;
  onBack: () => void;
  onToggleSave: () => void;
  onDelete: () => void;
  onTrack: () => void;
  onVerify: () => void;
}

const SkillGroup: React.FC<{
  title: string;
  items: string[];
  tone: "cala" | "melon" | "muted";
  empty?: string;
}> = ({ title, items, tone, empty }) => (
  <div>
    <h4 className="text-[15px] font-extrabold text-foreground">
      {title} <span className="font-bold text-muted-foreground tabular">({items.length})</span>
    </h4>
    {items.length ? (
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {items.map((s) => (
          <li
            key={s}
            className={cn(
              "rounded-full px-3 py-1 text-[13px] font-bold",
              tone === "cala" && "bg-cala-soft text-cala-ink",
              tone === "melon" && "bg-melon-soft text-melon-ink",
              tone === "muted" && "bg-muted text-muted-foreground"
            )}
          >
            {s}
          </li>
        ))}
      </ul>
    ) : (
      empty && <p className="mt-1 text-[15px] text-muted-foreground">{empty}</p>
    )}
  </div>
);

/** The selected job: what it is, its Fit Facts, what to do next, and the full post. */
export const JobDetail: React.FC<JobDetailProps> = ({
  job,
  analysis,
  tracked,
  tracking,
  verifying,
  linkCheck,
  error,
  onBack,
  onToggleSave,
  onDelete,
  onTrack,
  onVerify,
}) => {
  const verdict: Verdict | undefined = analysis?.recommendation ?? job.recommendation;
  const score = typeof analysis?.overall_score === "number" ? analysis.overall_score : job.match_score;
  const roundedScore = typeof score === "number" ? Math.round(score) : null;
  const breakdown = analysis?.breakdown as Breakdown | undefined;
  const hardReq = breakdown?.critical_constraint_failed ? plainHardRequirement(breakdown.hard_requirement_reason) : null;

  const matched = analysis?.matched_skills ?? job.matched_skills ?? [];
  const missingMust = analysis?.missing_critical_skills ?? job.missing_critical_skills ?? [];
  const missingNice = analysis?.missing_preferred_skills ?? job.missing_preferred_skills ?? [];
  const summary = analysis?.summary || job.match_summary;
  const strengths = analysis?.strengths ?? [];
  const advice = analysis?.actionable_advice ?? [];
  const mustHave = mustHaveLine(job, analysis);

  const searchLink = isSearchLink(job);
  const openLabel = searchLink ? "Find the job post" : "Open the job post";
  const extraSearch = job.search_url && job.search_url !== job.url ? job.search_url : null;
  const salary = formatSalaryRange(job.salary_min, job.salary_max, job.currency);

  const meta = [
    job.location,
    job.workplace_type,
    job.employment_type,
  ].filter(Boolean);

  const posted = timeAgo(job.posted_at);
  const added = timeAgo(job.created_at);
  const updated = minutesBetween(job.updated_at, job.created_at) > 2 ? timeAgo(job.updated_at) : null;
  const checked = minutesBetween(job.last_checked_at, job.created_at) > 2 ? timeAgo(job.last_checked_at) : null;
  const provenance = [
    sourceName(job.source),
    posted ? `Posted ${posted}` : added ? `Added ${added}` : null,
    updated ? `Updated ${updated}` : null,
    checked ? `Link checked ${checked}` : null,
    job.verification_status === "VERIFIED" ? "Verified listing" : null,
  ].filter(Boolean);

  const facts = [
    { label: "Experience", value: job.min_years_experience > 0 ? `${job.min_years_experience}+ year${job.min_years_experience === 1 ? "" : "s"}` : "No minimum listed" },
    { label: "Level", value: job.experience_level },
    { label: "Job type", value: job.employment_type },
    { label: "Education", value: job.education_requirement },
  ].filter((f) => f.value);

  const scrollToSkills = () => document.getElementById("job-skills")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const openPost = (variant: "next" | "outline") =>
    job.url ? (
      <Button variant={variant} size={variant === "next" ? "default" : "sm"} asChild>
        <a href={job.url} target="_blank" rel="noopener noreferrer">
          {openLabel}
          <ExternalLink className="h-4 w-4" />
        </a>
      </Button>
    ) : null;

  const tailor = (variant: "next" | "outline") => (
    <Button variant={variant} size={variant === "next" ? "default" : "sm"} asChild>
      <Link href={`/resume?job_id=${job.id}`}>
        <Sliders className="h-4 w-4" />
        Tailor my resume
      </Link>
    </Button>
  );

  // The one mango next step, chosen by verdict.
  let next: React.ReactNode = null;
  let nextIs: "open" | "tailor" | "gaps" | null = null;
  if (verdict === "APPLY") {
    if (job.url) {
      next = openPost("next");
      nextIs = "open";
    } else {
      next = tailor("next");
      nextIs = "tailor";
    }
  } else if (verdict === "REVIEW") {
    next = (
      <Button variant="next" onClick={scrollToSkills}>
        Check the gaps
        <ArrowDown className="h-4 w-4" />
      </Button>
    );
    nextIs = "gaps";
  } else if (verdict === "SKIP") {
    next = (
      <Button variant="next" asChild>
        <Link href="/searches">
          <SearchIcon className="h-4 w-4" />
          Find better matches
        </Link>
      </Button>
    );
  }

  const check = linkCheck && linkCheck.job_id === job.id ? linkCheckCopy(linkCheck) : null;

  return (
    <article
      key={job.id}
      aria-labelledby="job-detail-title"
      className={cn("paper animate-rise", verdict === "APPLY" && "paper-cala", verdict === "REVIEW" && "paper-mango")}
    >

      {/* Header */}
      <header className="px-5 pb-6 pt-4 sm:px-7 sm:pt-5">
        <button
          type="button"
          onClick={onBack}
          className="-ml-3 mb-2 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold text-muted-foreground hover:bg-accent hover:text-foreground xl:hidden"
        >
          <ArrowLeft className="h-4 w-4" />
          All jobs
        </button>

        <div className="flex items-start gap-3">
          <h2 id="job-detail-title" className="min-w-0 flex-1 font-display text-[1.6rem] leading-[1.15] text-foreground sm:text-[1.85rem]">
            {job.title}
          </h2>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant={job.is_saved ? "secondary" : "ghost"}
              size="sm"
              onClick={onToggleSave}
              aria-pressed={job.is_saved}
              aria-label={job.is_saved ? "Saved. Remove from saved jobs" : "Save this job"}
              className="px-3"
            >
              {job.is_saved ? (
                <BookmarkCheck className="h-[18px] w-[18px] animate-pop fill-current" />
              ) : (
                <Bookmark className="h-[18px] w-[18px]" />
              )}
              <span className="hidden sm:inline">{job.is_saved ? "Saved" : "Save"}</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onDelete}
              aria-label="Delete this job"
              className="h-9 w-9 text-muted-foreground hover:bg-melon-soft hover:text-melon-ink"
            >
              <Trash className="h-[18px] w-[18px]" />
            </Button>
          </div>
        </div>
        <p className="mt-2 text-[15px] leading-relaxed">
          <span className="font-bold text-foreground">{job.company}</span>
          {meta.length > 0 && <span className="text-muted-foreground"> · {meta.join(" · ")}</span>}
        </p>
        {salary && <p className="mt-0.5 text-[15px] font-bold text-foreground tabular">{salary}</p>}
        <p className="mt-2 text-[13px] font-semibold text-muted-foreground">{provenance.join(" · ")}</p>
      </header>

      {/* Fit: the back of the pack */}
      <section
        aria-label="Your fit"
        className="mx-5 border-y-1.5 border-foreground/10 py-6 sm:mx-7 sm:py-7"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-4 sm:gap-x-8">
          <div className="col-start-1 row-start-1 min-w-0">
            <p className="font-display text-[3.4rem] leading-[0.9] text-foreground tabular sm:text-[4.5rem]">
              <CountUp value={roundedScore} />
              <span className="ml-1 font-sans text-base font-bold text-muted-foreground">/100</span>
            </p>
            <p className="mt-1.5 text-[13px] font-bold text-muted-foreground">Fit score</p>
            <div className="mt-3">
              <VerdictChip verdict={verdict} />
            </div>
          </div>

          <FitFacts
            breakdown={analysis?.breakdown}
            score={roundedScore}
            animate
            className="col-start-2 row-start-1 self-start sm:row-span-2"
          />

          <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-1 sm:row-start-2">
            {verdict && <p className="text-[17px] font-extrabold leading-snug text-foreground">{VERDICT_LINE[verdict]}</p>}
            {mustHave && <p className="mt-1 text-[15px] text-muted-foreground">{mustHave}</p>}
          </div>

          {(summary || hardReq || analysis === null) && (
            <div className="col-span-2 max-w-[68ch] space-y-3">
              {summary && <p className="text-[15px] leading-relaxed text-foreground/85">{summary}</p>}
              {hardReq && (
                <p className="rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink">{hardReq}</p>
              )}
              {analysis === null && (
                <p className="text-[13px] text-muted-foreground">
                  We couldn't load the score breakdown just now. The score shown is from when the job was added.
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* What to do */}
      <section aria-label="What you can do" className="px-5 pt-6 sm:px-7">
        <div className="flex flex-wrap items-center gap-2">
          {next}
          {nextIs !== "open" && openPost("outline")}
          {tracked ? (
            <span
              role="status"
              className="inline-flex h-9 animate-pop items-center gap-2 rounded-full bg-cala-soft px-4 text-[13px] font-bold text-cala-ink"
            >
              <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              In my applications
            </span>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={onTrack} disabled={tracking}>
              {tracking ? <Spinner /> : <TaskAdd className="h-4 w-4" />}
              {tracking ? "Adding…" : "Add to my applications"}
            </Button>
          )}
          {nextIs !== "tailor" && tailor("outline")}
          <Button type="button" variant="outline" size="sm" onClick={() => openCoverLetterStudio({ job, tab: "job" })}>
            <Mail className="h-4 w-4" />
            Write a cover letter
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/prep?job_id=${job.id}`}>
              <GraduationCap className="h-4 w-4" />
              Prepare for the interview
            </Link>
          </Button>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={onVerify} disabled={verifying} className="-ml-2 px-3">
            {verifying ? <Spinner /> : <Refresh className="h-4 w-4" />}
            {verifying ? "Checking…" : "Check if it's still open"}
          </Button>
          {extraSearch && (
            <Button variant="ghost" size="sm" asChild className="px-3">
              <a href={extraSearch} target="_blank" rel="noopener noreferrer">
                <SearchIcon className="h-4 w-4" />
                Search for this job
              </a>
            </Button>
          )}
        </div>

        {check && (
          <p role="status" className={cn("mt-2 animate-pop rounded-xl px-4 py-3 text-sm font-semibold", NOTE_TONE[check.tone])}>
            {check.text}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-2 rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink">
            {error}
          </p>
        )}
      </section>

      {/* Why: strengths and tips from the analysis */}
      <section aria-label="Why this score" className="px-5 py-6 sm:px-7">
        {analysis === undefined ? (
          <p className="flex items-center gap-2 text-[13px] font-semibold text-muted-foreground" role="status">
            <Spinner /> Loading the details behind your score…
          </p>
        ) : strengths.length || advice.length ? (
          <div className="grid animate-rise gap-6 sm:grid-cols-2">
            {strengths.length > 0 && (
              <div>
                <h3 className="text-[15px] font-extrabold text-foreground">In your favour</h3>
                <ul className="mt-2 space-y-2">
                  {strengths.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[15px] leading-relaxed text-muted-foreground">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-cala-ink" strokeWidth={2.5} aria-hidden="true" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {advice.length > 0 && (
              <div>
                <h3 className="text-[15px] font-extrabold text-foreground">Tips for this job</h3>
                <ul className="mt-2 space-y-2">
                  {advice.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[15px] leading-relaxed text-muted-foreground">
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </section>

      {/* Skills */}
      <section
        id="job-skills"
        aria-labelledby="job-skills-title"
        className="mx-5 scroll-mt-24 border-t-1.5 border-foreground/10 py-7 sm:mx-7"
      >
        <h3 id="job-skills-title" className="font-display text-xl text-foreground">
          Skills
        </h3>
        <div className="mt-4 space-y-5">
          <SkillGroup
            title="You have"
            items={matched}
            tone="cala"
            empty="None of your profile skills matched this job yet."
          />
          <SkillGroup
            title="Missing must-haves"
            items={missingMust}
            tone="melon"
            empty="None. You have every must-have skill this job lists."
          />
          {missingNice.length > 0 && <SkillGroup title="Nice-to-haves you don't have yet" items={missingNice} tone="muted" />}
          {(missingMust.length > 0 || missingNice.length > 0) && (
            <p className="text-[13px] text-muted-foreground">
              Already have one of these?{" "}
              <Link href="/profile" className="font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4">
                Add it to your profile
              </Link>{" "}
              and the score updates.
            </p>
          )}
        </div>
      </section>

      {/* The post itself */}
      <section aria-labelledby="job-about-title" className="mx-5 border-t-1.5 border-foreground/10 py-7 sm:mx-7">
        <h3 id="job-about-title" className="font-display text-xl text-foreground">
          About the job
        </h3>
        <div className="mt-4 max-w-[68ch] space-y-6 text-[15px] leading-relaxed">
          {job.summary && <p className="text-foreground/85">{job.summary}</p>}

          {facts.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="min-w-0">
                  <dt className="text-[13px] font-semibold text-muted-foreground">{f.label}</dt>
                  <dd className="font-bold text-foreground">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {job.responsibilities?.length > 0 && (
            <div>
              <h4 className="font-extrabold text-foreground">What you'll do</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-foreground/85 marker:text-muted-foreground">
                {job.responsibilities.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {job.benefits?.length > 0 && (
            <div>
              <h4 className="font-extrabold text-foreground">Benefits</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-foreground/85 marker:text-muted-foreground">
                {job.benefits.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          )}

          {job.raw_description && (
            <details className="group">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4 [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Show the full job description</span>
                <span className="hidden group-open:inline">Hide the full job description</span>
                <ArrowDown className="h-4 w-4 transition-transform duration-200 ease-out-expo group-open:rotate-180" />
              </summary>
              <p className="mt-3 whitespace-pre-line text-muted-foreground">{job.raw_description}</p>
            </details>
          )}
        </div>
      </section>
    </article>
  );
};
