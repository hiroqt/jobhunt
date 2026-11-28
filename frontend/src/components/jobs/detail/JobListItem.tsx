import React from "react";
import { BookmarkCheck01Icon as BookmarkCheck } from "hugeicons-react";
import { Job } from "@/types";
import { VerdictChip } from "@/components/brand/VerdictChip";
import { sourceName } from "@/lib/sources";
import { cn } from "@/lib/utils";
import { linkNote } from "./format";

interface JobListItemProps {
  job: Job;
  selected: boolean;
  onSelect: () => void;
}

/** One compact pack in the job list: what it is, the verdict and the score. */
export const JobListItem: React.FC<JobListItemProps> = ({ job, selected, onSelect }) => {
  const meta = [job.company, job.location, job.workplace_type].filter(Boolean).join(" · ");
  const note = linkNote(job);
  const score = typeof job.match_score === "number" ? Math.round(job.match_score) : null;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "paper paper-lift grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-3 p-3.5 text-left sm:p-4",
        job.recommendation === "APPLY" && "paper-cala",
        job.recommendation === "REVIEW" && "paper-mango",
        selected && "paper-selected"
      )}
    >
      <span className="min-w-0">
        <span className="block text-[15px] font-extrabold leading-snug text-foreground line-clamp-2">{job.title}</span>
        <span className="mt-0.5 block truncate text-[13px] font-semibold text-muted-foreground">{meta}</span>
      </span>

      <span className="pt-0.5 text-right font-display text-[1.75rem] leading-none text-foreground tabular">
        {score ?? "–"}
        <span className="sr-only"> out of 100 fit score</span>
      </span>

      <span className="col-span-2 mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-semibold text-muted-foreground">
        <VerdictChip verdict={job.recommendation} size="sm" />
        <span>{sourceName(job.source)}</span>
        {job.is_saved && (
          <span className="inline-flex items-center gap-1 font-bold text-foreground">
            <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Saved
          </span>
        )}
        {note && <span className="font-bold text-melon-ink">{note}</span>}
      </span>
    </button>
  );
};
