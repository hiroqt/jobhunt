"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AiWorking } from "@/components/brand/AiWorking";
import { Spinner } from "@/components/brand/Spinner";
import { Mascot } from "@/components/brand/Mascot";
import { PageIntro } from "@/components/brand/PageIntro";
import { EmptyState } from "@/components/brand/EmptyState";
import { PageLoading } from "@/components/brand/PageLoading";
import { SearchPack } from "@/components/searches/SearchPack";
import { JobBoardsPanel } from "@/components/searches/JobBoardsPanel";
import { NewSearchDialog, SearchPrefill } from "@/components/searches/NewSearchDialog";
import { formatDateTime, parseServerDate, plural, runStatus } from "@/components/searches/format";
import { useOnboarding } from "@/context/OnboardingContext";
import { notifyWorkspaceChanged } from "@/lib/events";
import { sourceName } from "@/lib/sources";
import { JobSearch, SearchExecution, SourceInfo, SearchRunResponse } from "@/types";
import { getSearches, deleteSearch, runSearch, getSources, getSearchExecutions } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Add01Icon as Plus,
  RefreshIcon as RefreshCw,
  ArrowRight01Icon as ArrowRight,
} from "hugeicons-react";

const ERROR_BOX = "rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink";

function SearchesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile } = useOnboarding();

  const [searches, setSearches] = useState<JobSearch[]>([]);
  const [sources, setSources] = useState<SourceInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [sourcesLoading, setSourcesLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sourcesFailed, setSourcesFailed] = useState(false);
  const [runningSearchId, setRunningSearchId] = useState<string | null>(null);
  const [justCreatedId, setJustCreatedId] = useState<string | null>(null);
  const scrollToNew = useRef(false);

  // New search
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [prefill, setPrefill] = useState<SearchPrefill | null>(null);

  // Run history
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyFor, setHistoryFor] = useState<JobSearch | null>(null);
  const [selectedExecutions, setSelectedExecutions] = useState<SearchExecution[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<JobSearch | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Find jobs now: one dialog from scanning to results
  const [lastRunResult, setLastRunResult] = useState<SearchRunResponse | null>(null);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);

  const loadData = useCallback(async (opts?: { quiet?: boolean }) => {
    if (opts?.quiet) setRefreshing(true);
    else setLoading(true);

    const searchesReq = getSearches()
      .then((data) => {
        setSearches(data);
        setLoadError(null);
      })
      .catch((e) => {
        console.warn("Failed to load searches", e);
        setLoadError("We couldn't load your saved searches. Check your connection and try again.");
      })
      .finally(() => setLoading(false));

    const sourcesReq = getSources()
      .then((data) => {
        setSources(data);
        setSourcesFailed(false);
      })
      .catch((e) => {
        console.warn("Failed to check job boards", e);
        setSourcesFailed(true);
      })
      .finally(() => setSourcesLoading(false));

    await Promise.all([searchesReq, sourcesReq]);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Links from setup and Home: /searches?new=1&role=…&location=…&work=…
  useEffect(() => {
    if (searchParams.get("new") !== "1") return;
    setPrefill({
      role: searchParams.get("role") || "",
      location: searchParams.get("location") || "",
      work: searchParams.get("work"),
    });
    setCreateModalOpen(true);
    router.replace("/searches");
  }, [searchParams, router]);

  // Bring a freshly saved search into view so its run button is right there.
  useEffect(() => {
    if (!scrollToNew.current || !justCreatedId) return;
    const el = document.getElementById(`search-${justCreatedId}`);
    if (!el) return;
    scrollToNew.current = false;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [searches, justCreatedId]);

  function openNewSearch() {
    setCreateModalOpen(true);
  }

  function handleCreateOpenChange(open: boolean) {
    setCreateModalOpen(open);
    if (!open) setPrefill(null);
  }

  async function handleSaved(saved: JobSearch) {
    setCreateModalOpen(false);
    setPrefill(null);
    setJustCreatedId(saved.id);
    scrollToNew.current = true;
    setSearches((prev) => [saved, ...prev.filter((s) => s.id !== saved.id)]);
    loadData({ quiet: true });
  }

  async function handleRunSearch(searchId: string) {
    setRunError(null);
    setLastRunResult(null);
    setRunningSearchId(searchId);
    setResultModalOpen(true);
    try {
      const res = await runSearch(searchId);
      setLastRunResult(res);
      setRunningSearchId(null);
      setJustCreatedId((id) => (id === searchId ? null : id));
      notifyWorkspaceChanged();
      loadData({ quiet: true }); // refresh the list behind the dialog; results show right away
    } catch (err: any) {
      setRunError(err?.message || "The search didn't finish.");
      setRunningSearchId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteSearch(deleteTarget.id);
      const id = deleteTarget.id;
      setSearches((prev) => prev.filter((s) => s.id !== id));
      setJustCreatedId((cur) => (cur === id ? null : cur));
      setDeleteTarget(null);
    } catch {
      setDeleteError("We couldn't delete this search. Try again in a moment.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleViewHistory(search: JobSearch) {
    setHistoryFor(search);
    setSelectedExecutions([]);
    setHistoryError(null);
    setHistoryLoading(true);
    setHistoryModalOpen(true);
    try {
      const execs = await getSearchExecutions(search.id);
      setSelectedExecutions(execs);
    } catch {
      setHistoryError("We couldn't load the run history. Close this and try again.");
    } finally {
      setHistoryLoading(false);
    }
  }

  // The one mango button: a search you just saved, or your first search if none has run yet.
  const neverRun = searches.length > 0 && searches.every((s) => !(s.executions?.length) && !s.last_run_at);
  const nextSearchId =
    justCreatedId && searches.some((s) => s.id === justCreatedId) ? justCreatedId : neverRun ? searches[0].id : null;

  const showEmpty = !loading && !loadError && searches.length === 0;

  return (
    <div className="space-y-8 pb-12">
      <PageIntro
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => loadData({ quiet: true })} disabled={loading || refreshing}>
              {refreshing ? <Spinner /> : <RefreshCw className="h-4 w-4" />}
              Refresh
            </Button>
            {!showEmpty && (
              <Button onClick={openNewSearch}>
                <Plus className="h-4 w-4" />
                New search
              </Button>
            )}
          </>
        }
      >
        Save what you&apos;re looking for, then run it to check the job boards in one go. Every job found gets a fit score.
      </PageIntro>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="saved-title" className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 id="saved-title" className="font-display text-2xl text-foreground">
              Your searches
            </h2>
            {!loading && searches.length > 0 && (
              <span className="text-sm font-semibold text-muted-foreground tabular">{searches.length} saved</span>
            )}
          </div>

          {loadError && (
            <div role="alert" className={`${ERROR_BOX} flex flex-wrap items-center justify-between gap-3`}>
              <span>{loadError}</span>
              <Button size="sm" variant="outline" onClick={() => loadData()}>
                Try again
              </Button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4" aria-busy="true" aria-label="Loading your searches">
              {[0, 1].map((i) => (
                <div key={i} className="h-[212px] animate-pulse paper rounded-pack" />
              ))}
            </div>
          ) : showEmpty ? (
            <EmptyState
              mascot="scanning"
              title="No saved searches yet"
              actions={
                <Button variant="next" onClick={openNewSearch}>
                  <Plus className="h-4 w-4" />
                  Create your first search
                </Button>
              }
            >
              Tell us the job and the place once, then run it whenever you want fresh jobs. Every job found gets a fit score.
            </EmptyState>
          ) : (
            <div className="space-y-4">
              {searches.map((search) => (
                <SearchPack
                  key={search.id}
                  search={search}
                  isNext={search.id === nextSearchId}
                  isNew={search.id === justCreatedId}
                  isRunning={runningSearchId === search.id}
                  anyRunning={runningSearchId !== null}
                  onRun={() => handleRunSearch(search.id)}
                  onHistory={() => handleViewHistory(search)}
                  onDelete={() => {
                    setDeleteError(null);
                    setDeleteTarget(search);
                  }}
                />
              ))}
            </div>
          )}
        </section>

        <JobBoardsPanel sources={sources} loading={sourcesLoading && sources.length === 0} failed={sourcesFailed && sources.length === 0} />
      </div>

      <NewSearchDialog
        open={createModalOpen}
        onOpenChange={handleCreateOpenChange}
        prefill={prefill}
        sources={sources}
        suggestions={profile?.target_roles ?? []}
        onSaved={handleSaved}
      />

      {/* Find jobs now: one dialog from scanning to results */}
      <Dialog open={resultModalOpen} onOpenChange={setResultModalOpen}>
        <DialogContent className="sm:max-w-[560px]">
          {runningSearchId ? (
            (() => {
              const s = searches.find((x) => x.id === runningSearchId);
              const names = (s?.sources || []).map(sourceName);
              const shown = names.slice(0, 4);
              const more = names.length - shown.length;
              return (
                <>
                  <DialogHeader className="sr-only">
                    <DialogTitle>Searching job boards</DialogTitle>
                    <DialogDescription>Finding and scoring new jobs for this search.</DialogDescription>
                  </DialogHeader>
                  <AiWorking
                    variant="compact"
                    mascot="scanning"
                    title={`Searching for ${s?.name || "new jobs"}`}
                    steps={[
                      ...shown.map((n) => `Checking ${n}`),
                      ...(more > 0 ? [`Checking ${more} more job board${more === 1 ? "" : "s"}`] : []),
                      "Removing duplicates and expired posts",
                      "Scoring each job against your profile",
                    ]}
                    context="Searches can take up to a minute. You can close this; we'll keep going."
                    stepMs={4200}
                  />
                </>
              );
            })()
          ) : runError ? (
            <>
              <DialogHeader className="pr-10">
                <DialogTitle className="font-display text-2xl leading-tight">That search didn&apos;t finish</DialogTitle>
                <DialogDescription className="text-sm leading-relaxed">
                  {runError} Job boards sometimes block or slow down requests. Try again in a minute, or remove a job board and retry.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setResultModalOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : lastRunResult ? (
            <>
              <div className="flex items-center gap-5">
                <Mascot state={lastRunResult.jobs_discovered > 0 ? "celebrating" : "idle"} size={104} />
                <DialogHeader className="min-w-0 pr-8">
                  <DialogTitle className="font-display text-2xl leading-tight">
                    {lastRunResult.jobs_discovered > 0
                      ? `Found ${lastRunResult.jobs_discovered} new job${lastRunResult.jobs_discovered === 1 ? "" : "s"}!`
                      : "No new jobs this time"}
                  </DialogTitle>
                  <DialogDescription className="text-sm leading-relaxed">
                    {lastRunResult.jobs_discovered > 0
                      ? "Each one already has a fit score. Start with the highest."
                      : "Everything we found was already in your list. Try again tomorrow, or widen your keywords or locations."}
                  </DialogDescription>
                </DialogHeader>
              </div>
              <dl className="grid grid-cols-2 gap-3">
                <div className="paper-slip paper-cala p-4">
                  <dt className="text-xs font-bold text-cala-ink">New jobs</dt>
                  <dd className="font-display text-3xl text-foreground tabular">{lastRunResult.jobs_discovered}</dd>
                </div>
                <div className="paper-slip p-4">
                  <dt className="text-xs font-bold text-muted-foreground">Duplicates skipped</dt>
                  <dd className="font-display text-3xl text-foreground tabular">{lastRunResult.jobs_deduplicated}</dd>
                </div>
              </dl>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setResultModalOpen(false)}>
                  Close
                </Button>
                {lastRunResult.jobs_discovered > 0 && (
                  <Button
                    variant="next"
                    onClick={() => {
                      setResultModalOpen(false);
                      router.push(lastRunResult.search_id ? `/jobs?search_id=${lastRunResult.search_id}` : "/jobs");
                    }}
                  >
                    See the jobs <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Run history */}
      <Dialog open={historyModalOpen} onOpenChange={setHistoryModalOpen}>
        <DialogContent className="sm:max-w-[640px]">
          <DialogHeader className="pr-10">
            <DialogTitle className="font-display text-2xl leading-tight">Run history</DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed">
              {historyFor?.name ? `${historyFor.name}. ` : ""}Newest runs first.
            </DialogDescription>
          </DialogHeader>

          {historyLoading ? (
            <PageLoading label="Loading runs…" className="py-8" />
          ) : historyError ? (
            <p role="alert" className={ERROR_BOX}>
              {historyError}
            </p>
          ) : selectedExecutions.length === 0 ? (
            <EmptyState compact title="No runs yet">
              Press Find jobs now on this search to check the job boards.
            </EmptyState>
          ) : (
            <ol className="divide-y divide-border">
              {selectedExecutions.map((exec) => {
                const st = runStatus(exec.status);
                return (
                  <li key={exec.id} className="space-y-3 py-4 first:pt-1 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[15px] font-bold text-foreground tabular">{formatDateTime(exec.started_at)}</span>
                      <Badge variant={st.variant}>{st.label}</Badge>
                    </div>
                    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[
                        { label: "Found", value: exec.jobs_found },
                        { label: "New jobs", value: exec.jobs_normalized },
                        { label: "Already had", value: exec.jobs_deduplicated },
                        { label: "Couldn't read", value: exec.jobs_failed },
                      ].map((m) => (
                        <div key={m.label} className="rounded-xl bg-secondary px-3 py-2">
                          <dt className="text-xs font-bold text-muted-foreground">{m.label}</dt>
                          <dd className="text-lg font-extrabold text-foreground tabular">{m.value}</dd>
                        </div>
                      ))}
                    </dl>

                    {exec.logs && exec.logs.length > 0 && (
                      <details className="group">
                        <summary className="cursor-pointer text-[13px] font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4">
                          Show the run log ({plural(exec.logs.length, "line")})
                        </summary>
                        <ol className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-xl bg-secondary p-3 font-mono text-xs leading-relaxed">
                          {exec.logs.map((log, i) => (
                            <li key={i} className="break-words">
                              <span className="text-muted-foreground">
                                [{parseServerDate(log.timestamp)?.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" }) ?? log.timestamp.slice(11, 19)}]
                              </span>{" "}
                              <span
                                className={
                                  log.level === "ERROR"
                                    ? "text-melon-ink"
                                    : log.level === "WARNING"
                                    ? "text-mango-ink dark:text-mango"
                                    : "text-foreground"
                                }
                              >
                                {log.message}
                              </span>
                            </li>
                          ))}
                        </ol>
                      </details>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader className="pr-10">
            <DialogTitle className="font-display text-2xl leading-tight">Delete this search?</DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed">
              &ldquo;{deleteTarget?.name}&rdquo; and its run history will be removed. Jobs it already found stay in your Jobs list.
            </DialogDescription>
          </DialogHeader>
          {deleteError && (
            <p role="alert" className={ERROR_BOX}>
              {deleteError}
            </p>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Keep it
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? (
                <>
                  <Spinner />
                  Deleting…
                </>
              ) : (
                "Delete search"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function SearchesPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading your searches…" />}>
      <SearchesContent />
    </Suspense>
  );
}
