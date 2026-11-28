"use client";

import React, { useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Add01Icon as Plus, Search01Icon as SearchIcon } from "hugeicons-react";
import { markChecklistStep, notifyWorkspaceChanged, openAddJob } from "@/lib/events";
import { PageLoading } from "@/components/brand/PageLoading";
import { PageIntro } from "@/components/brand/PageIntro";
import { EmptyState } from "@/components/brand/EmptyState";
import { Spinner } from "@/components/brand/Spinner";
import {
  createApplication,
  deleteJob,
  getApplications,
  getJobMatchAnalysis,
  getJobs,
  saveJob,
  unsaveJob,
  verifyJobLink,
} from "@/lib/api";
import { Job, LinkVerificationResponse, MatchResult } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { FilterValues, JobFilters, JobsTab } from "@/components/jobs/detail/JobFilters";
import { JobListItem } from "@/components/jobs/detail/JobListItem";
import { JobDetail } from "@/components/jobs/detail/JobDetail";

const SPLIT_QUERY = "(min-width: 1280px)";

function JobsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("search") || "";
  const searchId = searchParams.get("search_id") || "";

  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery); // debounced search actually sent
  const [activeTab, setActiveTab] = useState<JobsTab>("all");
  const [mobileTab, setMobileTab] = useState<"list" | "detail">("list");
  const [recommendationFilter, setRecommendationFilter] = useState("");
  const [workplaceFilter, setWorkplaceFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [psocFilter, setPsocFilter] = useState("");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [analyses, setAnalyses] = useState<Record<string, MatchResult | null>>({});
  const [tracked, setTracked] = useState<Record<string, boolean>>({});
  const [trackingId, setTrackingId] = useState<string | null>(null);
  const [verifyingLinkId, setVerifyingLinkId] = useState<string | null>(null);
  const [linkCheckResult, setLinkCheckResult] = useState<LinkVerificationResponse | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const requestId = useRef(0);
  const appliedJobParam = useRef<string | null>(null);
  const jobsRef = useRef<Job[]>([]);
  const inflight = useRef<Set<string>>(new Set());
  const detailRef = useRef<HTMLDivElement>(null);
  jobsRef.current = jobs;

  const filterValues: FilterValues = {
    recommendation: recommendationFilter,
    workplace: workplaceFilter,
    source: sourceFilter,
    location: locationFilter,
    psoc: psocFilter,
  };
  const activeCount = Object.values(filterValues).filter(Boolean).length;
  const filtersActive = activeCount > 0 || !!query || !!searchId;

  // The header search and links like /jobs?search=… drive the box.
  useEffect(() => {
    const q = searchParams.get("search") || "";
    setSearch(q);
    setQuery(q);
  }, [searchParams]);

  // Debounce typing.
  useEffect(() => {
    const handler = setTimeout(() => setQuery(search), 400);
    return () => clearTimeout(handler);
  }, [search]);

  const loadJobs = async (opts?: { quiet?: boolean; selectNew?: boolean }) => {
    const id = ++requestId.current;
    if (!opts?.quiet) setLoading(true);
    setLoadError(null);
    try {
      const minScore = activeTab === "high_match" ? 80 : undefined;
      const savedOnly = activeTab === "saved" ? true : undefined;
      const isPhOnly = locationFilter === "PH_ONLY";
      const locParam = !isPhOnly && locationFilter ? locationFilter : undefined;
      const psocParam = psocFilter ? parseInt(psocFilter, 10) : undefined;

      const data = await getJobs({
        search: query,
        search_id: searchId || undefined,
        location: locParam,
        ph_only: isPhOnly,
        psoc_group: psocParam,
        recommendation: recommendationFilter || undefined,
        workplace_type: workplaceFilter || undefined,
        source: sourceFilter || undefined,
        min_score: minScore,
        saved_only: savedOnly,
      });
      if (id !== requestId.current) return;

      const previousIds = new Set(jobsRef.current.map((j) => j.id));
      setJobs(data);

      const wanted = searchParams.get("job");
      const linked = wanted && appliedJobParam.current !== wanted ? data.find((d) => d.id === wanted) : undefined;
      const fresh = opts?.selectNew ? data.find((d) => !previousIds.has(d.id)) : undefined;
      if (linked) {
        appliedJobParam.current = wanted;
        setSelectedJob(linked);
        setMobileTab("detail");
        markChecklistStep("fit");
      } else if (fresh) {
        setSelectedJob(fresh);
      } else {
        setSelectedJob((prev) => (prev && data.find((d) => d.id === prev.id)) || data[0] || null);
      }
    } catch (err) {
      console.error("Error fetching jobs:", err);
      if (id === requestId.current) setLoadError("We couldn't load your jobs. Check that you're online, then try again.");
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setLoadedOnce(true);
      }
    }
  };

  const loadRef = useRef(loadJobs);
  loadRef.current = loadJobs;

  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, query, recommendationFilter, workplaceFilter, sourceFilter, locationFilter, psocFilter, activeTab]);

  // A job added from the header (or anything else that changes the workspace) shows up here.
  useEffect(() => {
    const onChanged = () => loadRef.current({ quiet: true, selectNew: true });
    window.addEventListener("workspace-changed", onChanged);
    return () => window.removeEventListener("workspace-changed", onChanged);
  }, []);

  // Fit Facts and the reasons behind the score: fetched on selection, cached per job.
  const selectedId = selectedJob?.id;
  useEffect(() => {
    if (!selectedId) return;
    if (!(selectedId in analyses) && !inflight.current.has(selectedId)) {
      inflight.current.add(selectedId);
      getJobMatchAnalysis(selectedId)
        .then((res) => {
          setAnalyses((prev) => ({ ...prev, [selectedId]: res }));
          // The analysis re-scores against the current profile; keep the list in step.
          const patch: Partial<Job> = {
            match_score: res.overall_score,
            recommendation: res.recommendation,
            match_summary: res.summary,
            matched_skills: res.matched_skills,
            missing_critical_skills: res.missing_critical_skills,
            missing_preferred_skills: res.missing_preferred_skills,
          };
          setJobs((prev) => prev.map((j) => (j.id === selectedId ? { ...j, ...patch } : j)));
          setSelectedJob((prev) => (prev && prev.id === selectedId ? { ...prev, ...patch } : prev));
        })
        .catch(() => setAnalyses((prev) => ({ ...prev, [selectedId]: null })))
        .finally(() => inflight.current.delete(selectedId));
    }
    if (!(selectedId in tracked)) {
      getApplications({ jobId: selectedId })
        .then((apps) => setTracked((prev) => ({ ...prev, [selectedId]: apps.length > 0 })))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const selectJob = (job: Job) => {
    setSelectedJob(job);
    setLinkCheckResult(null);
    setActionError(null);
    setMobileTab("detail");
    markChecklistStep("fit");
    requestAnimationFrame(() => {
      if (!window.matchMedia(SPLIT_QUERY).matches) {
        window.scrollTo({ top: 0 });
        return;
      }
      const el = detailRef.current;
      if (el && el.getBoundingClientRect().top < 64) el.scrollIntoView({ block: "start" });
    });
  };

  const backToList = () => {
    setMobileTab("list");
    window.scrollTo({ top: 0 });
  };

  const clearFilters = () => {
    setSearch("");
    setQuery("");
    setSourceFilter("");
    setLocationFilter("");
    setPsocFilter("");
    setRecommendationFilter("");
    setWorkplaceFilter("");
    if (searchParams.get("search") || searchId) window.history.replaceState(null, "", "/jobs");
  };

  const setFilter = (key: keyof FilterValues, value: string) => {
    const setters: Record<keyof FilterValues, (v: string) => void> = {
      recommendation: setRecommendationFilter,
      workplace: setWorkplaceFilter,
      source: setSourceFilter,
      location: setLocationFilter,
      psoc: setPsocFilter,
    };
    setters[key](value);
  };

  const patchJob = (id: string, patch: Partial<Job>) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
    setSelectedJob((prev) => (prev && prev.id === id ? { ...prev, ...patch } : prev));
  };

  const handleToggleBookmark = async (job: Job) => {
    const newSavedStatus = !job.is_saved;
    setActionError(null);
    patchJob(job.id, { is_saved: newSavedStatus }); // optimistic
    try {
      if (newSavedStatus) await saveJob(job.id);
      else await unsaveJob(job.id);
    } catch (err) {
      console.error("Failed to toggle bookmark", err);
      patchJob(job.id, { is_saved: !newSavedStatus });
      setActionError(newSavedStatus ? "We couldn't save this job. Try again in a moment." : "We couldn't remove this job from your saved jobs. Try again in a moment.");
    }
  };

  const handleTrack = async (job: Job) => {
    setTrackingId(job.id);
    setActionError(null);
    try {
      await createApplication({ job_id: job.id, status: "SAVED" });
      setTracked((prev) => ({ ...prev, [job.id]: true }));
    } catch (err: any) {
      if (/already tracked/i.test(err?.message || "")) {
        setTracked((prev) => ({ ...prev, [job.id]: true }));
      } else {
        setActionError("We couldn't add this job to your applications. Try again in a moment.");
      }
    } finally {
      setTrackingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const jobId = deleteTarget.id;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteJob(jobId);
      const remaining = jobs.filter((j) => j.id !== jobId);
      setJobs(remaining);
      if (selectedJob?.id === jobId) {
        setSelectedJob(remaining[0] || null);
        setMobileTab("list");
      }
      setDeleteTarget(null);
      notifyWorkspaceChanged();
    } catch (err) {
      console.error("Error deleting job:", err);
      setDeleteError("We couldn't delete this job. Try again in a moment.");
    } finally {
      setDeleting(false);
    }
  };

  const handleVerifyLink = async (job: Job) => {
    setVerifyingLinkId(job.id);
    setLinkCheckResult(null);
    setActionError(null);
    try {
      const res: LinkVerificationResponse = await verifyJobLink(job.id);
      setLinkCheckResult(res);
      patchJob(job.id, {
        is_active: res.is_active,
        link_status: res.link_status,
        link_type: res.link_type,
        search_url: res.search_url,
        last_checked_at: res.checked_at,
      });
    } catch (err) {
      console.error("Link check error:", err);
      setActionError("We couldn't check the link right now. Try again in a moment.");
    } finally {
      setVerifyingLinkId(null);
    }
  };

  const nothingYet = loadedOnce && !loading && !loadError && jobs.length === 0 && !filtersActive && activeTab === "all";
  const hideOnMobileDetail = mobileTab === "detail" ? "hidden xl:block" : "";

  if (!loadedOnce && !loadError) {
    return <PageLoading label="Loading your jobs…" />;
  }

  function emptyForView() {
    if (filtersActive) {
      return (
        <EmptyState
          mascot="thinking"
          title="No jobs match these filters"
          actions={
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        >
          {activeTab === "saved"
            ? "None of your saved jobs match. Try fewer filters or a different search."
            : activeTab === "high_match"
            ? "None of your strong matches fit these filters. Try fewer filters or a different search."
            : "Try fewer filters or a different search."}
        </EmptyState>
      );
    }
    return (
      <EmptyState
        mascot="idle"
        title={activeTab === "saved" ? "No saved jobs yet" : "No strong matches yet"}
        actions={
          <Button variant="outline" onClick={() => setActiveTab("all")}>
            Show all jobs
          </Button>
        }
      >
        {activeTab === "saved"
          ? "Press Save on any job to keep it here."
          : "Jobs with a fit score of 80 or more show up here. Adding your skills to your profile helps the score find them."}
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <PageIntro
        className={mobileTab === "detail" ? "hidden xl:flex" : undefined}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/searches">
              <Plus className="h-4 w-4" />
              Find new jobs
            </Link>
          </Button>
        }
      >
        Every job you find or add, scored against your profile. Open one to see its Fit Facts.
      </PageIntro>

      {nothingYet ? (
        <EmptyState
          mascot="scanning"
          title="No jobs yet"
          actions={
            <>
              <Button asChild>
                <Link href="/searches?new=1">
                  <SearchIcon className="h-4 w-4" />
                  Search jobs
                </Link>
              </Button>
              <Button variant="outline" onClick={openAddJob}>
                <Plus className="h-4 w-4" />
                Add a job link
              </Button>
            </>
          }
        >
          Search the job boards, or paste a link to any job post. Each job gets a fit score and Fit Facts that show where the points came from.
        </EmptyState>
      ) : (
        <>
          <div className={hideOnMobileDetail}>
            <JobFilters
              search={search}
              onSearchChange={setSearch}
              onSearchSubmit={() => setQuery(search)}
              tab={activeTab}
              onTabChange={setActiveTab}
              values={filterValues}
              onFilterChange={setFilter}
              activeCount={activeCount}
              canClear={filtersActive}
              onClear={clearFilters}
            />
            {searchId && (
              <p className="mt-3 text-[13px] font-semibold text-muted-foreground">
                Showing the jobs from one search.{" "}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4"
                >
                  Show all jobs
                </button>
              </p>
            )}
          </div>

          {loadError ? (
            <div role="alert" className="flex flex-col items-start gap-3 rounded-xl bg-melon-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-melon-ink">{loadError}</p>
              <Button variant="outline" size="sm" onClick={() => loadJobs()}>
                Try again
              </Button>
            </div>
          ) : jobs.length === 0 ? (
            loading ? <PageLoading label="Loading your jobs…" /> : emptyForView()
          ) : (
            <div className={cn("grid items-start gap-6 xl:grid-cols-[21rem_minmax(0,1fr)]", mobileTab === "detail" && "max-xl:!mt-0")}>
              {/* List */}
              <div
                className={cn(
                  "xl:sticky xl:top-20 xl:-mx-3 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto xl:px-3 xl:pb-5 xl:pt-1",
                  mobileTab === "detail" ? "hidden xl:block" : "block"
                )}
              >
                <p className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold text-muted-foreground tabular" aria-live="polite">
                  {loading ? (
                    <>
                      <Spinner /> Updating…
                    </>
                  ) : (
                    `${jobs.length} job${jobs.length === 1 ? "" : "s"}, newest first`
                  )}
                </p>
                <ul
                  aria-label="Your jobs"
                  aria-busy={loading}
                  className={cn("space-y-2.5 transition-opacity duration-200", loading && "opacity-60")}
                >
                  {jobs.map((job) => (
                    <li key={job.id}>
                      <JobListItem job={job} selected={selectedJob?.id === job.id} onSelect={() => selectJob(job)} />
                    </li>
                  ))}
                </ul>
              </div>

              {/* Detail */}
              <div ref={detailRef} className={cn("min-w-0 scroll-mt-20", mobileTab === "list" ? "hidden xl:block" : "block")}>
                {selectedJob ? (
                  <JobDetail
                    key={selectedJob.id}
                    job={selectedJob}
                    analysis={analyses[selectedJob.id]}
                    tracked={!!tracked[selectedJob.id]}
                    tracking={trackingId === selectedJob.id}
                    verifying={verifyingLinkId === selectedJob.id}
                    linkCheck={linkCheckResult}
                    error={actionError}
                    onBack={backToList}
                    onToggleSave={() => handleToggleBookmark(selectedJob)}
                    onDelete={() => {
                      setDeleteError(null);
                      setDeleteTarget(selectedJob);
                    }}
                    onTrack={() => handleTrack(selectedJob)}
                    onVerify={() => handleVerifyLink(selectedJob)}
                  />
                ) : (
                  <EmptyState compact mascot="idle" title="Pick a job">
                    Open any job on the list to see its Fit Facts.
                  </EmptyState>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl leading-tight">Delete this job?</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              {deleteTarget ? (
                <>
                  <span className="font-bold text-foreground">{deleteTarget.title}</span>
                  {deleteTarget.company ? ` at ${deleteTarget.company}` : ""} will be removed from your jobs. You can't undo this.
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          {deleteError && (
            <p role="alert" className="rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink">
              {deleteError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Keep it
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting && <Spinner />}
              {deleting ? "Deleting…" : "Delete job"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading your jobs…" />}>
      <JobsContent />
    </Suspense>
  );
}
