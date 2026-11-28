import { Job, LinkVerificationResponse, MatchResult } from "@/types";
import { Verdict } from "@/components/brand/VerdictChip";
import { SOURCE_NAMES } from "@/lib/sources";

/** Backend timestamps are UTC but usually arrive without a zone; read them as UTC. */
export function parseServerDate(iso?: string | null): Date | null {
  if (!iso) return null;
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso);
  const d = new Date(hasZone ? iso : `${iso}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function timeAgo(iso?: string | null): string | null {
  const d = parseServerDate(iso);
  if (!d) return null;
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days} day${days === 1 ? "" : "s"} ago`;
  const weeks = Math.round(days / 7);
  if (weeks < 9) return `${weeks} weeks ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/** Minutes between two server timestamps (0 if either is missing). */
export function minutesBetween(a?: string | null, b?: string | null): number {
  const da = parseServerDate(a);
  const db = parseServerDate(b);
  if (!da || !db) return 0;
  return Math.abs(da.getTime() - db.getTime()) / 60000;
}

export function isSearchLink(job: Pick<Job, "link_type" | "link_status">): boolean {
  return job.link_type === "SEARCH_QUERY" || job.link_status === "SEARCH_QUERY";
}

/** A quiet one-liner for the list when the post may be gone. */
export function linkNote(job: Job): string | null {
  if (job.link_status === "EXPIRED") return "Post may be closed";
  if (job.is_active === false) return "Link not working";
  return null;
}

export type NoteTone = "good" | "warn" | "bad" | "neutral";

/** Plain-language result of "Check if it's still open". */
export function linkCheckCopy(res: LinkVerificationResponse): { tone: NoteTone; text: string } {
  if (res.link_status === "EXPIRED") {
    return { tone: "bad", text: "This job post looks closed or removed. Look for a newer post before you apply." };
  }
  if (res.link_status === "DEGRADED" || !res.is_active) {
    return { tone: "warn", text: "We couldn't open the job post just now. Try again later, or search for it on the job board." };
  }
  if (res.link_type === "SEARCH_QUERY" || res.link_status === "SEARCH_QUERY") {
    return {
      tone: "neutral",
      text: "This job links to a search for posts from the past week, not to a single post. Open it to find the listing.",
    };
  }
  return { tone: "good", text: "The link works, so the job post looks open." };
}

export const NOTE_TONE: Record<NoteTone, string> = {
  good: "bg-cala-soft text-cala-ink",
  warn: "bg-mango-soft text-mango-ink dark:text-mango",
  bad: "bg-melon-soft text-melon-ink",
  neutral: "bg-muted text-foreground",
};

export const VERDICT_LINE: Record<Verdict, string> = {
  APPLY: "Strong fit. Worth applying.",
  REVIEW: "Decent fit. Check the gaps first.",
  SKIP: "Not a strong fit right now.",
};

/** "You have 2 of 4 must-have skills." from the analysis, or from the job when it hasn't loaded. */
export function mustHaveLine(job: Job, analysis?: MatchResult | null): string | null {
  const detail = analysis?.skills_detail ?? [];
  const required = detail.filter((s) => s.is_required);
  if (required.length) {
    const have = required.filter((s) => s.status !== "MISSING").length;
    return `You have ${have} of ${required.length} must-have skill${required.length === 1 ? "" : "s"}.`;
  }
  if (!analysis) return null;
  const missing = job.missing_critical_skills.length;
  if (missing) return `${missing} must-have skill${missing === 1 ? " is" : "s are"} missing from your profile.`;
  return "This job didn't list must-have skills we could check.";
}

/** Rewrites the scorer's hard-requirement reason into plain words. */
export function plainHardRequirement(reason?: string | null): string | null {
  if (!reason) return null;
  const skill = reason.match(/Missing critical required skill '(.+)'/i);
  if (skill) return `This job requires ${skill[1]}, which isn't in your profile yet.`;
  const gap = reason.match(/experience gap \((\d+(?:\.\d+)?)/i);
  if (gap) return `This job asks for about ${gap[1]} more years of experience than you have.`;
  return `A hard requirement isn't met yet: ${reason}`;
}

/* ── Filter options. Values are what the backend expects; labels are plain. ── */

export const VERDICT_OPTIONS = [
  { value: "", label: "Any verdict" },
  { value: "APPLY", label: "Apply" },
  { value: "REVIEW", label: "Review" },
  { value: "SKIP", label: "Skip" },
];

export const WORKPLACE_OPTIONS = [
  { value: "", label: "Any work type" },
  { value: "Remote", label: "Remote" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "Onsite", label: "On-site" },
];

const SOURCE_IDS = ["jobstreet", "kalibrr", "onlinejobs", "bossjob", "philjobnet", "linkedin", "indeed", "remoteok", "public"];

export const SOURCE_OPTIONS = [
  { value: "", label: "Any job board" },
  ...SOURCE_IDS.map((id) => ({ value: id, label: SOURCE_NAMES[id] ?? id })),
  { value: "Manual", label: "Added by you" },
];

export const LOCATION_OPTIONS = [
  { value: "", label: "Anywhere" },
  { value: "PH_ONLY", label: "Philippines only" },
  { value: "NCR", label: "Metro Manila (Makati, BGC, Taguig, QC)" },
  { value: "Cebu", label: "Cebu and Central Visayas" },
  { value: "Clark", label: "Clark, Pampanga and Central Luzon" },
  { value: "CALABARZON", label: "CALABARZON (Laguna, Cavite, Batangas, Rizal)" },
  { value: "Davao", label: "Davao and Mindanao" },
  { value: "Iloilo", label: "Iloilo, Bacolod and Western Visayas" },
  { value: "CAR", label: "Baguio and Northern Luzon" },
  { value: "Remote", label: "Remote or work from home" },
];

export const PSOC_OPTIONS = [
  { value: "", label: "Any category" },
  { value: "1", label: "Managers and team leads" },
  { value: "2", label: "Professionals (developers, analysts, accountants)" },
  { value: "3", label: "Technicians and specialists (QA, design, digital marketing)" },
  { value: "4", label: "Office and customer support (CSR, virtual assistant)" },
  { value: "5", label: "Sales and service" },
];
