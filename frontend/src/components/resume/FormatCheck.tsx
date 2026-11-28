"use client";

import React from "react";
import { Tick02Icon as Check } from "hugeicons-react";
import { cn } from "@/lib/utils";

export interface ContentCheck {
  id: string;
  label: string;
  done: boolean;
  /** What to do when it isn't done yet. */
  hint: string;
}

/** Facts about how the resume layout is built. Each one is true of the template, always. */
const LAYOUT_FACTS = [
  {
    label: "One column, top to bottom",
    body: "No tables, text boxes, or side columns, so applicant tracking systems read it in order.",
  },
  {
    label: "Standard section headings",
    body: "Education, Work experience, Skills and so on. You can rename them, but plain names are easiest to read.",
  },
  {
    label: "Black text on white",
    body: "No colours, photos, or icons. Download PDF opens your browser's print window: choose Save as PDF and the text stays selectable.",
  },
  {
    label: "US Letter page",
    body: "8.5 × 11 in. Aim for one page, and trim older bullets if it runs over.",
  },
];

const Mark: React.FC<{ done: boolean }> = ({ done }) => (
  <span
    aria-hidden="true"
    className={cn(
      "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full",
      done ? "bg-cala text-[hsl(96_70%_12%)]" : "ring-2 ring-inset ring-input"
    )}
  >
    {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
  </span>
);

export const FormatCheck: React.FC<{ checks: ContentCheck[] }> = ({ checks }) => {
  const doneCount = checks.filter((c) => c.done).length;
  return (
    <section aria-labelledby="format-title" className="paper rounded-pack p-5 sm:p-6">
      <h3 id="format-title" className="font-display text-lg leading-tight text-foreground">
        Format check
      </h3>
      <p className="mt-1.5 max-w-prose text-[15px] leading-relaxed text-muted-foreground">
        How this layout is built, plus a quick look at what you&apos;ve filled in.
      </p>

      <h4 className="mt-6 text-[15px] font-extrabold text-foreground">Built into the layout</h4>
      <ul className="mt-3 space-y-3.5">
        {LAYOUT_FACTS.map((f) => (
          <li key={f.label} className="flex gap-3">
            <Mark done />
            <div>
              <p className="text-[15px] font-bold text-foreground">{f.label}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-7 flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-[15px] font-extrabold text-foreground">Your content</h4>
        <p className="text-[13px] font-semibold text-muted-foreground">
          <span className="tabular">{doneCount}</span> of <span className="tabular">{checks.length}</span> done
        </p>
      </div>
      <ul className="mt-3 space-y-3.5">
        {checks.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Mark done={c.done} />
            <div>
              <p className="text-[15px] font-bold text-foreground">
                {c.label}
                <span className="sr-only">{c.done ? ": done" : ": not yet"}</span>
              </p>
              {!c.done && <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{c.hint}</p>}
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-6 rounded-xl bg-secondary px-4 py-3 text-[13px] leading-relaxed text-foreground">
        No tool can promise an ATS pass. Using the job&apos;s own words for skills you really have helps most.
      </p>
    </section>
  );
};
