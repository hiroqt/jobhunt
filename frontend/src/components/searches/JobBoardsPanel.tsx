"use client";

import React from "react";
import { SourceInfo } from "@/types";
import { sourceName } from "@/lib/sources";
import { cn } from "@/lib/utils";
import { plural } from "./format";

const STATUS: Record<SourceInfo["status"], { word: string; dot: string }> = {
  HEALTHY: { word: "Working", dot: "bg-cala" },
  DEGRADED: { word: "Having trouble", dot: "bg-mango" },
  UNAVAILABLE: { word: "Unavailable", dot: "bg-melon" },
};

/** A quiet list of the job boards searches can use and whether each one is answering. */
export const JobBoardsPanel: React.FC<{ sources: SourceInfo[]; loading?: boolean; failed?: boolean; className?: string }> = ({
  sources,
  loading,
  failed,
  className,
}) => {
  const troubled = sources.filter((s) => s.status !== "HEALTHY").length;

  return (
    <section aria-labelledby="boards-title" className={cn("paper rounded-pack p-5", className)}>
      <h2 id="boards-title" className="font-display text-lg text-foreground">
        Job boards
      </h2>
      <p className="mt-0.5 text-[13px] text-muted-foreground tabular">
        {loading
          ? "Checking the job boards…"
          : failed
          ? "We couldn't check the job boards just now."
          : `${plural(sources.length, "job board")} connected${troubled ? `, ${troubled} having trouble` : ""}`}
      </p>

      {loading ? (
        <ul className="mt-3 space-y-2.5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="h-5 animate-pulse rounded-full bg-muted" />
          ))}
        </ul>
      ) : (
        sources.length > 0 && (
          <ul className="mt-3 divide-y divide-border">
            {sources.map((src) => {
              const st = STATUS[src.status] ?? STATUS.UNAVAILABLE;
              return (
                <li key={src.source_name} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 truncate font-semibold text-foreground">{sourceName(src.source_name)}</span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
                    <span className={cn("h-2 w-2 rounded-full", st.dot)} aria-hidden="true" />
                    {st.word}
                  </span>
                </li>
              );
            })}
          </ul>
        )
      )}
    </section>
  );
};
