"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight01Icon as ArrowRight,
  Add01Icon as Plus,
  Mail01Icon as Mail,
  Mortarboard01Icon as GraduationCap,
  Search01Icon as SearchIcon,
} from "hugeicons-react";
import { DashboardOverview, FollowUp, Job, MatchBreakdown } from "@/types";
import { getDashboardOverview, getFollowUps, getJobMatchAnalysis, getJobs } from "@/lib/api";
import { openAddJob, openCoverLetterStudio } from "@/lib/events";
import { parseServerDate } from "@/lib/dates";
import { useOnboarding } from "@/context/OnboardingContext";
import { SetupPack } from "@/components/home/SetupPack";
import { MatchPack } from "@/components/home/MatchPack";
import { Mascot } from "@/components/brand/Mascot";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Counts {
  found: number;
  applied: number;
  interviewing: number;
  offers: number;
}

function daysUntil(iso: string) {
  const due = parseServerDate(iso) ?? new Date(iso);
  const d = Math.round((new Date(due).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
  if (d < 0) return `${-d} day${d === -1 ? "" : "s"} overdue`;
  if (d === 0) return "due today";
  if (d === 1) return "due tomorrow";
  return `due in ${d} days`;
}

export default function HomePage() {
  const { checklistHidden, loaded: onboardingLoaded, profile, jobsCount } = useOnboarding();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [counts, setCounts] = useState<Counts>({ found: 0, applied: 0, interviewing: 0, offers: 0 });
  const [matches, setMatches] = useState<Job[]>([]);
  const [breakdowns, setBreakdowns] = useState<Record<string, MatchBreakdown>>({});
  const [followUp, setFollowUp] = useState<FollowUp | null>(null);
  const [newToday, setNewToday] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [ov, jobs, fus] = await Promise.all([
        getDashboardOverview().catch(() => null),
        getJobs().catch(() => [] as Job[]),
        getFollowUps(false).catch(() => [] as FollowUp[]),
      ]);
      if (cancelled) return;
      setOverview(ov);
      const dayAgo = Date.now() - 86400000;
      setNewToday(jobs.filter((j) => (parseServerDate(j.created_at)?.getTime() ?? 0) > dayAgo).length);
      setCounts({
        found: jobs.length,
        applied: ov?.active_applications ?? 0,
        interviewing: ov?.interviews_scheduled ?? 0,
        offers: ov?.offers_received ?? 0,
      });
      const ranked = jobs
        .filter((j) => typeof j.match_score === "number" && j.recommendation !== "SKIP")
        .sort((a, b) => (b.match_score ?? 0) - (a.match_score ?? 0))
        .slice(0, 3);
      setMatches(ranked);
      const due = fus.filter((f) => !f.is_completed).sort((a, b) => +new Date(a.due_date) - +new Date(b.due_date));
      setFollowUp(due[0] ?? null);
      setLoading(false);

      const results = await Promise.allSettled(ranked.map((j) => getJobMatchAnalysis(j.id)));
      if (cancelled) return;
      const map: Record<string, MatchBreakdown> = {};
      results.forEach((r, i) => {
        if (r.status === "fulfilled") map[ranked[i].id] = r.value.breakdown;
      });
      setBreakdowns(map);
    })();
    return () => {
      cancelled = true;
    };
  }, [jobsCount]);

  const first = profile?.full_name?.trim().split(" ")[0];
  const showSetup = onboardingLoaded && !checklistHidden;
  const role = profile?.target_roles?.[0];

  const COUNT_CARDS = [
    { key: "found", label: "Jobs found", value: counts.found, note: newToday ? `${newToday} new today` : counts.found ? "None new today" : "Run a search to start", href: "/jobs", tone: "paper-cala" },
    { key: "applied", label: "Applied", value: counts.applied, note: overview?.follow_ups_due ? `${overview.follow_ups_due} need a follow-up` : "Active applications", href: "/jobs", tone: "paper-mango" },
    { key: "interviewing", label: "Interviewing", value: counts.interviewing, note: counts.interviewing ? "Prep before each one" : "None scheduled yet", href: "/prep", tone: "paper-melon" },
    { key: "offers", label: "Offers", value: counts.offers, note: counts.offers ? "Congratulations!" : "Keep going", href: "/jobs", tone: "paper-sea" },
  ] as const;

  return (
    <div className="space-y-8 pb-10">
      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        {/* Hero pack: checklist while onboarding, otherwise today's focus */}
        {showSetup ? (
          <SetupPack />
        ) : (
          <section aria-labelledby="today-title" className="paper">
            <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
              <Mascot state={matches.length ? "idle" : "scanning"} size={132} className="mx-auto sm:mx-0" />
              <div className="min-w-0">
                <h2 id="today-title" className="font-display text-[1.9rem] leading-tight text-foreground">
                  {first ? `Hi, ${first}!` : "Hi there!"}{" "}
                  {matches.length ? `${matches.length} good match${matches.length === 1 ? "" : "es"} waiting.` : "Let's find some jobs."}
                </h2>
                <p className="mt-2 max-w-prose text-[15px] text-muted-foreground">
                  {matches.length
                    ? "Start with the highest fit. Apply to fewer, better-matched jobs and tailor each one."
                    : role
                    ? `Run a search for ${role} and every result gets a fit score.`
                    : "Run a search or paste a job link, and we'll score how well you fit."}
                </p>
                <div className="mt-5">
                  {matches.length ? (
                    <Button variant="next" size="lg" asChild>
                      <Link href={`/jobs?job=${matches[0].id}`}>
                        Open your best match <ArrowRight className="h-5 w-5" />
                      </Link>
                    </Button>
                  ) : (
                    <Button variant="next" size="lg" asChild>
                      <Link href={`/searches?new=1${role ? `&role=${encodeURIComponent(role)}` : ""}`}>
                        Find jobs <ArrowRight className="h-5 w-5" />
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        <aside className="flex flex-col gap-5" aria-label="Your pipeline">
          <ul className="grid grid-cols-2 gap-3 sm:gap-4">
            {COUNT_CARDS.map((c, i) => (
              <li key={c.key}>
                <Link
                  href={c.href}
                  className={cn("paper paper-lift group block h-full px-4 pb-4 pt-4", c.tone, ["cut-a", "cut-b", "cut-c", "cut-b"][i])}
                >
                  <span className="block text-sm font-bold text-muted-foreground">{c.label}</span>
                  <span className={cn("mt-1 block font-display text-[2.4rem] leading-none text-foreground tabular", loading && "animate-pulse text-muted")}>
                    {loading ? "0" : c.value}
                  </span>
                  <span className="mt-1.5 block text-[13px] font-semibold text-muted-foreground">{c.note}</span>
                </Link>
              </li>
            ))}
          </ul>

          {followUp ? (
            <div className="paper paper-mango p-5 text-foreground">
              <p className="text-[15px] leading-relaxed">
                <span className="font-extrabold text-mango-ink dark:text-mango">Follow-up {daysUntil(followUp.due_date)}:</span>{" "}
                {followUp.job_title ? `${followUp.job_title}${followUp.company_name ? ` at ${followUp.company_name}` : ""}` : "one of your applications"}.
                A short, friendly check-in keeps you on their radar.
              </p>
              <Link href="/jobs" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4">
                Draft the email <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="paper paper-cala p-5 text-[15px] leading-relaxed text-foreground">
              <span className="font-extrabold text-cala-ink">Tip:</span> when you mark a job as applied, we remind you to follow up 5 business
              days later. Most people never do, so it helps you stand out.
            </div>
          )}

          <div className="flex flex-wrap gap-2" aria-label="Shortcuts">
            <Button variant="outline" size="sm" onClick={() => openCoverLetterStudio({ tab: "link" })}>
              <Mail className="h-4 w-4" /> Write a cover letter
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/prep">
                <GraduationCap className="h-4 w-4" /> Practice an interview
              </Link>
            </Button>
          </div>
        </aside>
      </div>

      <section aria-labelledby="matches-title" className="space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 id="matches-title" className="font-display text-2xl text-foreground">
            Top matches
          </h2>
          <p className="text-sm text-muted-foreground">Your highest fit scores right now</p>
          <Link href="/jobs" className="ml-auto inline-flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground">
            See all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="paper h-[214px] animate-pulse" />
            ))}
          </div>
        ) : matches.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {matches.map((job) => (
              <MatchPack key={job.id} job={job} breakdown={breakdowns[job.id]} />
            ))}
            {matches.length < 3 && (
              <Link
                href={`/searches?new=1${role ? `&role=${encodeURIComponent(role)}` : ""}`}
                className="group flex items-center gap-4 rounded-pack border-2 border-dashed border-border p-5 transition-colors hover:border-foreground/30"
              >
                <Mascot state="scanning" size={72} />
                <span className="min-w-0">
                  <span className="block text-[17px] font-extrabold text-foreground group-hover:underline group-hover:decoration-mango group-hover:decoration-2 group-hover:underline-offset-4">
                    Find more matches
                  </span>
                  <span className="mt-1 block text-[13px] font-semibold text-muted-foreground">
                    Run a search and every job you find gets its own Fit Facts.
                  </span>
                </span>
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-pack border-2 border-dashed border-border px-6 py-10 text-center sm:flex-row sm:text-left">
            <Mascot state="scanning" size={96} />
            <div className="min-w-0 flex-1">
              <p className="text-lg font-extrabold text-foreground">No scored jobs yet</p>
              <p className="mt-1 text-[15px] text-muted-foreground">
                Search the job boards, or paste a link to any job post. Each one gets a fit score and Fit Facts.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/searches?new=1">
                  <SearchIcon className="h-4 w-4" /> Search jobs
                </Link>
              </Button>
              <Button variant="outline" onClick={openAddJob}>
                <Plus className="h-4 w-4" /> Add a job link
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
