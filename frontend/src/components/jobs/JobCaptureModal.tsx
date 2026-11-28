"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Link01Icon as LinkIcon,
  File01Icon as FileText,
  ArrowRight01Icon as ArrowRight,
  RotateLeft01Icon as RotateCcw,
  BookmarkAdd01Icon as BookmarkPlus,
  Tick02Icon as Check,
  InformationCircleIcon as Info,
} from "hugeicons-react";
import { extractAndAnalyzeJob, createApplication, getJobMatchAnalysis } from "@/lib/api";
import { markChecklistStep, notifyWorkspaceChanged } from "@/lib/events";
import { Job, ApplicationStage, MatchBreakdown } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { JobQualifyingLoader } from "@/components/jobs/JobQualifyingLoader";
import { SkillChips } from "@/components/jobs/capture/SkillChips";
import { friendlyJobError, isNetworkError, rawErrorMessage } from "@/components/jobs/capture/friendlyError";
import { Spinner } from "@/components/brand/Spinner";
import { ProviderSelect } from "@/components/brand/ProviderSelect";
import { FitFacts } from "@/components/brand/FitFacts";
import { VerdictChip } from "@/components/brand/VerdictChip";
import { CountUp } from "@/components/motion/CountUp";
import { celebrate } from "@/lib/celebrate";
import { formatSalaryRange } from "@/lib/utils";

interface JobCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobCreated?: (job: Job) => void;
  /** Prefill from elsewhere (e.g. a job pasted on the landing page). */
  initialUrl?: string;
  initialText?: string;
}

const FB_PATTERN = /(?:facebook\.com|fb\.watch|fb\.me)/i;

const ALERT = "rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink";

