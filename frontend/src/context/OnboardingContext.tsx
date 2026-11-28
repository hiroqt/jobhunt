"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CandidateProfile } from "@/types";
import { getCandidateProfile, getJobs } from "@/lib/api";
import type { LocalChecklistStep } from "@/lib/events";

/**
 * Onboarding = a short setup wizard, then a getting-started checklist that ticks
 * itself off from real data. Workspace data lives in a per-tab session that the
 * server wipes after an hour idle, so all flags here are session-scoped and the
 * wizard is re-offered whenever the workspace comes back empty.
 */

export type ChecklistId = "resume" | "role" | "search" | "fit" | "tailor";

export interface ChecklistItem {
  id: ChecklistId;
  label: string;
  hint: string;
  href: string;
  cta: string;
  done: boolean;
}

const FLAGS_KEY = "sakto_checklist_flags"; // sessionStorage: local-only steps
const WIZARD_DISMISSED_KEY = "sakto_setup_dismissed"; // sessionStorage
const CHECKLIST_HIDDEN_KEY = "sakto_checklist_hidden"; // sessionStorage
const SEEN_BEFORE_KEY = "sakto_seen_before"; // localStorage: has visited on this device

function readFlags(): Partial<Record<LocalChecklistStep, boolean>> {
  try {
    return JSON.parse(window.sessionStorage.getItem(FLAGS_KEY) || "{}");
  } catch {
    return {};
  }
}

