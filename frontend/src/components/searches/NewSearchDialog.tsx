"use client";

import React, { useEffect, useState } from "react";
import { Tick02Icon as Check } from "hugeicons-react";
import { JobSearch, SourceInfo } from "@/types";
import { createSearch } from "@/lib/api";
import { sourceName } from "@/lib/sources";
import { cn, getCurrencySymbol } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/brand/Spinner";
import { ALL_SOURCE_IDS, FREQUENCY_OPTIONS, Frequency, WORKPLACE_OPTIONS, workplaceValue } from "./format";

export interface SearchPrefill {
  role?: string;
  location?: string;
  work?: string | null;
}

const CURRENCIES = ["PHP", "USD", "SGD", "EUR", "GBP", "CAD", "AUD", "JPY"];

const FIELD_HINT = "text-[13px] text-muted-foreground";
const LABEL = "text-sm font-bold text-foreground";
const GROUP_TITLE = "font-display text-lg leading-tight text-foreground";

interface NewSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Values to start from (from the setup wizard or Home). Applied each time it changes. */
  prefill: SearchPrefill | null;
  /** Live job-board status, used to flag boards that are having trouble. */
  sources: SourceInfo[];
  /** Roles from the profile, offered as one-tap starting points. */
  suggestions?: string[];
  onSaved: (search: JobSearch) => void;
}