export const JobCaptureModal: React.FC<JobCaptureModalProps> = ({
  isOpen,
  onClose,
  onJobCreated,
  initialUrl,
  initialText,
}) => {
  const [tab, setTab] = useState<"url" | "text">("url");
  const [url, setUrl] = useState("");
  const [rawText, setRawText] = useState("");
  const [showOptionalText, setShowOptionalText] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState("openrouter");
  const [loading, setLoading] = useState(false);
  const [extractedJob, setExtractedJob] = useState<Job | null>(null);
  const [breakdown, setBreakdown] = useState<MatchBreakdown | null>(null);
  const [error, setError] = useState<{ message: string; suggestText: boolean } | null>(null);
  const [addedToPipeline, setAddedToPipeline] = useState(false);
  const [savingStatus, setSavingStatus] = useState<ApplicationStage | null>(null);
  const [savedStage, setSavedStage] = useState<ApplicationStage | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Ignore answers that arrive after the window was closed or reset.
  const requestId = useRef(0);
  const savedTickRef = useRef<HTMLSpanElement>(null);

  // Marking a job as applied is a real-world step: a small burst of paper from the tick.
  useEffect(() => {
    if (savedStage !== "APPLIED") return;
    const t = window.setTimeout(() => void celebrate(savedTickRef.current, { count: 34 }), 120);
    return () => window.clearTimeout(t);
  }, [savedStage]);

  const isFacebookUrl = Boolean(url && FB_PATTERN.test(url));

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim() || undefined;
    const cleanText = rawText.trim() || undefined;

    if (tab === "url" && !cleanUrl) {
      setError({ message: "Paste a link to the job post first.", suggestText: false });
      return;
    }
    if (tab === "url" && cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      setError({ message: "That doesn't look like a full job link. Copy the whole address, starting with https://", suggestText: false });
      return;
    }
    if (tab === "text" && !cleanText) {
      setError({ message: "Paste the text of the job post first.", suggestText: false });
      return;
    }

    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    setExtractedJob(null);
    setBreakdown(null);
    setAddedToPipeline(false);
    setSavedStage(null);
    setSaveError(null);

    try {
      const res = await extractAndAnalyzeJob(cleanUrl, cleanText, selectedProvider);
      if (id !== requestId.current) return;
      setExtractedJob(res);
      markChecklistStep("fit");
      if (onJobCreated) onJobCreated(res);
      getJobMatchAnalysis(res.id)
        .then((m) => {
          if (id === requestId.current) setBreakdown(m.breakdown);
        })
        .catch(() => {});
    } catch (err) {
      if (id !== requestId.current) return;
      const friendly = friendlyJobError(err);
      setError(friendly);
      // A login wall or a Facebook post: open the text box so it can be pasted right away.
      if (tab === "url" && friendly.suggestText) setShowOptionalText(true);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const handleAddToPipeline = async (status: ApplicationStage) => {
    if (!extractedJob) return;
    setSavingStatus(status);
    setSaveError(null);
    try {
      await createApplication({
        job_id: extractedJob.id,
        status,
        notes: `Application captured via AI Modal. Match score: ${extractedJob.match_score}%.`,
      });
      setAddedToPipeline(true);
      setSavedStage(status);
      notifyWorkspaceChanged();
    } catch (err) {
      const raw = rawErrorMessage(err).toLowerCase();
      setSaveError(
        raw.includes("already tracked")
          ? "This job is already in your list. Open Jobs to change its stage."
          : isNetworkError(raw)
          ? "We couldn't reach the server. Check your connection and try again."
          : "We couldn't save this job. Try again in a moment."
      );
    } finally {
      setSavingStatus(null);
    }
  };

  const clearAll = () => {
    requestId.current++;
    setUrl("");
    setRawText("");
    setShowOptionalText(false);
    setExtractedJob(null);
    setBreakdown(null);
    setError(null);
    setAddedToPipeline(false);
    setSavedStage(null);
    setSaveError(null);
    setLoading(false);
  };

  const resetAndClose = () => {
    clearAll();
    onClose();
  };

  // A prefilled open (e.g. a job pasted on the landing page) starts clean on the right tab.
  useEffect(() => {
    if (!isOpen || (!initialUrl && !initialText)) return;
    clearAll();
    if (initialUrl) {
      setTab("url");
      setUrl(initialUrl);
    } else if (initialText) {
      setTab("text");
      setRawText(initialText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialUrl, initialText]);

  const switchToText = () => {
    setTab("text");
    setError(null);
  };

  const job = extractedJob;
  const meta = job ? [job.company, job.location || "Remote", job.workplace_type].filter(Boolean).join(" · ") : "";
  const salary = job ? formatSalaryRange(job.salary_min, job.salary_max, job.currency) : "";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && resetAndClose()}>
      <DialogContent className="max-w-2xl gap-0 p-0 sm:p-0">
        {/* Header */}
        <DialogHeader className={loading ? "sr-only" : "space-y-1.5 px-5 pb-1 pr-14 pt-6 sm:px-7 sm:pr-16 sm:pt-7"}>
          <DialogTitle className="font-display text-2xl leading-tight text-foreground">
            {loading ? "Checking how well you fit" : extractedJob ? "Here's how you fit" : "Add a job"}
          </DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed text-muted-foreground">
            {extractedJob
              ? "Save it to your list, or mark it as applied."
              : "Paste a link or the text of any job post. We'll read it and score how well you fit."}
          </DialogDescription>
        </DialogHeader>

        {/* Body */}
        <div className="min-w-0 px-5 pb-6 pt-5 sm:px-7 sm:pb-7">
          {loading ? (
            <JobQualifyingLoader
              url={url.trim() || undefined}
              rawText={rawText.trim() || undefined}
              provider={selectedProvider}
            />
          ) : !job ? (
            <form onSubmit={handleAnalyze} noValidate className="space-y-5">
              <Tabs
                value={tab}
                onValueChange={(v) => {
                  setTab(v as "url" | "text");
                  setError(null);
                }}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2 sm:inline-grid sm:w-auto">
                  <TabsTrigger value="url" className="gap-2 px-3 sm:px-5">
                    <LinkIcon className="h-4 w-4" />
                    Paste a link
                  </TabsTrigger>
                  <TabsTrigger value="text" className="gap-2 px-3 sm:px-5">
                    <FileText className="h-4 w-4" />
                    Paste the text
                  </TabsTrigger>
                </TabsList>

                {/* Link */}
                <TabsContent value="url" className="mt-5 space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="job-url-input" className="block text-sm font-bold text-foreground">
                      Job link
                    </label>
                    <Input
                      id="job-url-input"
                      type="url"
                      inputMode="url"
                      autoComplete="off"
                      value={url}
                      onChange={(e) => {
                        const val = e.target.value;
                        setUrl(val);
                        if (FB_PATTERN.test(val)) setShowOptionalText(true);
                      }}
                      placeholder="https://www.linkedin.com/jobs/view/…"
                      className="h-12 text-[15px]"
                    />
                    <p className="text-[13px] text-muted-foreground">
                      Any job board, company page or Facebook post. We remove tracking codes like utm and fbclid.
                    </p>
                  </div>

                  {isFacebookUrl && (
                    <p className="flex gap-2.5 rounded-xl bg-secondary px-4 py-3 text-sm leading-relaxed text-foreground">
                      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        Public Facebook posts usually open fine. If the post is in a private group or needs a login, paste
                        its text below too.
                      </span>
                    </p>
                  )}

                  {isFacebookUrl || showOptionalText || rawText ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3">
                        <label htmlFor="job-url-raw-input" className="text-sm font-bold text-foreground">
                          Job text{" "}
                          <span className="font-semibold text-muted-foreground">
                            {isFacebookUrl ? "(best for Facebook posts)" : "(optional)"}
                          </span>
                        </label>
                        {!isFacebookUrl && !rawText && (
                          <button
                            type="button"
                            onClick={() => setShowOptionalText(false)}
                            className="rounded-full px-2.5 py-1 text-[13px] font-bold text-muted-foreground hover:bg-accent hover:text-foreground"
                          >
                            Hide
                          </button>
                        )}
                      </div>
                      <Textarea
                        id="job-url-raw-input"
                        rows={4}
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        placeholder="Paste the duties and requirements here."
                        className="text-[15px]"
                      />
                      <p className="text-[13px] text-muted-foreground">We score this text and keep the link with the job.</p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowOptionalText(true)}
                      className="text-left text-sm font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4"
                    >
                      Page needs a login? Add the job text too
                    </button>
                  )}
                </TabsContent>

                {/* Text */}
                <TabsContent value="text" className="mt-5 space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="job-raw-input" className="block text-sm font-bold text-foreground">
                      Job text
                    </label>
                    <Textarea
                      id="job-raw-input"
                      rows={7}
                      value={rawText}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRawText(val);
                        // A lone link pasted here belongs in the link field.
                        if (val.trim().startsWith("http") && !val.includes("\n") && !url) {
                          setUrl(val.trim());
                        }
                      }}
                      placeholder="Paste the whole post: job title, company, duties and requirements."
                      className="text-[15px]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="job-text-url-input" className="block text-sm font-bold text-foreground">
                      Link to the original post <span className="font-semibold text-muted-foreground">(optional)</span>
                    </label>
                    <Input
                      id="job-text-url-input"
                      type="url"
                      inputMode="url"
                      autoComplete="off"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://…"
                      className="text-[15px]"
                    />
                    <p className="text-[13px] text-muted-foreground">So you can find the post again when you apply.</p>
                  </div>
                </TabsContent>
              </Tabs>

              <ProviderSelect id="add-job-provider" value={selectedProvider} onChange={setSelectedProvider} />

              {error && (
                <div role="alert" className={ALERT}>
                  <p>{error.message}</p>
                  {tab === "url" && error.suggestText && (
                    <button
                      type="button"
                      onClick={switchToText}
                      className="mt-1.5 font-bold underline decoration-2 underline-offset-4"
                    >
                      Paste the text instead
                    </button>
                  )}
                </div>
              )}

              <div className="flex sm:justify-end">
                <Button type="submit" variant="next" size="lg" className="w-full sm:w-auto">
                  Check my fit <ArrowRight className="h-5 w-5" />
                </Button>
              </div>
            </form>
          ) : (
            /* Result */
            <div className="animate-rise space-y-6">
              <section aria-label="Job and fit score" className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 sm:gap-6">
                <div className="min-w-0">
                  <h3 className="break-words text-xl font-extrabold leading-snug text-foreground">{job.title}</h3>
                  <p className="mt-1 break-words text-[13px] font-semibold text-muted-foreground">{meta}</p>
                  {salary && <p className="mt-1 text-sm font-bold text-foreground tabular">{salary}</p>}
                  <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-2">
                    <p className="font-display text-[2.8rem] leading-none text-foreground tabular">
                      <CountUp value={job.match_score} duration={0.7} />
                      <span className="ml-1 font-sans text-sm font-bold text-muted-foreground">/100</span>
                    </p>
                    <VerdictChip verdict={job.recommendation} className="mb-1" />
                  </div>
                </div>
                <FitFacts
                  breakdown={breakdown}
                  score={job.match_score}
                  hideTotal
                  animate
                  className="self-start"
                />
              </section>

              {job.match_summary && (
                <p className="max-w-prose text-[15px] leading-relaxed text-muted-foreground">{job.match_summary}</p>
              )}

              <section aria-label="Skills" className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-foreground">
                    Skills you have <span className="text-muted-foreground tabular">({job.matched_skills.length})</span>
                  </h4>
                  {job.matched_skills.length > 0 ? (
                    <SkillChips skills={job.matched_skills} tone="have" label="Skills you have" />
                  ) : (
                    <p className="text-[13px] text-muted-foreground">None of the listed skills match your profile yet.</p>
                  )}
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-foreground">
                    Must-haves you're missing{" "}
                    <span className="text-muted-foreground tabular">({job.missing_critical_skills.length})</span>
                  </h4>
                  {job.missing_critical_skills.length > 0 ? (
                    <SkillChips skills={job.missing_critical_skills} tone="missing" label="Must-haves you're missing" />
                  ) : (
                    <p className="text-[13px] font-semibold text-cala-ink">You have every must-have skill.</p>
                  )}
                </div>
              </section>

              <div className="space-y-3 border-t border-border pt-5">
                {!addedToPipeline ? (
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <Button variant="next" onClick={() => handleAddToPipeline("SAVED")} disabled={savingStatus !== null}>
                      {savingStatus === "SAVED" ? (
                        <>
                          <Spinner /> Saving…
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-4 w-4" /> Save to my jobs
                        </>
                      )}
                    </Button>
                    <Button variant="outline" onClick={() => handleAddToPipeline("APPLIED")} disabled={savingStatus !== null}>
                      {savingStatus === "APPLIED" ? (
                        <>
                          <Spinner /> Saving…
                        </>
                      ) : (
                        <>
                          <Check className="h-4 w-4" /> I've already applied
                        </>
                      )}
                    </Button>
                    <Button variant="ghost" onClick={clearAll} className="sm:ml-auto">
                      <RotateCcw className="h-4 w-4" /> Add another
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <p role="status" className="flex min-w-0 flex-1 items-start gap-2.5 text-[15px] font-semibold text-foreground">
                      <span
                        ref={savedTickRef}
                        className="animate-pop mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cala text-[hsl(96_70%_12%)]"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      <span>
                        {savedStage === "APPLIED"
                          ? "Marked as applied. We'll remind you to follow up in 5 business days."
                          : "Saved to your jobs."}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button asChild>
                        <Link href={`/jobs?job=${job.id}`} onClick={resetAndClose}>
                          Open in Jobs <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" onClick={clearAll}>
                        <RotateCcw className="h-4 w-4" /> Add another
                      </Button>
                    </div>
                  </div>
                )}
                {saveError && (
                  <p role="alert" className={ALERT}>
                    {saveError}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
