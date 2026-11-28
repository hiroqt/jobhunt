"use client";

import React, { useRef, useState } from "react";
import { Notification01Icon as Bell } from "hugeicons-react";
import { cn } from "@/lib/utils";

const SECTION = "px-4 sm:px-6 lg:px-16";
const KICKER = "text-[13px] font-bold uppercase tracking-[0.08em] text-muted-foreground";

function ResumePanel() {
  return (
    <div>
      <p className={KICKER}>Your resume, matched to Marketing Associate</p>
      <p className="mt-4 text-[17px] leading-[1.9] text-foreground">
        Customer Service · Excel · Communication ·{" "}
        <mark className="rounded-md bg-cala-soft px-1.5 py-0.5 font-bold text-cala-ink">Canva</mark> ·{" "}
        <mark className="rounded-md bg-cala-soft px-1.5 py-0.5 font-bold text-cala-ink">Copywriting</mark>
      </p>
      <p className="mt-2 text-[14px] text-muted-foreground">
        Highlighted: skills you already have that this job asks for.
      </p>
      <p className={cn(KICKER, "mt-9")}>Gaps to work on</p>
      <p className="mt-3 flex flex-wrap gap-2">
        {["Meta Ads", "SEO"].map((g) => (
          <span key={g} className="rounded-full bg-melon-soft px-3 py-1 text-[14px] font-bold text-melon-ink">
            {g}
          </span>
        ))}
      </p>
    </div>
  );
}

function LetterPanel() {
  return (
    <div>
      <p className="flex flex-wrap gap-1.5" aria-label="Tone: Confident">
        {["Professional", "Confident", "Technical", "Startup-friendly"].map((t) => (
          <span
            key={t}
            className={cn(
              "rounded-full px-3 py-1 text-[13px] font-bold",
              t === "Confident" ? "bg-foreground text-background" : "text-muted-foreground"
            )}
          >
            {t}
          </span>
        ))}
      </p>
      <blockquote className="mt-6 rounded-2xl border border-border bg-card p-6 text-[16px] leading-relaxed text-foreground">
        <p>Dear Island Telecom hiring team,</p>
        <p className="mt-3">
          I&apos;m applying for the Customer Service Representative role in Cebu. In two years of answering customer calls and
          chats, I learned to listen first, stay calm, and fix the problem on the first try…
        </p>
      </blockquote>
      <p className="mt-3 text-[13px] text-muted-foreground">Sample excerpt. Yours is written from your own profile.</p>
    </div>
  );
}

function PrepPanel() {
  const star = [
    ["S", "A customer's bill was charged twice during peak season."],
    ["T", "Calm them down and get the refund moving the same day."],
    ["A", "Listened, confirmed the details, flagged it to billing."],
    ["R", "Refund approved in 24 hours; they stayed a customer."],
  ];
  return (
    <div>
      <p className={KICKER}>Likely question</p>
      <p className="mt-3 font-display text-[1.45rem] leading-snug text-foreground sm:text-[1.65rem]">
        Tell me about a time you calmed down an upset customer.
      </p>
      <ol className="mt-7 space-y-3">
        {star.map(([k, v]) => (
          <li key={k} className="flex items-start gap-3 text-[15px] leading-snug text-foreground">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-foreground font-display text-[14px] text-background">
              {k}
            </span>
            <span className="pt-1">{v}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function FollowPanel() {
  return (
    <div>
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-foreground">
          <Bell className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-[16px] font-bold text-foreground">Follow up with Island Telecom</span>
          <span className="block text-[14px] text-muted-foreground">Customer Service Representative</span>
        </span>
      </div>
      <ol className="mt-8 flex items-center gap-3 text-[14px]" aria-label="Timeline">
        <li className="font-bold text-foreground">Applied Monday</li>
        <li aria-hidden="true" className="h-0.5 flex-1 rounded-full bg-border" />
        <li className="text-muted-foreground">5 business days</li>
        <li aria-hidden="true" className="h-0.5 flex-1 rounded-full bg-border" />
        <li className="font-bold text-foreground">Reminder next Monday</li>
      </ol>
    </div>
  );
}

const TABS = [
  {
    id: "resume",
    label: "Match your resume",
    blurb: "Line your resume up with the job. Only skills you already have get added; the rest become gaps to work on.",
    Panel: ResumePanel,
  },
  {
    id: "letter",
    label: "Write the cover letter",
    blurb: "Written from the job and your profile, in the tone you pick.",
    Panel: LetterPanel,
  },
  {
    id: "prep",
    label: "Prepare for the interview",
    blurb: "Likely questions for the job, answer outlines in four parts, and good questions to ask them back.",
    Panel: PrepPanel,
  },
  {
    id: "follow",
    label: "Follow up on time",
    blurb: "Mark a job as applied and we remind you to check in five business days later.",
    Panel: FollowPanel,
  },
];

export function Showcase() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { Panel } = TABS[active];

  const move = (to: number) => {
    const next = (to + TABS.length) % TABS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section aria-labelledby="apply-title" className={cn(SECTION, "pt-28 sm:pt-40")}>
      <div className="mx-auto max-w-[1240px]">
        <h2
          id="apply-title"
          className="max-w-[44rem] font-display text-[2.4rem] leading-[1.04] tracking-[-0.01em] text-foreground sm:text-[3.4rem]"
        >
          Then make every application count
        </h2>
        <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted-foreground sm:text-[19px]">
          Pick a job, and the rest of the work happens right there. Free, with no account to make.
        </p>

        <div className="mt-12 grid overflow-hidden rounded-[30px] border border-border bg-card shadow-lift lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div role="tablist" aria-orientation="vertical" aria-label="What sakto ka helps with" className="flex flex-col gap-1 p-3 sm:p-4">
            {TABS.map((t, i) => {
              const on = i === active;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={on}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                      e.preventDefault();
                      move(i + 1);
                    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      move(i - 1);
                    } else if (e.key === "Home") {
                      e.preventDefault();
                      move(0);
                    } else if (e.key === "End") {
                      e.preventDefault();
                      move(TABS.length - 1);
                    }
                  }}
                  className={cn(
                    "rounded-[20px] px-5 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    on ? "bg-secondary" : "hover:bg-secondary/60"
                  )}
                >
                  <span className={cn("block text-[18px] font-extrabold", on ? "text-foreground" : "text-muted-foreground")}>
                    {t.label}
                  </span>
                  {on && <span className="mt-1.5 block text-[15px] leading-relaxed text-muted-foreground">{t.blurb}</span>}
                </button>
              );
            })}
          </div>
          <div
            role="tabpanel"
            id={`panel-${TABS[active].id}`}
            aria-labelledby={`tab-${TABS[active].id}`}
            className="border-t border-border bg-background/60 p-6 sm:p-10 lg:min-h-[380px] lg:border-l lg:border-t-0"
          >
            <div key={TABS[active].id} className="animate-rise">
              <Panel />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
