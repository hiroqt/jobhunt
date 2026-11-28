"use client";

import React, { useState } from "react";
import { Copy01Icon as Copy, Tick02Icon as Check } from "hugeicons-react";
import { InterviewPrepResponse, QuestionAndStarGuide } from "@/types";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STAR_PARTS = [
  { key: "Situation", letter: "S", label: "Situation", hint: "Set the scene" },
  { key: "Task", letter: "T", label: "Task", hint: "What you had to do" },
  { key: "Action", letter: "A", label: "Action", hint: "What you did" },
  { key: "Result", letter: "R", label: "Result", hint: "What happened" },
] as const;

const TYPE_LABELS: Record<string, string> = {
  SYSTEM_DESIGN: "Problem solving",
  CULTURE: "Culture fit",
};

/** Small muted chips: level, what the question checks, and the type when it's unusual. */
const Chips: React.FC<{ q: QuestionAndStarGuide; sectionType: string }> = ({ q, sectionType }) => {
  const chips = [
    q.question_type && q.question_type !== sectionType ? TYPE_LABELS[q.question_type] : null,
    q.difficulty,
    q.competency_tested || q.concept_tested,
  ].filter((c): c is string => Boolean(c && c.trim()));
  if (!chips.length) return null;
  return (
    <span className="mt-2 flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <span key={c} className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
          {c}
        </span>
      ))}
    </span>
  );
};

const CopyButton: React.FC<{ text: string; label: string; className?: string; variant?: "ghost" | "outline" }> = ({
  text,
  label,
  className,
  variant = "ghost",
}) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={copy}
      className={cn(variant === "ghost" && "-ml-3 text-muted-foreground", className)}
    >
      {copied ? <Check className="h-4 w-4 animate-pop text-cala-ink" strokeWidth={2.5} /> : <Copy className="h-4 w-4" />}
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </Button>
  );
};

const QuestionTrigger: React.FC<{ n: number; q: QuestionAndStarGuide; sectionType: string }> = ({ n, q, sectionType }) => (
  <AccordionTrigger className="gap-4 py-5 text-foreground hover:no-underline">
    <span className="flex items-start gap-3.5">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-secondary font-display text-[13px] text-foreground tabular">
        {n}
      </span>
      <span className="block min-w-0">
        <span className="block text-[15px] font-bold leading-snug text-foreground sm:text-base">{q.question}</span>
        <Chips q={q} sectionType={sectionType} />
      </span>
    </span>
  </AccordionTrigger>
);

const Points: React.FC<{ title: string; points: string[] }> = ({ title, points }) => (
  <div>
    <h4 className="text-sm font-extrabold text-foreground">{title}</h4>
    <ul className="mt-2 space-y-1.5">
      {points.map((pt, i) => (
        <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed text-foreground/85">
          <span className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-mango-deep" aria-hidden="true" />
          <span>{pt}</span>
        </li>
      ))}
    </ul>
  </div>
);

const StarOutline: React.FC<{ star: NonNullable<QuestionAndStarGuide["star_guidance"]> }> = ({ star }) => (
  <ol className="relative space-y-4" aria-label="STAR answer outline">
    <span className="absolute bottom-4 left-4 top-4 w-px -translate-x-1/2 bg-border" aria-hidden="true" />
    {STAR_PARTS.map((p) => (
      <li key={p.key} className="relative flex gap-3.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary font-display text-sm text-primary-foreground">
          {p.letter}
        </span>
        <div className="min-w-0 pt-0.5">
          <p className="text-sm font-extrabold text-foreground">
            {p.label} <span className="font-semibold text-muted-foreground">· {p.hint}</span>
          </p>
          <p className="mt-0.5 text-[15px] leading-relaxed text-foreground/85">{star[p.key] || "Add your own."}</p>
        </div>
      </li>
    ))}
  </ol>
);

const SectionHead: React.FC<{ id: string; title: string; children: React.ReactNode }> = ({ id, title, children }) => (
  <div className="space-y-1">
    <h2 id={id} className="font-display text-[1.45rem] leading-tight text-foreground">
      {title}
    </h2>
    <p className="max-w-prose text-[15px] leading-relaxed text-muted-foreground">{children}</p>
  </div>
);

function kitAsText(data: InterviewPrepResponse) {
  const lines: string[] = [`Interview prep: ${data.job_title}${data.company ? ` at ${data.company}` : ""}`, ""];
  if (data.top_technical_questions?.length) {
    lines.push("QUESTIONS ABOUT THE JOB");
    data.top_technical_questions.forEach((q, i) => {
      lines.push(`${i + 1}. ${q.question}`);
      q.suggested_answer_points?.forEach((p) => lines.push(`   - ${p}`));
    });
    lines.push("");
  }
  if (data.top_behavioral_questions?.length) {
    lines.push("BEHAVIOURAL QUESTIONS");
    data.top_behavioral_questions.forEach((q, i) => {
      lines.push(`${i + 1}. ${q.question}`);
      if (q.star_guidance) STAR_PARTS.forEach((p) => lines.push(`   ${p.label}: ${q.star_guidance?.[p.key] ?? ""}`));
    });
    lines.push("");
  }
  if (data.questions_to_ask_interviewer?.length) {
    lines.push("QUESTIONS TO ASK THEM");
    data.questions_to_ask_interviewer.forEach((q, i) => lines.push(`${i + 1}. ${q}`));
    lines.push("");
  }
  if (data.key_topics_to_review?.length) {
    lines.push("TOPICS TO BRUSH UP ON");
    data.key_topics_to_review.forEach((t) => lines.push(`- ${t}`));
  }
  return lines.join("\n");
}

