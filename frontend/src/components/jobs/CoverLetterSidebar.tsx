"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AiWorking, PROVIDER_LABELS } from "@/components/brand/AiWorking";
import { Spinner } from "@/components/brand/Spinner";
import { ProviderSelect } from "@/components/brand/ProviderSelect";
import { VerdictChip } from "@/components/brand/VerdictChip";
import { PageLoading } from "@/components/brand/PageLoading";
import { EmptyState } from "@/components/brand/EmptyState";
import {
  Link01Icon as LinkIcon,
  Briefcase01Icon as Briefcase,
  Tick02Icon as Check,
  BookmarkAdd01Icon as BookmarkPlus,
  Cancel01Icon as X,
  ArrowRight01Icon as ArrowRight,
  ArrowDown01Icon as ChevronDown,
  RotateLeft01Icon as RotateCcw,
} from "hugeicons-react";
import { Job } from "@/types";
import { extractAndAnalyzeJob, getJobs, createApplication } from "@/lib/api";
import { notifyWorkspaceChanged } from "@/lib/events";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CoverLetterGenerator } from "@/components/jobs/CoverLetterGenerator";
import { SkillChips } from "@/components/jobs/capture/SkillChips";
import { friendlyJobError, isNetworkError, rawErrorMessage } from "@/components/jobs/capture/friendlyError";

interface CoverLetterSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  initialJob?: Job | null;
  initialUrl?: string;
  /** Which tab to open on when no job or link is passed. */
  initialTab?: "link" | "job";
  onJobExtracted?: (job: Job) => void;
}

const ALERT = "rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink";

function jobMeta(job: Job) {
  return [job.company, job.location || "Remote", job.workplace_type].filter(Boolean).join(" · ");
}

/** What the letter will be written for: the job, its score and verdict. */
const JobStrip: React.FC<{ job: Job; children?: React.ReactNode }> = ({ job, children }) => (
  <div className="paper rounded-pack p-4 sm:p-5">
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="break-words text-[17px] font-extrabold leading-snug text-foreground">{job.title}</p>
        <p className="mt-1 break-words text-[13px] font-semibold text-muted-foreground">{jobMeta(job)}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <p className="font-display text-[2rem] leading-none text-foreground tabular">
          {typeof job.match_score === "number" ? Math.round(job.match_score) : "–"}
          <span className="ml-0.5 font-sans text-xs font-bold text-muted-foreground">/100</span>
        </p>
        <VerdictChip verdict={job.recommendation} size="sm" />
      </div>
    </div>
    {children}
  </div>
);