interface OnboardingContextType {
  loaded: boolean;
  profile: CandidateProfile | null;
  jobsCount: number;
  items: ChecklistItem[];
  nextItem: ChecklistItem | null;
  doneCount: number;
  isComplete: boolean;
  isWorkspaceEmpty: boolean;
  /** True when this device has used sakto ka before (so "welcome back" copy fits). */
  isReturning: boolean;
  isWizardOpen: boolean;
  openWizard: () => void;
  closeWizard: (opts?: { dismissed?: boolean }) => void;
  checklistHidden: boolean;
  setChecklistHidden: (hidden: boolean) => void;
  refresh: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [jobsCount, setJobsCount] = useState(0);
  const [flags, setFlags] = useState<Partial<Record<LocalChecklistStep, boolean>>>({});
  const [isWizardOpen, setWizardOpen] = useState(false);
  const [isReturning, setReturning] = useState(false);
  const [checklistHidden, setChecklistHiddenState] = useState(false);
  const autoOpened = useRef(false);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const [p, jobs] = await Promise.all([getCandidateProfile(), getJobs().catch(() => [])]);
      if (id !== requestId.current) return; // a newer refresh already landed
      setProfile(p);
      setJobsCount(jobs.length);
    } catch {
      // Backend unreachable: leave the checklist as-is rather than flashing the wizard.
    } finally {
      setLoaded(true);
    }
  }, []);

  // First load: session flags, device memory, data.
  useEffect(() => {
    try {
      setFlags(readFlags());
      setChecklistHiddenState(window.sessionStorage.getItem(CHECKLIST_HIDDEN_KEY) === "1");
      setReturning(window.localStorage.getItem(SEEN_BEFORE_KEY) === "1");
    } catch {
      // storage blocked: run without memory
    }
    refresh();
  }, [refresh]);

  // Keep counts fresh as the user moves around.
  useEffect(() => {
    if (loaded) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onChanged = () => refresh();
    const onStep = (e: Event) => {
      const step = (e as CustomEvent<{ step: LocalChecklistStep }>).detail?.step;
      if (!step) return;
      setFlags((prev) => {
        if (prev[step]) return prev;
        const next = { ...prev, [step]: true };
        try {
          window.sessionStorage.setItem(FLAGS_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    };
    const onOpenWizard = () => setWizardOpen(true);
    window.addEventListener("profile-updated", onChanged);
    window.addEventListener("workspace-changed", onChanged);
    window.addEventListener("checklist-step", onStep);
    window.addEventListener("open-setup-wizard", onOpenWizard);
    window.addEventListener("focus", onChanged);
    return () => {
      window.removeEventListener("profile-updated", onChanged);
      window.removeEventListener("workspace-changed", onChanged);
      window.removeEventListener("checklist-step", onStep);
      window.removeEventListener("open-setup-wizard", onOpenWizard);
      window.removeEventListener("focus", onChanged);
    };
  }, [refresh]);

  const hasResume = !!profile && (profile.skills.length > 0 || !!profile.summary);
  const hasRole = !!profile && profile.target_roles.length > 0;
  const isWorkspaceEmpty = loaded && !!profile && !hasResume && !hasRole && jobsCount === 0;

  // Re-offer setup whenever the workspace is empty, unless skipped this session.
  useEffect(() => {
    if (!isWorkspaceEmpty) {
      // Arm again: if the server wipes the workspace later, offer setup again.
      if (loaded && profile) autoOpened.current = false;
      return;
    }
    if (autoOpened.current) return;
    autoOpened.current = true;
    try {
      if (window.sessionStorage.getItem(WIZARD_DISMISSED_KEY) === "1") return;
    } catch {}
    const t = setTimeout(() => setWizardOpen(true), 350);
    return () => clearTimeout(t);
  }, [isWorkspaceEmpty]);

  const openWizard = useCallback(() => setWizardOpen(true), []);

  const closeWizard = useCallback((opts?: { dismissed?: boolean }) => {
    setWizardOpen(false);
    try {
      window.localStorage.setItem(SEEN_BEFORE_KEY, "1");
      if (opts?.dismissed) window.sessionStorage.setItem(WIZARD_DISMISSED_KEY, "1");
    } catch {}
  }, []);

  const setChecklistHidden = useCallback((hidden: boolean) => {
    setChecklistHiddenState(hidden);
    try {
      window.sessionStorage.setItem(CHECKLIST_HIDDEN_KEY, hidden ? "1" : "0");
    } catch {}
  }, []);

  const items: ChecklistItem[] = useMemo(
    () => [
      {
        id: "resume",
        label: "Add your resume",
        hint: "We pull out your skills so every job can be scored.",
        href: "/profile",
        cta: "Add resume",
        done: hasResume,
      },
      {
        id: "role",
        label: "Pick a target role",
        hint: "Tell us what you're looking for and where.",
        href: "/profile",
        cta: "Pick role",
        done: hasRole,
      },
      {
        id: "search",
        label: "Find your first jobs",
        hint: "Run a job search, or paste a job link with Add job.",
        href: "/searches",
        cta: "Find jobs",
        done: jobsCount > 0,
      },
      {
        id: "fit",
        label: "Read a job's Fit Facts",
        hint: "Open any job to see why it scored the way it did.",
        href: "/jobs",
        cta: "Open jobs",
        done: !!flags.fit,
      },
      {
        id: "tailor",
        label: "Tailor your resume to a job",
        hint: "Match your resume to the words a posting uses.",
        href: "/resume",
        cta: "Tailor resume",
        done: !!flags.tailor,
      },
    ],
    [hasResume, hasRole, jobsCount, flags.fit, flags.tailor]
  );

  const doneCount = items.filter((i) => i.done).length;
  const nextItem = items.find((i) => !i.done) || null;

  const value = useMemo<OnboardingContextType>(
    () => ({
      loaded,
      profile,
      jobsCount,
      items,
      nextItem,
      doneCount,
      isComplete: doneCount === items.length,
      isWorkspaceEmpty,
      isReturning,
      isWizardOpen,
      openWizard,
      closeWizard,
      checklistHidden,
      setChecklistHidden,
      refresh,
    }),
    [
      loaded,
      profile,
      jobsCount,
      items,
      nextItem,
      doneCount,
      isWorkspaceEmpty,
      isReturning,
      isWizardOpen,
      openWizard,
      closeWizard,
      checklistHidden,
      setChecklistHidden,
      refresh,
    ]
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
};

export const useOnboarding = (): OnboardingContextType => {
  const context = useContext(OnboardingContext);
  if (!context) throw new Error("useOnboarding must be used within an OnboardingProvider");
  return context;
};
