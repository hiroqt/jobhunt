/**
 * Turns the backend's job-reading errors (see backend/app/processing/content_fetcher.py
 * and api/routes/jobs.py) into plain words plus a hint on whether pasting the
 * job text would get around the problem.
 */
export interface FriendlyJobError {
  message: string;
  /** True when pasting the job text instead of the link is the way out. */
  suggestText: boolean;
}

export function rawErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message || "";
  if (typeof err === "string") return err;
  return "";
}

export function isNetworkError(raw: string): boolean {
  return /failed to fetch|networkerror|load failed|network request failed/i.test(raw);
}

export function friendlyJobError(err: unknown): FriendlyJobError {
  const raw = rawErrorMessage(err);
  const m = raw.toLowerCase();

  if (isNetworkError(m)) {
    return { message: "We couldn't reach the server. Check your connection and try again.", suggestText: false };
  }
  if (m.includes("rate limit") || m.includes("http 429") || m.includes("too many")) {
    return { message: "You've checked a lot of jobs in a short time. Wait a minute, then try again.", suggestText: false };
  }
  if (m.includes("facebook")) {
    return {
      message: "Facebook needs a login to show this post. Copy the post text and paste it in. We'll keep the link with the job.",
      suggestText: true,
    };
  }
  if (m.includes("access blocked") || /http 40[13]\b/.test(m)) {
    return {
      message: "That job board blocked us from opening the link. Copy the job text from the page and paste it instead.",
      suggestText: true,
    };
  }
  if (m.includes("not found") || m.includes("http 404")) {
    return {
      message: "We couldn't find that page. The job may have been taken down. If you still have the text, paste it instead.",
      suggestText: true,
    };
  }
  if (m.includes("login wall") || m.includes("bot challenge")) {
    return { message: "That page needs a login, so we couldn't read it. Copy the job text and paste it instead.", suggestText: true };
  }
  if (m.includes("timed out") || m.includes("timeout")) {
    return { message: "The page took too long to open. Try again, or paste the job text instead.", suggestText: true };
  }
  if (m.includes("invalid domain") || m.includes("empty or invalid") || m.includes("error parsing url")) {
    return { message: "That doesn't look like a full job link. Copy the whole address, starting with https://", suggestText: false };
  }
  return { message: "We couldn't read that job. Try again, or paste the job text instead.", suggestText: true };
}
