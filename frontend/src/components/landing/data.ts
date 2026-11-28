import type { MatchBreakdown } from "@/types";
import type { Verdict } from "@/components/brand/VerdictChip";

/**
 * Sample jobs for the landing page demo. The companies are made up and the
 * page labels them as samples. Breakdowns are per-part scores (0-100); with
 * the scorer's weights the Fit Facts rows add up to the score shown, exactly
 * as they would in the app.
 */
export interface SampleJob {
  id: string;
  title: string;
  company: string;
  place: string;
  verdict: Verdict;
  score: number;
  breakdown: MatchBreakdown;
}

export const SAMPLE_JOBS: SampleJob[] = [
  {
    id: "apply",
    title: "Customer Service Representative",
    company: "Island Telecom",
    place: "Cebu · On-site",
    verdict: "APPLY",
    score: 86,
    breakdown: {
      technical_skills_score: 88,
      role_compatibility_score: 88,
      experience_score: 60,
      education_score: 100,
      location_score: 90,
      other_score: 100,
    },
  },
  {
    id: "review",
    title: "Marketing Associate",
    company: "Bayanihan Foods",
    place: "Pasig · Hybrid",
    verdict: "REVIEW",
    score: 64,
    breakdown: {
      technical_skills_score: 51,
      role_compatibility_score: 76,
      experience_score: 67,
      education_score: 80,
      location_score: 60,
      other_score: 60,
    },
  },
  {
    id: "skip",
    title: "Junior Data Analyst",
    company: "Northwind Analytics",
    place: "Makati · Hybrid",
    verdict: "SKIP",
    score: 50,
    breakdown: {
      technical_skills_score: 34,
      role_compatibility_score: 60,
      experience_score: 40,
      education_score: 80,
      location_score: 60,
      other_score: 60,
    },
  },
];

/** The six parts of a fit score and their fixed weights (mirrors FIT_ROWS in FitFacts). */
export const FIT_PARTS: { key: keyof MatchBreakdown; label: string; weight: number }[] = [
  { key: "technical_skills_score", label: "Skills", weight: 35 },
  { key: "role_compatibility_score", label: "Role", weight: 25 },
  { key: "experience_score", label: "Experience", weight: 15 },
  { key: "education_score", label: "Education", weight: 10 },
  { key: "location_score", label: "Location", weight: 10 },
  { key: "other_score", label: "Salary & other", weight: 5 },
];

/** Strongest part and biggest gap among the three heavy parts (skills, role, experience). */
export function fitHighlights(b: MatchBreakdown) {
  const rows = FIT_PARTS.slice(0, 3).map((p) => {
    const raw = Number(b[p.key] ?? 0);
    return { label: p.label, raw, points: Math.round((raw * p.weight) / 100), weight: p.weight };
  });
  const strong = rows.reduce((a, r) => (r.raw > a.raw ? r : a));
  const gap = rows.reduce((a, r) => (r.raw < a.raw ? r : a));
  return { strong, gap };
}

/**
 * Job sources the search covers (backend GET /sources). Logos are each site's
 * own icon, served from /public/sources; they belong to their owners.
 */
export const JOB_SOURCES: { id: string; name: string; logo?: string }[] = [
  { id: "jobstreet", name: "JobStreet", logo: "/sources/jobstreet.png" },
  { id: "kalibrr", name: "Kalibrr", logo: "/sources/kalibrr.png" },
  { id: "linkedin", name: "LinkedIn", logo: "/sources/linkedin.png" },
  { id: "indeed", name: "Indeed", logo: "/sources/indeed.png" },
  { id: "onlinejobs", name: "OnlineJobs.ph", logo: "/sources/onlinejobs.png" },
  { id: "bossjob", name: "Bossjob", logo: "/sources/bossjob.png" },
  { id: "philjobnet", name: "PhilJobNet", logo: "/sources/philjobnet.png" },
  { id: "remoteok", name: "RemoteOK", logo: "/sources/remoteok.png" },
  { id: "public", name: "Company career pages" },
];
