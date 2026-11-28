"use client";

import React, { useState } from "react";
import {
  Search01Icon as SearchIcon,
  FilterHorizontalIcon as FilterIcon,
  ArrowDown01Icon as ChevronDown,
} from "hugeicons-react";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";
import { LOCATION_OPTIONS, PSOC_OPTIONS, SOURCE_OPTIONS, VERDICT_OPTIONS, WORKPLACE_OPTIONS } from "./format";

export type JobsTab = "all" | "high_match" | "saved";

export interface FilterValues {
  recommendation: string;
  workplace: string;
  source: string;
  location: string;
  psoc: string;
}

const TABS: { id: JobsTab; label: string; title?: string }[] = [
  { id: "all", label: "All" },
  { id: "high_match", label: "Strong matches", title: "Fit score of 80 or more" },
  { id: "saved", label: "Saved" },
];

interface FilterSelectProps {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

const FilterSelect: React.FC<FilterSelectProps> = ({ id, label, hint, value, onChange, options }) => (
  <div className="min-w-0 space-y-1.5">
    <label htmlFor={id} className="block text-[13px] font-bold text-foreground">
      {label}
    </label>
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-11 w-full appearance-none truncate rounded-xl border-1.5 bg-card pl-3.5 pr-10 text-sm font-semibold text-foreground transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          value ? "border-foreground/70" : "border-input"
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
    {hint && <p className="text-xs leading-snug text-muted-foreground">{hint}</p>}
  </div>
);

interface JobFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  tab: JobsTab;
  onTabChange: (tab: JobsTab) => void;
  values: FilterValues;
  onFilterChange: (key: keyof FilterValues, value: string) => void;
  activeCount: number;
  canClear: boolean;
  onClear: () => void;
}

/** Search, the three views, and a Filters control that reveals the selects. */
export const JobFilters: React.FC<JobFiltersProps> = ({
  search,
  onSearchChange,
  onSearchSubmit,
  tab,
  onTabChange,
  values,
  onFilterChange,
  activeCount,
  canClear,
  onClear,
}) => {
  const [open, setOpen] = useState(activeCount > 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="relative w-full lg:max-w-sm"
        >
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, company, place or keyword"
            aria-label="Search your jobs"
            className="pl-10"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <MotionProvider>
            <div role="group" aria-label="Show" className="isolate flex w-full rounded-full bg-muted p-1 sm:w-auto">
              {TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={t.title}
                    aria-pressed={active}
                    onClick={() => onTabChange(t.id)}
                    className={cn(
                      "relative h-9 flex-1 whitespace-nowrap rounded-full px-4 text-[13px] font-bold transition-colors duration-200 ease-out-expo sm:flex-none",
                      active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {/* The white chip slides to the chosen tab, so the switch reads as one move. */}
                    {active && (
                      <motion.span
                        layoutId="jobs-tab-chip"
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 bg-card shadow-[0_2px_8px_-2px_hsl(var(--foreground)/0.18)]"
                        style={{ borderRadius: 999 }} // in style so Motion keeps the ends round while the width changes
                      />
                    )}
                    <span className="relative">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </MotionProvider>

          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={open}
            aria-controls="job-filter-panel"
            onClick={() => setOpen((o) => !o)}
            className={cn(open && "border-foreground/70")}
          >
            <FilterIcon className="h-4 w-4" />
            Filters
            {activeCount > 0 && (
              <span className="grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-primary px-1.5 text-xs font-extrabold text-primary-foreground tabular">
                <span className="sr-only">, </span>
                {activeCount}
                <span className="sr-only"> on</span>
              </span>
            )}
          </Button>

          {canClear && (
            <Button type="button" variant="ghost" size="sm" onClick={onClear}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {open && (
        <div
          id="job-filter-panel"
          className="paper grid animate-rise items-start gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-5"
        >
          <FilterSelect
            id="filter-verdict"
            label="Verdict"
            value={values.recommendation}
            onChange={(v) => onFilterChange("recommendation", v)}
            options={VERDICT_OPTIONS}
          />
          <FilterSelect
            id="filter-workplace"
            label="Work type"
            value={values.workplace}
            onChange={(v) => onFilterChange("workplace", v)}
            options={WORKPLACE_OPTIONS}
          />
          <FilterSelect
            id="filter-source"
            label="Job board"
            value={values.source}
            onChange={(v) => onFilterChange("source", v)}
            options={SOURCE_OPTIONS}
          />
          <FilterSelect
            id="filter-location"
            label="Location"
            value={values.location}
            onChange={(v) => onFilterChange("location", v)}
            options={LOCATION_OPTIONS}
          />
          <FilterSelect
            id="filter-category"
            label="Job category"
            hint="Groups from the Philippine job classification (PSOC)."
            value={values.psoc}
            onChange={(v) => onFilterChange("psoc", v)}
            options={PSOC_OPTIONS}
          />
        </div>
      )}
    </div>
  );
};
