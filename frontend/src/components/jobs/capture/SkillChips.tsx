import React from "react";
import { Tick02Icon as Check, Cancel01Icon as X } from "hugeicons-react";
import { cn } from "@/lib/utils";

/** Skills as small capsules: calamansi for ones you have, watermelon for gaps. */
export const SkillChips: React.FC<{
  skills: string[];
  tone: "have" | "missing";
  className?: string;
  label?: string;
}> = ({ skills, tone, className, label }) => (
  <ul className={cn("flex flex-wrap gap-1.5", className)} aria-label={label}>
    {skills.map((s) => (
      <li
        key={s}
        className={cn(
          "inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold",
          tone === "have" ? "bg-cala-soft text-cala-ink" : "bg-melon-soft text-melon-ink"
        )}
      >
        {tone === "have" ? (
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
        )}
        <span className="min-w-0 break-words">{s}</span>
      </li>
    ))}
  </ul>
);
