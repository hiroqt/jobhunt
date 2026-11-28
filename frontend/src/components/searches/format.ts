import { JobSearch, SearchExecution } from "@/types";

/** Every job board a search can use, in the order we offer them. Ids match GET /sources. */
export const ALL_SOURCE_IDS = [
  "jobstreet",
  "kalibrr",
  "onlinejobs",
  "bossjob",
  "philjobnet",
  "linkedin",
  "indeed",
  "remoteok",
  "public",
];

export type Frequency = JobSearch["schedule_frequency"];

export const FREQUENCY_OPTIONS: { value: Frequency; label: string }[] = [
  { value: "MANUAL", label: "Only when I run it" },
  { value: "HOURLY", label: "Every hour" },
  { value: "DAILY", label: "Every day" },
  { value: "WEEKLY", label: "Every week" },
];

/**
 * Short schedule line for a saved search card.
 * The backend stores a frequency but nothing runs searches on a schedule yet,
 * so every search honestly reads as manual until a scheduler exists.
 */
export function frequencyLabel(_f?: string): string {
  return "Runs when you start it";
}

/** Kept for when scheduled runs exist. */
export function scheduledFrequencyLabel(f?: string): string {
  switch (f) {
    case "HOURLY":
      return "Every hour";
    case "DAILY":
      return "Every day";
    case "WEEKLY":
      return "Every week";
    default:
      return "Only when you run it";
  }
}

/** The search API stores "Onsite"; people read "On-site". */
export const WORKPLACE_OPTIONS = [
  { value: "Remote", label: "Remote" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "Onsite", label: "On-site" },
];

export function workplaceLabel(v?: string): string {
  if (!v) return "";
  const k = v.toLowerCase().replace(/[^a-z]/g, "");
  if (k === "onsite") return "On-site";
  if (k === "remote") return "Remote";
  if (k === "hybrid") return "Hybrid";
  return v;
}

/** Map anything a link might carry (On-site, onsite, Remote…) to the stored value. */
export function workplaceValue(v?: string | null): string | null {
  if (!v) return null;
  const k = v.toLowerCase().replace(/[^a-z]/g, "");
  if (k === "onsite") return "Onsite";
  if (k === "remote") return "Remote";
  if (k === "hybrid") return "Hybrid";
  return null;
}

/** Server timestamps come back without a timezone but are UTC. */
export function parseServerDate(iso?: string | null): Date | null {
  if (!iso) return null;
  const hasZone = /([zZ]|[+-]\d\d:?\d\d)$/.test(iso);
  const d = new Date(hasZone ? iso : `${iso}Z`);
  return isNaN(d.getTime()) ? null : d;
}

export function formatWhen(iso?: string | null): string {
  const d = parseServerDate(iso);
  if (!d) return "";
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return `today at ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `yesterday at ${time}`;
  return `${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })} at ${time}`;
}

export function formatDateTime(iso?: string | null): string {
  const d = parseServerDate(iso);
  if (!d) return "";
  return d.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

/** Plain words + badge tone for a run's status. */
export function runStatus(status: SearchExecution["status"]): {
  label: string;
  variant: "success" | "warning" | "destructive" | "muted";
} {
  switch (status) {
    case "COMPLETED":
      return { label: "Finished", variant: "success" };
    case "PARTIAL_SUCCESS":
      return { label: "Some boards didn't answer", variant: "warning" };
    case "FAILED":
      return { label: "Didn't finish", variant: "destructive" };
    case "RUNNING":
      return { label: "Running", variant: "muted" };
    default:
      return { label: "Waiting to start", variant: "muted" };
  }
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
