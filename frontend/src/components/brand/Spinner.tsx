import React from "react";
import { cn } from "@/lib/utils";

/**
 * Short-wait indicator for buttons and inline saves: Sakto's three thinking dots.
 * Long AI waits use <AiWorking> instead.
 */
export const Spinner: React.FC<{ className?: string }> = ({ className }) => (
  <span className={cn("inline-flex items-center gap-[3px]", className)} aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="h-[5px] w-[5px] rounded-full bg-current motion-safe:animate-[mascot-dot_1s_ease-in-out_infinite]"
        style={{ animationDelay: `${i * 0.15}s` }}
      />
    ))}
  </span>
);
