import { Job } from "@/types";

export interface CoverLetterStudioOptions {
  job?: Job | null;
  url?: string;
  tab?: "link" | "job";
}

export function openCoverLetterStudio(options?: CoverLetterStudioOptions) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("open-cover-letter-studio", { detail: options })
    );
  }
}

/** Checklist steps that can only be observed in the browser (no API record). */
export type LocalChecklistStep = "fit" | "tailor";

export function markChecklistStep(step: LocalChecklistStep) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("checklist-step", { detail: { step } }));
  }
}

/** Tell the shell that workspace data changed (profile, jobs) so it can refresh. */
export function notifyWorkspaceChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("workspace-changed"));
  }
}

export function openSetupWizard() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-setup-wizard"));
  }
}

export interface AddJobPrefill {
  url?: string;
  text?: string;
}

/**
 * Open the Add job window, optionally prefilled. Safe to pass straight to
 * onClick: a click event isn't a prefill and is ignored.
 */
export function openAddJob(prefill?: AddJobPrefill | unknown) {
  if (typeof window === "undefined") return;
  const p =
    prefill && typeof prefill === "object" && !("nativeEvent" in prefill) && ("url" in prefill || "text" in prefill)
      ? (prefill as AddJobPrefill)
      : undefined;
  window.dispatchEvent(new CustomEvent("open-add-job", { detail: p }));
}

/** A job pasted on the landing page, waiting for the app to open it (same tab). */
export const PENDING_JOB_KEY = "sakto_pending_job";

export function savePendingJob(value: string) {
  const v = value.trim();
  if (!v || typeof window === "undefined") return;
  const isUrl = /^(https?:\/\/|www\.)\S+$/i.test(v) && !/\s/.test(v);
  const prefill: AddJobPrefill = isUrl ? { url: v.startsWith("www.") ? `https://${v}` : v } : { text: v };
  try {
    window.sessionStorage.setItem(PENDING_JOB_KEY, JSON.stringify(prefill));
  } catch {
    // storage blocked: the app simply opens without the job
  }
}

export function hasPendingJob(): boolean {
  try {
    return typeof window !== "undefined" && !!window.sessionStorage.getItem(PENDING_JOB_KEY);
  } catch {
    return false;
  }
}
