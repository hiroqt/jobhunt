"use client";

import { useEffect } from "react";
import { useOnboarding } from "@/context/OnboardingContext";
import { openAddJob, PENDING_JOB_KEY, type AddJobPrefill } from "@/lib/events";

/**
 * Opens a job the visitor pasted on the landing page, once the app is ready
 * for it: after setup is finished or skipped, because a fit score means
 * nothing without a profile to score against.
 */
export function PendingJobLauncher() {
  const { loaded, isWizardOpen, isWorkspaceEmpty } = useOnboarding();

  useEffect(() => {
    if (!loaded || isWizardOpen) return;
    let raw: string | null = null;
    let skipped = false;
    try {
      raw = window.sessionStorage.getItem(PENDING_JOB_KEY);
      skipped = window.sessionStorage.getItem("sakto_setup_dismissed") === "1";
    } catch {
      return;
    }
    if (!raw) return;
    if (isWorkspaceEmpty && !skipped) return; // setup comes first

    try {
      window.sessionStorage.removeItem(PENDING_JOB_KEY);
      const prefill = JSON.parse(raw) as AddJobPrefill;
      if (prefill.url || prefill.text) openAddJob(prefill);
    } catch {
      // a malformed entry is simply dropped
    }
  }, [loaded, isWizardOpen, isWorkspaceEmpty]);

  return null;
}
