import React from "react";
import { cn } from "@/lib/utils";

export type Verdict = "APPLY" | "REVIEW" | "SKIP";

const COPY: Record<Verdict, { label: string; hint: string; className: string }> = {
  APPLY: {
    label: "Apply",
    hint: "Strong fit. Worth applying.",
    className: "bg-cala text-[hsl(96_70%_12%)]",
  },
  REVIEW: {
    label: "Review",
    hint: "Decent fit. Check the gaps first.",
    className: "bg-mango-soft text-mango-ink ring-2 ring-inset ring-mango dark:text-mango",
  },
  SKIP: {
    label: "Skip",
    hint: "Weak fit. Probably not worth it.",
    className: "bg-transparent text-muted-foreground ring-2 ring-inset ring-border",
  },
};

/** Solid, half and outline marks so the verdict reads without colour. */
const Mark: React.FC<{ verdict: Verdict }> = ({ verdict }) => (
  <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
    {verdict === "APPLY" && <circle cx="6" cy="6" r="5" fill="currentColor" />}
    {verdict === "REVIEW" && (
      <>
        <circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 1.75a4.25 4.25 0 0 1 0 8.5z" fill="currentColor" />
      </>
    )}
    {verdict === "SKIP" && <circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" strokeWidth="1.5" />}
  </svg>
);

interface VerdictChipProps {
  verdict?: Verdict | null;
  className?: string;
  size?: "sm" | "md";
}

export const VerdictChip: React.FC<VerdictChipProps> = ({ verdict, className, size = "md" }) => {
  if (!verdict || !COPY[verdict]) return null;
  const v = COPY[verdict];
  return (
    <span
      title={v.hint}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-extrabold uppercase tracking-[0.08em]",
        size === "sm" ? "px-2 py-0.5 text-[10.5px]" : "px-2.5 py-1 text-[11.5px]",
        v.className,
        className
      )}
    >
      <Mark verdict={verdict} />
      {v.label}
      <span className="sr-only">: {v.hint}</span>
    </span>
  );
};
