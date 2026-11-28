"use client";

import React, { useEffect, useState } from "react";
import { Tick02Icon as Check } from "hugeicons-react";
import { Mascot, MascotState } from "@/components/brand/Mascot";
import { cn } from "@/lib/utils";

export const PROVIDER_LABELS: Record<string, string> = {
  openrouter: "Nemotron 3 Ultra (OpenRouter)",
  "nemotron-light": "Nemotron 3.5 (OpenRouter)",
  gemini: "Google Gemini",
  nvidia: "NVIDIA NIM",
  glm: "Zhipu GLM",
  groq: "Groq",
  fallback: "free offline engine",
};

interface AiWorkingProps {
  title: string;
  steps: string[];
  mascot?: MascotState;
  /** Small grey line under the steps, e.g. which engine is working. */
  context?: string;
  /** Roughly how long each step takes, used only to pace the list. */
  stepMs?: number;
  variant?: "full" | "compact";
  className?: string;
}

/**
 * The shared "AI is working" state: the mascot acting out the task plus a live
 * list of steps. Steps advance on a gentle clock but the last one never ticks on
 * its own: the list only finishes when the real work does (the caller unmounts).
 */
export const AiWorking: React.FC<AiWorkingProps> = ({
  title,
  steps,
  mascot = "thinking",
  context,
  stepMs = 2600,
  variant = "full",
  className,
}) => {
  const [active, setActive] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const tick = setInterval(() => {
      const secs = (Date.now() - started) / 1000;
      setElapsed(Math.floor(secs));
      setActive(Math.min(steps.length - 1, Math.floor((secs * 1000) / stepMs)));
    }, 250);
    return () => clearInterval(tick);
  }, [steps.length, stepMs]);

  const pct = Math.min(92, ((active + 0.55) / steps.length) * 100);
  const slow = elapsed >= 18;
  const compact = variant === "compact";

  return (
    <div
      className={cn(
        "flex w-full items-center",
        compact ? "flex-row gap-5 py-4" : "flex-col gap-6 py-10 text-center sm:flex-row sm:justify-center sm:text-left sm:gap-10",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <Mascot state={mascot} size={compact ? 84 : 150} className={cn(!compact && "mx-auto sm:mx-0")} />

      <div className={cn("w-full min-w-0", !compact && "max-w-md")}>
        <p className={cn("font-display text-foreground", compact ? "pr-10 text-lg leading-snug" : "text-2xl sm:text-[1.7rem] leading-tight")}>
          {title}
        </p>

        <div className="relative mt-3 h-2.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div
            className="progress-sheen relative h-full overflow-hidden rounded-full bg-cala transition-[width] duration-700 ease-out-expo"
            style={{ width: `${pct}%` }}
          />
        </div>

        <ol className={cn("mt-4 space-y-2 text-left", compact && "space-y-1.5")}>
          {steps.map((step, i) => {
            const done = i < active;
            const current = i === active;
            return (
              <li
                key={step}
                className={cn(
                  "flex items-center gap-2.5 text-sm transition-colors duration-300",
                  done && "text-muted-foreground",
                  current && "font-bold text-foreground",
                  !done && !current && "text-muted-foreground/60"
                )}
                aria-current={current ? "step" : undefined}
              >
                <span
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full",
                    done && "animate-pop bg-cala text-[hsl(96_70%_12%)]",
                    current && "ring-2 ring-inset ring-mango",
                    !done && !current && "ring-1.5 ring-inset ring-border"
                  )}
                >
                  {done ? (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  ) : current ? (
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mango" />
                  ) : null}
                </span>
                <span className="min-w-0">{step}</span>
              </li>
            );
          })}
        </ol>

        <p className="mt-4 text-xs text-muted-foreground tabular">
          {slow
            ? "Free AI models can take up to 30 seconds. Still working on it."
            : context
            ? context
            : "This usually takes 5 to 20 seconds."}
          <span className="ml-2 text-muted-foreground/70">{elapsed}s</span>
        </p>
      </div>
    </div>
  );
};
