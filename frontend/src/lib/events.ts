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

export function openAddJob() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-add-job"));
  }
}
