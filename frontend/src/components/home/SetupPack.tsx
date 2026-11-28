"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight01Icon as ArrowRight, Tick02Icon as Check } from "hugeicons-react";
import { useOnboarding, ChecklistItem } from "@/context/OnboardingContext";
import { Mascot } from "@/components/brand/Mascot";
import { EASE_OUT_EXPO, MotionProvider } from "@/components/motion/MotionProvider";
import { Button } from "@/components/ui/button";
import { celebrate } from "@/lib/celebrate";
import { cn } from "@/lib/utils";

const CELEBRATED_KEY = "sakto_checklist_celebrated"; // sessionStorage: confetti once per workspace

/** The getting-started checklist, packaged as Home's hero pack. */
export const SetupPack: React.FC = () => {
  const { items, nextItem, doneCount, isComplete, profile, openWizard, setChecklistHidden } = useOnboarding();
  const first = profile?.full_name?.trim().split(" ")[0];
  const left = items.length - doneCount;
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [slip, setSlip] = useState<{ y: number; h: number } | null>(null);

  // Measure where the next step sits (its settled layout, not mid-move) so the slip can travel there.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const row = list.querySelector<HTMLElement>("[data-next]");
      const next = row ? { y: row.offsetTop, h: row.offsetHeight } : null;
      setSlip((prev) => (prev && next && prev.y === next.y && prev.h === next.h ? prev : next));
    };
    measure();
    // Rows trade height when the next step changes (one shrinks, one grows), so the list's own
    // size can stay the same: watch every row, and measure again once the frame has settled.
    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    // border-box: a row trading padding keeps the same content box, which the default would miss.
    ro.observe(list, { box: "border-box" });
    list.querySelectorAll("li").forEach((li) => ro.observe(li, { box: "border-box" }));
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [nextItem?.id]);

  // Finishing setup is a real milestone: paper confetti from the mascot, once.
  useEffect(() => {
    if (!isComplete) return;
    try {
      if (window.sessionStorage.getItem(CELEBRATED_KEY)) return;
    } catch {
      return;
    }
    const t = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(CELEBRATED_KEY, "1");
      } catch {}
      const mascots = sectionRef.current?.querySelectorAll(".mascot") ?? [];
      const visible = Array.from(mascots).find((m) => m.getBoundingClientRect().width > 0) ?? null;
      void celebrate(visible);
    }, 300);
    return () => window.clearTimeout(t);
  }, [isComplete]);

  const headline = isComplete
    ? `You finished the checklist${first ? `, ${first}` : ""}!`
    : doneCount === 0
    ? `Welcome${first ? `, ${first}` : ""}! Let's get you set up.`
    : `Nice start${first ? `, ${first}` : ""}! ${left} step${left === 1 ? "" : "s"} to go.`;

  const sub = isComplete
    ? "You know your way around now. Keep finding, scoring and tailoring."
    : "Finish these and every job you find gets a fit score you can trust.";

  const roleParam = profile?.target_roles?.[0] ? `&role=${encodeURIComponent(profile.target_roles[0])}` : "";
  const locParam = profile?.preferred_locations?.[0] ? `&location=${encodeURIComponent(profile.preferred_locations[0])}` : "";

  function ctaFor(item: ChecklistItem) {
    if (item.id === "resume" || item.id === "role") {
      return (
        <Button variant="next" size="sm" onClick={openWizard} className="shrink-0">
          {item.cta} <ArrowRight className="h-4 w-4" />
        </Button>
      );
    }
    const href = item.id === "search" ? `/searches?new=1${roleParam}${locParam}` : item.href;
    return (
      <Button variant="next" size="sm" asChild className="shrink-0">
        <Link href={href}>
          {item.cta} <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    );
  }

  return (
    <section ref={sectionRef} aria-labelledby="setup-title" className="paper">
      <button
        type="button"
        onClick={() => setChecklistHidden(true)}
        className="absolute right-4 top-6 hidden rounded-full px-3 py-1 text-[13px] font-bold text-muted-foreground hover:bg-accent hover:text-foreground sm:inline-flex"
      >
        {isComplete ? "Hide checklist" : "Hide for now"}
      </button>
      <div className="grid gap-4 p-5 sm:grid-cols-[148px_1fr] sm:gap-6 sm:p-6">
        <Mascot
          state={isComplete ? "celebrating" : "wave"}
          size={140}
          className="mx-auto hidden sm:block"
          label={isComplete ? "Sakto celebrating" : "Sakto waving hello"}
        />
        <div className="min-w-0">
          <div className="flex items-start gap-4">
            <Mascot state={isComplete ? "celebrating" : "wave"} size={64} className="sm:hidden" />
            <div className="min-w-0">
              <h2 id="setup-title" className="font-display text-[1.6rem] leading-[1.15] text-foreground sm:pr-28 sm:text-[1.8rem]">
                {headline}
              </h2>
              <p className="mt-1.5 text-[15px] text-muted-foreground">{sub}</p>
            </div>
          </div>

          <div className="mt-3 flex gap-1.5" aria-label={`${doneCount} of ${items.length} steps done`}>
            {items.map((i) => (
              <span
                key={i.id}
                className={cn("h-2 flex-1 rounded-full transition-colors duration-500", i.done ? "bg-cala" : "bg-muted")}
              />
            ))}
          </div>

          <MotionProvider>
            {/* The mango slip is one sheet under the list that moves to whichever step is next.
                It lives in its own layer below every row, so it never covers a label on the way. */}
            <div ref={listRef} className="relative isolate mt-3">
              {slip && (
                <motion.span
                  aria-hidden="true"
                  className="paper-slip paper-mango pointer-events-none"
                  // Reduced motion: placed directly, not animated, so a re-measure can never be
                  // overtaken by a zero-length animation still holding the old target.
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 0,
                    zIndex: -1,
                    ...(reduceMotion ? { y: slip.y, height: slip.h } : null),
                  }}
                  initial={false}
                  animate={reduceMotion ? undefined : { y: slip.y, height: slip.h }}
                  transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                />
              )}
              <ol className="space-y-1">
                {items.map((item, idx) => {
                  const isNext = nextItem?.id === item.id;
                  return (
                    <motion.li
                      key={item.id}
                      layout="position"
                      data-next={isNext || undefined}
                      className={cn(
                        "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-3 py-1.5",
                        isNext && "my-1.5 py-2.5"
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold tabular",
                          item.done && "animate-pop bg-cala text-[hsl(96_70%_12%)]",
                          isNext && "bg-mango text-mango-ink",
                          !item.done && !isNext && "ring-2 ring-inset ring-border text-muted-foreground"
                        )}
                      >
                        {item.done ? <Check className="h-4 w-4" strokeWidth={3} /> : idx + 1}
                      </span>
                      <span className="min-w-[10rem] flex-1">
                        <span
                          className={cn(
                            "block text-[15px] font-bold",
                            item.done ? "text-muted-foreground line-through decoration-2" : "text-foreground"
                          )}
                        >
                          {item.label}
                        </span>
                        {isNext && (
                          <span className="animate-rise mt-0.5 block text-[13px] text-mango-ink/80 dark:text-foreground/70">{item.hint}</span>
                        )}
                      </span>
                      {isNext && <div className="animate-rise ml-10 sm:ml-0">{ctaFor(item)}</div>}
                    </motion.li>
                  );
                })}
              </ol>
            </div>
          </MotionProvider>

          <button
            type="button"
            onClick={() => setChecklistHidden(true)}
            className="mt-3 rounded-full px-3 py-1 text-[13px] font-bold text-muted-foreground hover:bg-accent hover:text-foreground sm:hidden"
          >
            {isComplete ? "Hide checklist" : "Hide for now"}
          </button>
        </div>
      </div>
    </section>
  );
};
