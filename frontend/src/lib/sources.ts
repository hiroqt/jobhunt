/** Display names for job sources (backend ids from GET /sources). */
export const SOURCE_NAMES: Record<string, string> = {
  jobstreet: "JobStreet PH",
  kalibrr: "Kalibrr PH",
  onlinejobs: "OnlineJobs.ph",
  bossjob: "Bossjob PH",
  philjobnet: "PhilJobNet (DOLE)",
  linkedin: "LinkedIn",
  indeed: "Indeed",
  remoteok: "RemoteOK",
  public: "Company career pages",
  manual: "Added by you",
  url: "Added by you",
};

export function sourceName(id?: string | null): string {
  if (!id) return "Unknown source";
  return SOURCE_NAMES[id.toLowerCase()] || id;
}
