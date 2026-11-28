import React from "react";
import Link from "next/link";
import { Job, MatchBreakdown } from "@/types";
import { FitFacts } from "@/components/brand/FitFacts";
import { VerdictChip } from "@/components/brand/VerdictChip";
import { cn } from "@/lib/utils";

interface MatchPackProps {
  job: Job;
  breakdown?: MatchBreakdown | null;
}

/** One job, packaged: what it is, the verdict, the score, and its Fit Facts. */
export const MatchPack: React.FC<MatchPackProps> = ({ job, breakdown }) => {
  const meta = [job.company, job.location, job.workplace_type].filter(Boolean).join(" · ");
  return (
    <Link
      href={`/jobs?job=${job.id}`}
      className={cn(
        "paper paper-lift group grid grid-cols-[1fr_auto] gap-4 p-4 sm:p-5",
        job.recommendation === "APPLY" && "paper-cala",
        job.recommendation === "REVIEW" && "paper-mango"
      )}
    >
      <div className="flex min-w-0 flex-col">
        <h3 className="text-[17px] font-extrabold leading-snug text-foreground line-clamp-2 group-hover:underline group-hover:decoration-mango group-hover:decoration-2 group-hover:underline-offset-4">
          {job.title}
        </h3>
        <p className="mt-1 text-[13px] font-semibold text-muted-foreground line-clamp-2">{meta}</p>
        <div className="mt-3">
          <VerdictChip verdict={job.recommendation} />
        </div>
        <p className="mt-auto pt-4 font-display text-[2.6rem] leading-none text-foreground tabular">
          {typeof job.match_score === "number" ? Math.round(job.match_score) : "–"}
          <span className="ml-1 font-sans text-sm font-bold text-muted-foreground">/100</span>
        </p>
      </div>
      <FitFacts breakdown={breakdown} score={job.match_score} hideTotal className="self-start" />
    </Link>
  );
};
