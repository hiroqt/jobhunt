import React from "react";
import { cn } from "@/lib/utils";

export interface CapsuleOption<T extends string> {
  value: T;
  label: string;
  /** Short extra text inside the capsule, e.g. "~200 words". */
  note?: string;
}

/** A single-choice row of capsules, built on real radio inputs. */
export function ChoiceCapsules<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  hint,
  hintId,
}: {
  name: string;
  legend: string;
  options: CapsuleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  hint?: React.ReactNode;
  hintId?: string;
}) {
  return (
    <fieldset className="min-w-0 space-y-2.5" aria-describedby={hint ? hintId : undefined}>
      <legend className="text-sm font-bold text-foreground">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={cn(
                "inline-flex h-10 cursor-pointer select-none items-center gap-1.5 rounded-full border-1.5 px-4 text-sm font-bold transition-colors duration-200 ease-out-expo has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
                on
                  ? "border-foreground bg-primary text-primary-foreground"
                  : "border-input bg-card text-foreground hover:border-foreground/30"
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={on}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {o.label}
              {o.note && (
                <span className={cn("font-semibold tabular", on ? "text-primary-foreground/75" : "text-muted-foreground")}>
                  {o.note}
                </span>
              )}
            </label>
          );
        })}
      </div>
      {hint && (
        <p id={hintId} className="text-[13px] text-muted-foreground" aria-live="polite">
          {hint}
        </p>
      )}
    </fieldset>
  );
}