interface PrepKitProps {
  data: InterviewPrepResponse;
  /** The engine the person picked, to tell them when the offline engine stepped in. */
  requestedProvider: string;
}

/** The finished prep kit, laid out as a study page. */
export const PrepKit: React.FC<PrepKitProps> = ({ data, requestedProvider }) => {
  const jobQs = data.top_technical_questions || [];
  const behavQs = data.top_behavioral_questions || [];
  const askQs = data.questions_to_ask_interviewer || [];
  const topics = data.key_topics_to_review || [];
  const offline = /fallback|heuristic/i.test(data.ai_provider_used || "");
  const engineNote = offline
    ? requestedProvider === "fallback"
      ? "Made with the offline engine."
      : "The cloud engine wasn't available, so the offline engine made this kit."
    : data.ai_provider_used
    ? `Made with ${data.ai_provider_used}.`
    : "";
  const company = data.company && data.company !== "Unknown Company" ? data.company : "";

  return (
    <div className="animate-rise space-y-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-display text-[1.75rem] leading-tight text-foreground">
            Your prep kit for {data.job_title}
            {company && <span className="text-muted-foreground"> at {company}</span>}
          </h2>
          <p className="mt-1.5 text-[15px] text-muted-foreground">
            <span className="tabular">{jobQs.length + behavQs.length}</span> questions to practise out loud, plus{" "}
            <span className="tabular">{askQs.length}</span> to ask them. {engineNote}
          </p>
        </div>
        <CopyButton text={kitAsText(data)} label="Copy the whole kit" variant="outline" className="shrink-0 self-start sm:self-auto" />
      </header>

      <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-10">
          {jobQs.length > 0 && (
            <section aria-labelledby="prep-job-qs" className="space-y-4">
              <SectionHead id="prep-job-qs" title="Questions about the job">
                What they&apos;ll likely ask about the work itself. Open one to see points worth covering.
              </SectionHead>
              <div className="paper rounded-pack px-5 sm:px-6">
                <Accordion type="multiple" defaultValue={["job-0"]}>
                  {jobQs.map((q, i) => (
                    <AccordionItem key={i} value={`job-${i}`}>
                      <QuestionTrigger n={i + 1} q={q} sectionType="TECHNICAL" />
                      <AccordionContent className="space-y-3 pb-5 sm:pl-[2.6rem] text-[15px] text-foreground">
                        {q.suggested_answer_points?.length ? (
                          <Points title="Points to cover" points={q.suggested_answer_points} />
                        ) : (
                          <p className="text-muted-foreground">Answer with a real example from school, an internship or work.</p>
                        )}
                        <CopyButton
                          text={`${q.question}\n- ${(q.suggested_answer_points || []).join("\n- ")}`}
                          label="Copy question and points"
                        />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </section>
          )}

          {behavQs.length > 0 && (
            <section aria-labelledby="prep-behav-qs" className="space-y-4">
              <SectionHead id="prep-behav-qs" title="Behavioural questions">
                Answer these with a short story in four parts: Situation, Task, Action, Result. Swap in your own example.
              </SectionHead>
              <div className="paper rounded-pack px-5 sm:px-6">
                <Accordion type="multiple" defaultValue={["behav-0"]}>
                  {behavQs.map((q, i) => (
                    <AccordionItem key={i} value={`behav-${i}`}>
                      <QuestionTrigger n={i + 1} q={q} sectionType="BEHAVIORAL" />
                      <AccordionContent className="space-y-5 pb-5 sm:pl-[2.6rem] text-[15px] text-foreground">
                        {q.star_guidance && <StarOutline star={q.star_guidance} />}
                        {q.suggested_answer_points?.length ? <Points title="Make sure you mention" points={q.suggested_answer_points} /> : null}
                        <CopyButton
                          text={
                            q.star_guidance
                              ? `${q.question}\n${STAR_PARTS.map((p) => `${p.label}: ${q.star_guidance?.[p.key] ?? ""}`).join("\n")}`
                              : q.question
                          }
                          label="Copy STAR outline"
                        />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-10 xl:sticky xl:top-24" aria-label="Before the interview">
          {askQs.length > 0 && (
            <section aria-labelledby="prep-ask-qs" className="space-y-4">
              <SectionHead id="prep-ask-qs" title="Questions to ask them">
                Pick one or two for the end of the interview.
              </SectionHead>
              <ol className="divide-y divide-border paper rounded-pack px-5">
                {askQs.map((q, i) => (
                  <li key={i} className="flex gap-3 py-4 text-[15px] leading-relaxed text-foreground">
                    <span className="font-display text-sm leading-[1.6rem] text-muted-foreground tabular">{i + 1}</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {topics.length > 0 && (
            <section aria-labelledby="prep-topics" className="space-y-4">
              <SectionHead id="prep-topics" title="Topics to brush up on">
                Worth a quick read the night before.
              </SectionHead>
              <ul className="flex flex-wrap gap-2">
                {topics.map((t, i) => (
                  <li
                    key={i}
                    className="paper-slip px-3.5 py-2 text-sm font-semibold leading-snug text-foreground"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};
