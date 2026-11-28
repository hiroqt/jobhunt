"use client";

import React from "react";
import Link from "next/link";
import {
  Clock01Icon as Clock,
  Delete02Icon as Trash,
  Layers01Icon as History,
  PlayIcon as Play,
  ArrowRight01Icon as ArrowRight,
} from "hugeicons-react";
import { JobSearch } from "@/types";
import { sourceName } from "@/lib/sources";
import { cn, formatSalaryRange } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/brand/Spinner";
import { ALL_SOURCE_IDS, formatWhen, frequencyLabel, plural, runStatus, workplaceLabel } from "./format";

interface SearchPackProps {
  search: JobSearch;
  /** This card's run button is the page's one next step. */
  isNext?: boolean;
  isRunning?: boolean;
  /** Another search is running; only one run at a time keeps results unambiguous. */
  anyRunning?: boolean;
  isNew?: boolean;
  onRun: () => void;
  onHistory: () => void;
  onDelete: () => void;
}

/** One saved search: what it looks for, where, which boards, and how the last run went. */
export const SearchPack: React.FC<SearchPackProps> = ({ search, isNext, isRunning, anyRunning, isNew, onRun, onHistory, onDelete }) => {
  const latest = search.executions?.[0];
  const where = [search.locations?.join(", "), search.remote_types?.map(workplaceLabel).join(", ")].filter(Boolean).join(" · ");
  const pay =
    search.salary_min || search.salary_max ? formatSalaryRange(search.salary_min, search.salary_max, search.currency) : "Any pay";
  const allBoards = ALL_SOURCE_IDS.every((id) => search.sources.includes(id));
  const boards = allBoards ? `All ${search.sources.length} job boards` : search.sources.map(sourceName).join(", ");
  const status = latest ? runStatus(latest.status) : null;

  return (
    <article
      id={`search-${search.id}`}
      aria-labelledby={`search-${search.id}-name`}
      className={cn("scroll-mt-24 paper rounded-pack", isNew && "animate-rise")}
    >
      <div className="space-y-5 p-5 sm:p-6">
        <header className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 id={`search-${search.id}-name`} className="text-lg font-extrabold leading-snug text-foreground">
              {search.name}
            </h3>
            {!search.enabled && <Badge variant="muted">Paused</Badge>}
          </div>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
            <Clock className="h-4 w-4" aria-hidden="true" />
            {frequencyLabel(search.schedule_frequency)}
          </p>
        </header>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-[15px] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1.4fr)]">
          <div className="min-w-0">
            <dt className="text-[13px] font-bold text-muted-foreground">Keywords</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {search.keywords.length ? (
                search.keywords.map((kw) => (
                  <span key={kw} className="rounded-full bg-secondary px-2.5 py-0.5 text-[13px] font-semibold text-foreground">
                    {kw}
                  </span>
                ))
              ) : (
                <span className="text-muted-foreground">None</span>
              )}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[13px] font-bold text-muted-foreground">Where</dt>
            <dd className="mt-1 font-semibold text-foreground">{where || "Anywhere"}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[13px] font-bold text-muted-foreground">Pay</dt>
            <dd className="mt-1 font-semibold text-foreground tabular">{pay}</dd>
          </div>
          <div className="col-span-2 min-w-0 lg:col-span-1">
            <dt className="text-[13px] font-bold text-muted-foreground">Job boards</dt>
            <dd className="mt-1 text-foreground">{boards}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-3 border-t-1.5 border-border px-5 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
        <div className="min-w-0 flex-1 text-[13px] text-muted-foreground" aria-live="polite">
          {latest ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                Last run {formatWhen(latest.started_at)}:{" "}
                <span className="font-bold text-foreground tabular">{plural(latest.jobs_normalized, "new job")}</span>
                {latest.jobs_deduplicated > 0 && <span className="tabular">, {latest.jobs_deduplicated} already in your list</span>}
              </span>
              {status && latest.status !== "COMPLETED" && <Badge variant={status.variant}>{status.label}</Badge>}
              {latest.jobs_normalized > 0 && (
                <Link
                  href={`/jobs?search_id=${search.id}`}
                  className="inline-flex items-center gap-0.5 font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4"
                >
                  See them <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          ) : (
            <p>{isNext ? "Not run yet. Run it to check the job boards and score every job." : "Not run yet."}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            aria-label={`Delete ${search.name}`}
            title="Delete search"
            className="text-muted-foreground hover:bg-melon-soft hover:text-melon-ink"
          >
            <Trash className="h-[18px] w-[18px]" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onHistory}>
            <History className="h-4 w-4" />
            History
          </Button>
          <Button variant={isNext ? "next" : "default"} size="sm" onClick={onRun} disabled={isRunning || anyRunning} className="ml-auto sm:ml-1">
            {isRunning ? (
              <>
                <Spinner />
                Searching…
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Find jobs now
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
};
