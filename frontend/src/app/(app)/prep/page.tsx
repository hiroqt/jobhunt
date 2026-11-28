"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Add01Icon as Plus,
  ArrowDown01Icon as ChevronDown,
  MagicWand01Icon as Wand,
  Search01Icon as SearchIcon,
} from "hugeicons-react";
import { getJobs, generateInterviewPrep } from "@/lib/api";
import { Job, InterviewPrepResponse } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/brand/Spinner";
import { PageIntro } from "@/components/brand/PageIntro";
import { PageLoading } from "@/components/brand/PageLoading";
import { EmptyState } from "@/components/brand/EmptyState";
import { ProviderSelect } from "@/components/brand/ProviderSelect";
import { AiPrepLoader } from "@/components/prep/AiPrepLoader";
import { PrepKit } from "@/components/prep/PrepKit";
import { openAddJob } from "@/lib/events";

const knownCompany = (c?: string) => (c && c.trim() && c !== "Unknown Company" ? c : "");

function jobLabel(job: Job) {
  const company = knownCompany(job.company);
  return company ? `${job.title} at ${company}` : job.title;
}

function jobMeta(job: Job) {
  const bits = [knownCompany(job.company), job.location, job.workplace_type].filter(Boolean) as string[];
  if (typeof job.match_score === "number") bits.push(`fit score ${Math.round(job.match_score)}`);
  return bits.join(" · ");
}

/** Bring a panel into view only when it landed below the fold (phones), without animating for reduced motion. */
function revealIfHidden(el: HTMLElement | null) {
  if (!el) return;
  const { top } = el.getBoundingClientRect();
  if (top < window.innerHeight - 120) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

function PrepStudio() {
  const searchParams = useSearchParams();
  const requestedJobId = searchParams.get("job_id");

  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [selectedProvider, setSelectedProvider] = useState<string>("openrouter");
  const [prepData, setPrepData] = useState<InterviewPrepResponse | null>(null);
  const [kitProvider, setKitProvider] = useState<string>("openrouter");
  const [kitCount, setKitCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loading || prepData) revealIfHidden(outputRef.current);
  }, [loading, prepData]);

  async function loadJobs() {
    setJobsLoading(true);
    setJobsError(false);
    try {
      const data = await getJobs();
      setJobs(data);
    } catch (err) {
      console.error("Error loading jobs for prep:", err);
      setJobsError(true);
    } finally {
      setJobsLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  // Preselect ?job_id=<id> when it exists, otherwise keep the current pick or take the first job.
  useEffect(() => {
    if (!jobs.length) return;
    if (requestedJobId && jobs.some((j) => j.id === requestedJobId)) {
      setSelectedJobId(requestedJobId);
    } else {
      setSelectedJobId((cur) => (cur && jobs.some((j) => j.id === cur) ? cur : jobs[0].id));
    }
  }, [jobs, requestedJobId]);

  const handleGeneratePrep = async () => {
    if (!selectedJobId) return;
    setLoading(true);
    setError(null);
    setPrepData(null);
    try {
      const data = await generateInterviewPrep({
        job_id: selectedJobId,
        provider: selectedProvider,
      });
      setPrepData(data);
      setKitProvider(selectedProvider);
      setKitCount((n) => n + 1);
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : "";
      setError(`We couldn't build your prep kit${detail}. Try again, or switch to the offline engine.`);
    } finally {
      setLoading(false);
    }
  };

  const selectedJobObj = jobs.find((j) => j.id === selectedJobId);
  const intro = (
    <PageIntro>Pick a job and get likely questions, STAR answer outlines, and smart questions to ask them.</PageIntro>
  );

  if (jobsLoading) {
    return (
      <div className="space-y-8 pb-12">
        {intro}
        <PageLoading label="Loading your jobs…" />
      </div>
    );
  }

  if (jobsError) {
    return (
      <div className="space-y-8 pb-12">
        {intro}
        <div className="max-w-xl space-y-4">
          <p role="alert" className="rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink">
            We couldn&apos;t load your jobs. Check your connection and try again.
          </p>
          <Button variant="outline" onClick={loadJobs}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (!jobs.length) {
    return (
      <div className="space-y-8 pb-12">
        {intro}
        <EmptyState
          mascot="thinking"
          title="Add or find a job first"
          actions={
            <>
              <Button variant="next" asChild>
                <Link href="/searches">
                  <SearchIcon className="h-4 w-4" /> Search jobs
                </Link>
              </Button>
              <Button variant="outline" onClick={openAddJob}>
                <Plus className="h-4 w-4" /> Add a job
              </Button>
            </>
          }
        >
          Prep is built from a job&apos;s description. Search the job boards, or paste a link to a job you&apos;re applying for.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {intro}

      <section aria-label="Build a prep kit" className="paper rounded-pack p-5 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto] lg:items-start">
          <div className="min-w-0 space-y-1.5">
            <label htmlFor="select-role-prep" className="block text-sm font-bold text-foreground">
              Which job are you preparing for?
            </label>
            <div className="relative">
              <select
                id="select-role-prep"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                aria-describedby="select-role-prep-hint"
                className="h-11 w-full appearance-none truncate rounded-xl border-1.5 border-input bg-card pl-3.5 pr-10 text-sm font-semibold text-foreground transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {jobLabel(job)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            {selectedJobObj && (
              <p id="select-role-prep-hint" className="truncate text-xs text-muted-foreground tabular">
                {jobMeta(selectedJobObj)}
              </p>
            )}
          </div>

          <ProviderSelect id="select-ai-prep" value={selectedProvider} onChange={setSelectedProvider} />

          <Button
            variant="next"
            onClick={handleGeneratePrep}
            disabled={loading || !selectedJobId}
            className="h-11 w-full lg:mt-[1.625rem] lg:w-[12.5rem]"
          >
            {loading ? (
              <>
                <Spinner /> Building your kit…
              </>
            ) : (
              <>
                <Wand className="h-4 w-4" /> Build my prep kit
              </>
            )}
          </Button>
        </div>
      </section>

      {error && (
        <p role="alert" className="animate-pop rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink">
          {error}
        </p>
      )}

      <div ref={outputRef} className="scroll-mt-24">
        {loading ? (
          <Card className="px-6 sm:px-10">
            <AiPrepLoader
              jobTitle={selectedJobObj?.title}
              company={knownCompany(selectedJobObj?.company)}
              provider={selectedProvider}
            />
          </Card>
        ) : prepData ? (
          <PrepKit key={kitCount} data={prepData} requestedProvider={kitProvider} />
        ) : (
          !error && (
            <EmptyState compact mascot="idle" title="Your prep kit shows up here">
              Questions about the job with points to cover, behavioural questions with STAR outlines, questions to ask them, and
              topics to brush up on.
            </EmptyState>
          )
        )}
      </div>
    </div>
  );
}

export default function PrepPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading your jobs…" />}>
      <PrepStudio />
    </Suspense>
  );
}
