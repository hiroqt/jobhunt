import React from "react";
import { MatchBreakdown } from "@/types";
import { CountUp } from "@/components/motion/CountUp";
import { cn } from "@/lib/utils";

/** The label prints top to bottom: each row ticks up a beat after the one above. */
const ROW_BEAT = 0.045;
const ROW_DURATION = 0.42;

/**
 * The fit score printed like a nutrition-facts panel.
 * Rows are always the same, in the same order, at the same size, so two jobs
 * can be compared at a glance. Weights mirror backend/app/matching/scorer.py.
 */
export const FIT_ROWS: { key: keyof MatchBreakdown; label: string; weight: number }[] = [
  { key: "technical_skills_score", label: "Skills", weight: 35 },
  { key: "role_compatibility_score", label: "Role", weight: 25 },
  { key: "experience_score", label: "Experience", weight: 15 },
  { key: "education_score", label: "Education", weight: 10 },
  { key: "location_score", label: "Location", weight: 10 },
  { key: "other_score", label: "Salary & other", weight: 5 },
];

interface FitFactsProps {
  breakdown?: MatchBreakdown | null;
  score?: number | null;
  className?: string;
  /** Hide the total row when the score is shown big elsewhere. */
  hideTotal?: boolean;
  /** Tick the numbers in when they arrive (the one job being read), instead of showing them still. */
  animate?: boolean;
}

export const FitFacts: React.FC<FitFactsProps> = ({ breakdown, score, className, hideTotal, animate }) => {
  const num = (value: number | null | undefined, delay: number) =>
    animate ? (
      <CountUp value={value} duration={ROW_DURATION} delay={delay} />
    ) : typeof value === "number" && Number.isFinite(value) ? (
      Math.round(value)
    ) : (
      "–"
    );

  return (
    <figure
      className={cn(
        // One fixed size everywhere, so any two labels compare at a glance (direction contract).
        "w-[10rem] shrink-0 rounded-md border-[2.5px] border-foreground bg-card px-2.5 pb-1.5 pt-1.5 text-foreground tabular",
        className
      )}
      aria-label="Fit Facts: how your score is made"
    >
      <figcaption className="border-b-[6px] border-foreground pb-0.5 text-[15px] font-black leading-tight tracking-tight">
        Fit Facts
      </figcaption>
      <dl className="text-[12px] leading-[1.45]">
        {FIT_ROWS.map((row, i) => {
          const raw = breakdown ? Number(breakdown[row.key]) : NaN;
          const points = Number.isFinite(raw) ? Math.round((raw * row.weight) / 100) : null;
          return (
            <div key={row.key} className="flex justify-between gap-3 border-b border-foreground/80 py-px last:border-b-0">
              <dt>{row.label}</dt>
              <dd className="font-extrabold">
                {num(points, i * ROW_BEAT)}
                <span className="font-medium text-muted-foreground">/{row.weight}</span>
              </dd>
            </div>
          );
        })}
      </dl>
      {!hideTotal && (
        <div className="mt-0.5 flex justify-between border-t-[4px] border-foreground pt-0.5 text-[13px] font-black">
          <span>Total fit</span>
          <span>
            {num(score, FIT_ROWS.length * ROW_BEAT)}
            /100
          </span>
        </div>
      )}
    </figure>
  );
};