export const CoverLetterSidebar: React.FC<CoverLetterSidebarProps> = ({
  isOpen,
  onClose,
  initialJob,
  initialUrl = "",
  initialTab,
  onJobExtracted,
}) => {
  // "link": write from a pasted job link; "job": write for a job already in the workspace
  const [activeTab, setActiveTab] = useState<"link" | "job">("link");

  // From a job link
  const [url, setUrl] = useState(initialUrl);
  const [rawText, setRawText] = useState("");
  const [showRawText, setShowRawText] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState("openrouter");
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [extractedJob, setExtractedJob] = useState<Job | null>(null);
  const [savedToPipeline, setSavedToPipeline] = useState(false);
  const [savingPipeline, setSavingPipeline] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // From my jobs
  const [pipelineJobs, setPipelineJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(initialJob || null);
  const [loadingPipeline, setLoadingPipeline] = useState(false);

  // Sync initial props whenever sidebar opens or props change
  useEffect(() => {
    if (!isOpen) return;
    // Every open starts from what the caller asked for; nothing from a
    // previous job lingers.
    if (initialJob) {
      setSelectedJob(initialJob);
      setActiveTab("job");
    } else if (initialUrl) {
      setSelectedJob(null);
      setUrl(initialUrl);
      setActiveTab("link");
    } else {
      setSelectedJob(null);
      setActiveTab(initialTab ?? "link");
    }
  }, [isOpen, initialJob, initialUrl, initialTab]);

  // Load the workspace's jobs when the drawer opens
  useEffect(() => {
    if (isOpen) {
      setLoadingPipeline(true);
      getJobs({ limit: 50 } as any)
        .then((jobs) => {
          setPipelineJobs(jobs);
          if (!selectedJob && jobs.length > 0) {
            setSelectedJob(jobs[0]);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingPipeline(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleExtractAndCurate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    const cleanText = rawText.trim();

    if (!cleanUrl && !cleanText) {
      setExtractError("Paste a link to the job post, or paste the job text.");
      return;
    }
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      setExtractError("That doesn't look like a full job link. Copy the whole address, starting with https://");
      return;
    }

    setExtracting(true);
    setExtractError(null);
    setSavedToPipeline(false);
    setSaveError(null);

    try {
      const res = await extractAndAnalyzeJob(cleanUrl || undefined, cleanText || undefined, selectedProvider);
      setExtractedJob(res);
      notifyWorkspaceChanged();
      if (onJobExtracted) {
        onJobExtracted(res);
      }
    } catch (err) {
      const friendly = friendlyJobError(err);
      setExtractError(friendly.message);
      if (friendly.suggestText) setShowRawText(true);
    } finally {
      setExtracting(false);
    }
  };

  const handleSaveExtractedToPipeline = async () => {
    if (!extractedJob) return;
    setSavingPipeline(true);
    setSaveError(null);
    try {
      await createApplication({
        job_id: extractedJob.id,
        status: "SAVED",
        notes: `Extracted via Curated Cover Letter Studio from link. Match: ${extractedJob.match_score}%.`,
      });
      setSavedToPipeline(true);
      notifyWorkspaceChanged();
    } catch (err) {
      const raw = rawErrorMessage(err).toLowerCase();
      if (raw.includes("already tracked")) {
        setSavedToPipeline(true);
      } else {
        setSaveError(
          isNetworkError(raw)
            ? "We couldn't reach the server. Check your connection and try again."
            : "We couldn't save this job. Try again in a moment."
        );
      }
    } finally {
      setSavingPipeline(false);
    }
  };

  // Keep a job passed in from elsewhere selectable even if it isn't in the first page of results.
  const jobOptions =
    selectedJob && !pipelineJobs.some((j) => j.id === selectedJob.id) ? [selectedJob, ...pipelineJobs] : pipelineJobs;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="flex h-full w-full flex-col gap-0 bg-background p-0 sm:max-w-xl sm:p-0 md:max-w-2xl lg:max-w-2xl">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "link" | "job")}
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* Header */}
          <div className="shrink-0 border-b border-border bg-card px-5 pb-4 pt-6 sm:px-7">
            <div className="pr-10">
              <SheetTitle className="font-display text-2xl leading-tight text-foreground">Cover letters</SheetTitle>
              <SheetDescription className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
                Write a cover letter for any job in about 20 seconds.
              </SheetDescription>
            </div>
            <TabsList className="mt-4 grid w-full grid-cols-2 sm:inline-grid sm:w-auto">
              <TabsTrigger value="link" className="gap-2 px-3 sm:px-5">
                <LinkIcon className="h-4 w-4" />
                From a job link
              </TabsTrigger>
              <TabsTrigger value="job" className="gap-2 px-3 sm:px-5">
                <Briefcase className="h-4 w-4" />
                From my jobs
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Body */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {/* FROM A JOB LINK */}
            <TabsContent value="link" className="mt-0 space-y-8 px-5 py-6 sm:px-7 sm:py-7">
              {extracting ? (
                <div className="paper rounded-pack px-5">
                  <AiWorking
                    variant="compact"
                    mascot="scanning"
                    title="Reading the job post"
                    steps={["Opening the link", "Picking out the role and must-haves", "Scoring how well you fit"]}
                    context={`Using ${PROVIDER_LABELS[selectedProvider] || selectedProvider}.`}
                    stepMs={3000}
                  />
                </div>
              ) : extractedJob ? (
                <div className="animate-rise space-y-8">
                  <JobStrip job={extractedJob}>
                    {extractedJob.matched_skills && extractedJob.matched_skills.length > 0 && (
                      <div className="mt-4 space-y-1.5">
                        <p className="text-[13px] font-bold text-muted-foreground">Skills you match</p>
                        <SkillChips skills={extractedJob.matched_skills.slice(0, 6)} tone="have" label="Skills you match" />
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {savedToPipeline ? (
                        <p role="status" className="inline-flex items-center gap-1.5 text-sm font-bold text-cala-ink">
                          <Check className="h-4 w-4" strokeWidth={2.5} /> Saved to your jobs
                        </p>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={savingPipeline}
                          onClick={handleSaveExtractedToPipeline}
                        >
                          {savingPipeline ? <Spinner /> : <BookmarkPlus className="h-4 w-4" />}
                          Save to my jobs
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setExtractedJob(null);
                          setSaveError(null);
                        }}
                      >
                        <RotateCcw className="h-4 w-4" /> Use a different job
                      </Button>
                    </div>
                    {saveError && (
                      <p role="alert" className={`mt-3 ${ALERT}`}>
                        {saveError}
                      </p>
                    )}
                  </JobStrip>

                  <CoverLetterGenerator key={extractedJob.id} job={extractedJob} isModal={true} onClose={onClose} />
                </div>
              ) : (
                <form onSubmit={handleExtractAndCurate} noValidate className="space-y-5">
                  <div className="space-y-1.5">
                    <label htmlFor="cl-job-url" className="block text-sm font-bold text-foreground">
                      Job link
                    </label>
                    <div className="relative">
                      <Input
                        id="cl-job-url"
                        type="url"
                        inputMode="url"
                        autoComplete="off"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://www.linkedin.com/jobs/view/…"
                        className="h-12 pr-11 text-[15px]"
                      />
                      {url && (
                        <button
                          type="button"
                          onClick={() => setUrl("")}
                          aria-label="Clear the link"
                          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-[13px] text-muted-foreground">
                      We read the post and score your fit, then write the letter from your profile and resume.
                    </p>
                  </div>

                  {showRawText ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3">
                        <label htmlFor="cl-job-text" className="text-sm font-bold text-foreground">
                          Job text <span className="font-semibold text-muted-foreground">(optional with a link)</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowRawText(false)}
                          className="rounded-full px-2.5 py-1 text-[13px] font-bold text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                          Hide
                        </button>
                      </div>
                      <Textarea
                        id="cl-job-text"
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        placeholder="Paste the duties and requirements here."
                        rows={5}
                        className="text-[15px]"
                      />
                      <p className="text-[13px] text-muted-foreground">
                        Use this when the page needs a login. If you add a link too, we keep it with the job.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowRawText(true)}
                      className="text-left text-sm font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4"
                    >
                      No link, or the page needs a login? Paste the job text
                    </button>
                  )}

                  <ProviderSelect
                    id="cl-extract-provider"
                    value={selectedProvider}
                    onChange={setSelectedProvider}
                    label="AI engine for reading the job"
                    className="max-w-md"
                  />

                  {extractError && (
                    <p role="alert" className={ALERT}>
                      {extractError}
                    </p>
                  )}

                  <Button
                    type="submit"
                    variant="next"
                    size="lg"
                    disabled={!url.trim() && !rawText.trim()}
                    className="w-full sm:w-auto"
                  >
                    Read this job <ArrowRight className="h-5 w-5" />
                  </Button>
                </form>
              )}
            </TabsContent>

            {/* FROM MY JOBS */}
            <TabsContent value="job" className="mt-0 space-y-8 px-5 py-6 sm:px-7 sm:py-7">
              {loadingPipeline && jobOptions.length === 0 ? (
                <PageLoading label="Loading your jobs…" />
              ) : jobOptions.length === 0 ? (
                <EmptyState
                  title="No jobs in your workspace yet"
                  mascot="scanning"
                  compact
                  actions={
                    <>
                      <Button variant="outline" onClick={() => setActiveTab("link")}>
                        <LinkIcon className="h-4 w-4" /> Use a job link
                      </Button>
                      <Button asChild>
                        <Link href="/searches" onClick={onClose}>
                          Search jobs
                        </Link>
                      </Button>
                    </>
                  }
                >
                  Paste a job link instead, or run a search. Every job you add shows up here.
                </EmptyState>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="cl-pick-job" className="block text-sm font-bold text-foreground">
                      Pick a job
                    </label>
                    <div className="relative">
                      <select
                        id="cl-pick-job"
                        value={selectedJob?.id || ""}
                        onChange={(e) => {
                          const found = jobOptions.find((j) => j.id === e.target.value);
                          if (found) setSelectedJob(found);
                        }}
                        className="h-12 w-full cursor-pointer appearance-none truncate rounded-xl border-1.5 border-input bg-card pl-3.5 pr-10 text-[15px] font-semibold text-foreground transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {jobOptions.map((j) => (
                          <option key={j.id} value={j.id}>
                            {j.title} at {j.company}
                            {typeof j.match_score === "number" ? ` · ${Math.round(j.match_score)} fit` : ""}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                    <p className="text-[13px] text-muted-foreground tabular">
                      {jobOptions.length} job{jobOptions.length === 1 ? "" : "s"} in your workspace
                    </p>
                  </div>

                  {selectedJob && (
                    <>
                      <JobStrip job={selectedJob} />
                      <CoverLetterGenerator key={selectedJob.id} job={selectedJob} isModal={true} onClose={onClose} />
                    </>
                  )}
                </>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};
