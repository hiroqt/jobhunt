"use client";

import React from "react";
import { Add01Icon as Plus, Target01Icon as Target } from "hugeicons-react";
import { Job } from "@/types";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/brand/Spinner";
import { VerdictChip } from "@/components/brand/VerdictChip";
import { openAddJob } from "@/lib/events";
import { sourceName } from "@/lib/sources";
import { cn } from "@/lib/utils";

export interface MatchResult {
  jobId: string;
  /** Skills from the job's matched list that were newly added to the resume. */
  added: string[];
  /** Skills category the new skills went into. */
  category: string;
  /** How many skills the job matched against the profile in total. */
  matchedCount: number;
}

const NONE = "__none__";

function list(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export const MatchPanel: React.FC<{
  jobs: Job[];
  loading: boolean;
  selectedJob: Job | null;
  onSelect: (jobId: string) => void;
  onMatch: () => void;
  isMatching: boolean;
  matchIsNext: boolean;
  result: MatchResult | null;
  skillsHidden: boolean;
  className?: string;
}> = ({ jobs, loading, selectedJob, onSelect, onMatch, isMatching, matchIsNext, result, skillsHidden, className }) => {
  const mustHave = selectedJob?.missing_critical_skills ?? [];
  const niceToHave = selectedJob?.missing_preferred_skills ?? [];
  const hasGaps = !!selectedJob && mustHave.length + niceToHave.length > 0;
  const noJobs = !loading && jobs.length === 0;

  return (
    <section
      aria-labelledby="match-title"
      className={cn("paper rounded-pack p-5 sm:p-6", className)}
    >
      <div className={cn("grid gap-6", hasGaps && "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-8")}>
        <div className="min-w-0 space-y-4">
          <div>
            <h2 id="match-title" className="font-display text-xl leading-tight text-foreground">
              Match to a job
            </h2>
            <p className="mt-1.5 max-w-prose text-[15px] leading-relaxed text-muted-foreground">
              Pick a saved job. Match keywords adds the skills you already share with it and sets your headline to the job
              title.
            </p>
          </div>

          {noJobs ? (
            <div className="paper-slip paper-mango flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[15px] text-foreground">No saved jobs yet. Add one, then come back to match your resume to it.</p>
              <Button type="button" variant="outline" size="sm" onClick={openAddJob} className="self-start sm:self-auto">
                <Plus className="h-4 w-4" /> Add a job
              </Button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="target-job" className="text-[13px] font-bold text-foreground">
                Target job
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Select
                  value={loading && jobs.length === 0 ? "" : selectedJob?.id ?? NONE}
                  onValueChange={(v) => onSelect(v === NONE ? "" : v)}
                  disabled={loading && jobs.length === 0}
                >
                  <SelectTrigger id="target-job" className="min-w-0 text-left sm:max-w-md">
                    <SelectValue placeholder="Loading your jobs…" />
                  </SelectTrigger>
                  <SelectContent className="max-w-[calc(100vw-2rem)]">
                    <SelectItem value={NONE}>No target job (general resume)</SelectItem>
                    {jobs.map((j) => (
                      <SelectItem key={j.id} value={j.id}>
                        {j.title} · {j.company}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedJob && (
                  <Button
                    type="button"
                    variant={matchIsNext ? "next" : "outline"}
                    onClick={onMatch}
                    disabled={isMatching}
                    className="shrink-0"
                  >
                    {isMatching ? <Spinner /> : <Target className="h-4 w-4" />}
                    {isMatching ? "Matching…" : "Match keywords"}
                  </Button>
                )}
              </div>
            </div>
          )}

          {selectedJob && (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted-foreground">
              {selectedJob.recommendation && <VerdictChip verdict={selectedJob.recommendation} size="sm" />}
              {typeof selectedJob.match_score === "number" && (
                <span>
                  Fit score <span className="font-bold text-foreground tabular">{Math.round(selectedJob.match_score)}</span>
                </span>
              )}
              <span>{sourceName(selectedJob.source)}</span>
            </p>
          )}

          {result && (
            <p
              role="status"
              className={cn(
                "animate-pop rounded-xl px-4 py-3 text-[15px] font-semibold leading-relaxed",
                result.added.length > 0 ? "bg-cala-soft text-cala-ink" : "bg-secondary text-foreground"
              )}
            >
              {result.added.length > 0
                ? `Added ${result.added.length} skill${result.added.length === 1 ? "" : "s"} you already have to “${result.category}”: ${list(result.added)}.`
                : result.matchedCount > 0
                ? "Your resume already lists every skill you share with this job."
                : "Your profile doesn't share any of this job's listed skills yet, so no skills were added."}{" "}
              Headline set to the job title.
              {result.added.length > 0 && skillsHidden && " Your skills section is hidden, so switch it on to show them."}
            </p>
          )}
        </div>

        {hasGaps && (
          <div className="paper-slip paper-melon min-w-0 self-start p-4 sm:p-5">
            <h3 className="text-[15px] font-extrabold text-foreground">Gaps to work on</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              This job asks for these, and your profile doesn&apos;t show them. They aren&apos;t added to your resume.{" "}
              <span className="font-bold text-foreground">Only add these if you really have them.</span>
            </p>
            {mustHave.length > 0 && (
              <div className="mt-3.5">
                <p className="text-[13px] font-bold text-foreground">Must-have</p>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {mustHave.map((s) => (
                    <li key={s} className="rounded-full bg-melon-soft px-2.5 py-0.5 text-[13px] font-semibold text-melon-ink">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {niceToHave.length > 0 && (
              <div className="mt-3.5">
                <p className="text-[13px] font-bold text-foreground">Nice to have</p>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {niceToHave.map((s) => (
                    <li
                      key={s}
                      className="rounded-full border-1.5 border-border bg-card px-2.5 py-0.5 text-[13px] font-semibold text-foreground"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
