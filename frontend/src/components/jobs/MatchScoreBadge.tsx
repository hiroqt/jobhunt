import React from "react";
import { VerdictChip, Verdict } from "@/components/brand/VerdictChip";
import { cn } from "@/lib/utils";

interface MatchScoreBadgeProps {
  score?: number;
  recommendation?: "APPLY" | "REVIEW" | "SKIP" | string;
  size?: "sm" | "md" | "lg";
  showScore?: boolean;
  className?: string;
}

/** The backend's verdict when it sent one; otherwise read it off the score (75+ apply, 60+ review). */
function toVerdict(recommendation: string | undefined, score: number): Verdict {
  const rec = (recommendation || "").toUpperCase();
  if (rec === "APPLY" || rec === "REVIEW" || rec === "SKIP") return rec;
  if (score >= 75) return "APPLY";
  if (score >= 60) return "REVIEW";
  return "SKIP";
}

const SCORE_SIZE = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-[1.75rem]",
};

/** Verdict chip plus the fit score numeral. A thin wrapper so every screen shows the verdict the same way. */
export const MatchScoreBadge: React.FC<MatchScoreBadgeProps> = ({
  score = 0,
  recommendation,
  size = "md",
  showScore = true,
  className,
}) => {
  const verdict = toVerdict(recommendation, score);
  const hasScore = showScore && typeof score === "number" && score > 0;

  return (
    <span className={cn("inline-flex select-none items-center gap-2", className)}>
      <VerdictChip verdict={verdict} size={size === "sm" ? "sm" : "md"} />
      {hasScore && (
        <span className={cn("font-display leading-none text-foreground tabular", SCORE_SIZE[size])}>
          {Math.round(score)}
          <span className="ml-0.5 font-sans text-xs font-bold text-muted-foreground">/100</span>
          <span className="sr-only"> fit score</span>
        </span>
      )}
    </span>
  );
};