export const NewSearchDialog: React.FC<NewSearchDialogProps> = ({ open, onOpenChange, prefill, sources, suggestions = [], onSaved }) => {
  const [name, setName] = useState("");
  const [keywords, setKeywords] = useState("");
  const [locations, setLocations] = useState("");
  const [remoteType, setRemoteType] = useState("Remote");
  const [selectedSources, setSelectedSources] = useState<string[]>(ALL_SOURCE_IDS);
  const [minSalary, setMinSalary] = useState(0);
  const [maxSalary, setMaxSalary] = useState(0);
  const [currency, setCurrency] = useState("PHP");
  const [frequency, setFrequency] = useState<Frequency>("MANUAL");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setName("");
    setKeywords("");
    setLocations("");
    setRemoteType("Remote");
    setSelectedSources(ALL_SOURCE_IDS);
    setMinSalary(0);
    setMaxSalary(0);
    setCurrency("PHP");
    setFrequency("MANUAL");
    setError(null);
  }

  // A link from setup or Home starts the form from what the user already told us.
  useEffect(() => {
    if (!open || !prefill) return;
    reset();
    const role = prefill.role?.trim() || "";
    const loc = prefill.location?.trim() || "";
    if (role) {
      setName(loc ? `${role} in ${loc}` : role);
      setKeywords(role);
    }
    if (loc) setLocations(loc);
    const work = workplaceValue(prefill.work);
    if (work) setRemoteType(work);
  }, [open, prefill]);

  useEffect(() => {
    if (open) setError(null);
  }, [open]);

  const statusOf = (id: string) => sources.find((s) => s.source_name === id)?.status;
  const toggleSource = (id: string) =>
    setSelectedSources((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  const unusedSuggestions = suggestions.filter(
    (r) => !keywords.split(",").some((k) => k.trim().toLowerCase() === r.toLowerCase())
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedSources.length === 0) {
      setError("Pick at least one job board to search.");
      return;
    }
    if (minSalary > 0 && maxSalary > 0 && minSalary > maxSalary) {
      setError("The minimum pay is higher than the maximum. Swap them or clear one.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const kwList = keywords.split(",").map((s) => s.trim()).filter(Boolean);
      const locList = locations.split(",").map((s) => s.trim()).filter(Boolean);

      const saved = await createSearch({
        name,
        sources: selectedSources,
        keywords: kwList,
        locations: locList,
        remote_types: [remoteType],
        employment_types: ["Full-time"],
        experience_levels: ["Junior", "Entry Level"],
        salary_min: minSalary > 0 ? minSalary : undefined,
        salary_max: maxSalary > 0 ? maxSalary : undefined,
        currency,
        schedule_frequency: frequency,
        enabled: true,
      });
      reset();
      onSaved(saved);
    } catch {
      setError("We couldn't save this search. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 sm:max-w-[640px]">
        <DialogHeader className="pr-10">
          <DialogTitle className="font-display text-2xl leading-tight">New search</DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed">
            Tell us what to look for. You can run it as soon as it&apos;s saved.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-6 space-y-8">
          {/* What */}
          <fieldset className="space-y-4">
            <legend className={GROUP_TITLE}>What you&apos;re looking for</legend>
            <div className="space-y-1.5">
              <label htmlFor="ns-name" className={LABEL}>
                Search name
              </label>
              <Input
                id="ns-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Marketing Associate in Metro Manila"
                required
                autoComplete="off"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="ns-keywords" className={LABEL}>
                Keywords
              </label>
              <Input
                id="ns-keywords"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="e.g. Marketing Associate, Social Media"
                aria-describedby="ns-keywords-hint"
                required
                autoComplete="off"
              />
              <p id="ns-keywords-hint" className={FIELD_HINT}>
                Job titles or skills, separated by commas.
              </p>
              {unusedSuggestions.length > 0 && !keywords.trim() && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className={FIELD_HINT}>From your profile:</span>
                  {unusedSuggestions.slice(0, 3).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setKeywords(r);
                        if (!name.trim()) setName(locations.trim() ? `${r} in ${locations.split(",")[0].trim()}` : r);
                      }}
                      className="rounded-full border-1.5 border-dashed border-input px-3 py-1 text-[13px] font-semibold text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                    >
                      + {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </fieldset>

          {/* Where */}
          <fieldset className="space-y-4">
            <legend className={GROUP_TITLE}>Where</legend>
            <div className="space-y-1.5">
              <label htmlFor="ns-locations" className={LABEL}>
                Locations
              </label>
              <Input
                id="ns-locations"
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                placeholder="e.g. Metro Manila, Cebu, Singapore"
                aria-describedby="ns-locations-hint"
                required
                autoComplete="off"
              />
              <p id="ns-locations-hint" className={FIELD_HINT}>
                Cities, regions or countries, separated by commas.
              </p>
            </div>
            <div role="radiogroup" aria-labelledby="ns-work-label" className="space-y-2">
              <span id="ns-work-label" className={cn(LABEL, "block")}>
                Workplace
              </span>
              <div className="flex flex-wrap gap-2">
                {WORKPLACE_OPTIONS.map((w) => {
                  const on = remoteType === w.value;
                  return (
                    <label
                      key={w.value}
                      className={cn(
                        "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border-1.5 px-4 text-sm font-bold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2",
                        on ? "border-foreground bg-secondary text-foreground" : "border-input bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                      )}
                    >
                      <input
                        type="radio"
                        name="ns-work"
                        value={w.value}
                        checked={on}
                        onChange={() => setRemoteType(w.value)}
                        className="sr-only"
                      />
                      {on && <Check className="h-4 w-4 animate-pop" strokeWidth={3} aria-hidden="true" />}
                      {w.label}
                    </label>
                  );
                })}
              </div>
            </div>
          </fieldset>

          {/* Boards */}
          <div role="group" aria-labelledby="ns-boards-title" className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 id="ns-boards-title" className={GROUP_TITLE}>Which job boards</h3>
              <span className="flex items-center gap-3 text-[13px]">
                <span className="font-semibold text-muted-foreground tabular">
                  {selectedSources.length} of {ALL_SOURCE_IDS.length} picked
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSources(selectedSources.length === ALL_SOURCE_IDS.length ? [] : ALL_SOURCE_IDS)}
                  className="font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4"
                >
                  {selectedSources.length === ALL_SOURCE_IDS.length ? "Clear all" : "Pick all"}
                </button>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_SOURCE_IDS.map((id) => {
                const on = selectedSources.includes(id);
                const st = statusOf(id);
                const troubled = st && st !== "HEALTHY";
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleSource(id)}
                    className={cn(
                      "inline-flex h-10 items-center gap-1.5 rounded-full border-1.5 px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      on ? "border-foreground bg-secondary text-foreground" : "border-input bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    )}
                  >
                    {on && <Check className="h-4 w-4 animate-pop" strokeWidth={3} aria-hidden="true" />}
                    {sourceName(id)}
                    {troubled && (
                      <>
                        <span className={cn("h-2 w-2 rounded-full", st === "DEGRADED" ? "bg-mango" : "bg-melon")} aria-hidden="true" />
                        <span className="sr-only">({st === "DEGRADED" ? "having trouble" : "unavailable"})</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
            {selectedSources.length === 0 && <p className={FIELD_HINT}>Pick at least one job board to search.</p>}
          </div>

          {/* Pay */}
          <fieldset className="space-y-3">
            <legend className={GROUP_TITLE}>
              Pay <span className="font-sans text-[15px] font-semibold text-muted-foreground">(optional)</span>
            </legend>
            <p className={cn(FIELD_HINT, "!mt-1")}>Leave blank to see jobs at any pay.</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[9.5rem_1fr_1fr]">
              <div className="col-span-2 space-y-1.5 sm:col-span-1">
                <label htmlFor="ns-currency" className={LABEL}>
                  Currency
                </label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger id="ns-currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c} ({getCurrencySymbol(c)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {[
                { id: "ns-min", label: "Minimum", value: minSalary, set: setMinSalary, ph: "e.g. 20,000" },
                { id: "ns-max", label: "Maximum", value: maxSalary, set: setMaxSalary, ph: "e.g. 35,000" },
              ].map((f) => (
                <div key={f.id} className="space-y-1.5">
                  <label htmlFor={f.id} className={LABEL}>
                    {f.label}
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                      {getCurrencySymbol(currency)}
                    </span>
                    <Input
                      id={f.id}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1000}
                      value={f.value || ""}
                      onChange={(e) => f.set(parseInt(e.target.value) || 0)}
                      placeholder={f.ph}
                      className="pl-9 tabular [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          <div className="sticky -bottom-5 z-10 -mx-5 -mb-5 space-y-3 border-t-1.5 border-border bg-card px-5 py-3.5 sm:-bottom-7 sm:-mx-7 sm:-mb-7 sm:px-7 sm:py-4">
            {error && (
              <p role="alert" className="animate-pop rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink">
                {error}
              </p>
            )}
            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="next" disabled={submitting || selectedSources.length === 0} className="flex-1 sm:flex-none">
                {submitting ? (
                  <>
                    <Spinner />
                    Saving…
                  </>
                ) : (
                  "Save search"
                )}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
