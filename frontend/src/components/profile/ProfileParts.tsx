import React from "react";
import { ArrowDown01Icon as ChevronDown, Tick02Icon as Check } from "hugeicons-react";
import { cn } from "@/lib/utils";

/**
 * One block of the profile: heading and a plain sentence on the left (above on
 * phones), the fields in a single pack on the right. No boxes inside boxes.
 */
export const ProfileSection: React.FC<{
  id: string;
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
}> = ({ id, title, description, children }) => (
  <section aria-labelledby={`${id}-title`} className="grid gap-4 scroll-mt-24 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10" id={id}>
    <header className="lg:pt-2">
      <h2 id={`${id}-title`} className="font-display text-[1.45rem] leading-tight text-foreground">
        {title}
      </h2>
      <div className="mt-1.5 max-w-prose text-[15px] leading-relaxed text-muted-foreground">{description}</div>
    </header>
    <div className="min-w-0 paper rounded-pack p-5 sm:p-6">{children}</div>
  </section>
);

/** Label, control, and an optional hint the control points at with aria-describedby. */
export const Field: React.FC<{
  id: string;
  label: string;
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ id, label, hint, className, children }) => (
  <div className={cn("space-y-1.5", className)}>
    <label htmlFor={id} className="block text-sm font-bold text-foreground">
      {label}
    </label>
    {children}
    {hint && (
      <p id={`${id}-hint`} className="text-[13px] leading-snug text-muted-foreground">
        {hint}
      </p>
    )}
  </div>
);

/** Native select in the shared input shape (same as the AI engine picker). */
export const SelectField = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          "h-11 w-full appearance-none rounded-xl border-1.5 border-input bg-card pl-3.5 pr-10 text-sm font-semibold text-foreground transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
);
SelectField.displayName = "SelectField";

/** Inline messages: success in calamansi, problems in watermelon. */
export const InlineNote: React.FC<{ tone: "success" | "error"; children: React.ReactNode; className?: string }> = ({
  tone,
  children,
  className,
}) => (
  <p
    role={tone === "error" ? "alert" : "status"}
    className={cn(
      "animate-pop rounded-xl px-4 py-3 text-sm font-semibold",
      tone === "error" ? "bg-melon-soft text-melon-ink" : "bg-cala-soft text-cala-ink",
      className
    )}
  >
    {children}
  </p>
);

/* Workplace types ------------------------------------------------------- */

/** What people read. */
export const WORK_TYPES = ["Remote", "Hybrid", "On-site"] as const;
export type WorkType = (typeof WORK_TYPES)[number];

/**
 * What gets saved. The matcher lowercases and compares exactly against job
 * workplace types, which the backend stores as "Remote" / "Hybrid" / "Onsite".
 */
export const STORED_WORK_TYPE: Record<WorkType, string> = { Remote: "Remote", Hybrid: "Hybrid", "On-site": "Onsite" };

/** Map whatever is stored ("remote", "Onsite", "on site"...) to one of the three, or null. */
export function canonicalWorkType(value: string): WorkType | null {
  const k = value.trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (k === "remote") return "Remote";
  if (k === "hybrid") return "Hybrid";
  if (k === "onsite" || k === "inoffice" || k === "office") return "On-site";
  return null;
}

export const WorkplaceToggle: React.FC<{
  value: string[];
  onChange: (next: string[]) => void;
  describedBy?: string;
}> = ({ value, onChange, describedBy }) => (
  <div className="flex flex-wrap gap-2.5" role="group" aria-describedby={describedBy}>
    {WORK_TYPES.map((w) => {
      const on = value.some((v) => canonicalWorkType(v) === w);
      return (
        <button
          key={w}
          type="button"
          aria-pressed={on}
          onClick={() =>
            onChange(
              (on ? value.filter((v) => canonicalWorkType(v) !== w) : [...value, w]).map((v) => {
                const c = canonicalWorkType(v);
                return c ? STORED_WORK_TYPE[c] : v; // also repairs older "On-site" values
              })
            )
          }
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-full border-1.5 px-5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
            on
              ? "border-foreground bg-primary text-primary-foreground"
              : "border-input bg-card text-foreground hover:border-foreground/30"
          )}
        >
          {on && <Check className="h-4 w-4 animate-pop" strokeWidth={3} />}
          {w}
        </button>
      );
    })}
  </div>
);

/* Choices ---------------------------------------------------------------- */

export const CURRENCIES: { code: string; label: string }[] = [
  { code: "PHP", label: "PHP, Philippine peso (₱)" },
  { code: "USD", label: "USD, US dollar ($)" },
  { code: "SGD", label: "SGD, Singapore dollar (S$)" },
  { code: "EUR", label: "EUR, euro (€)" },
  { code: "GBP", label: "GBP, British pound (£)" },
  { code: "CAD", label: "CAD, Canadian dollar (CA$)" },
  { code: "AUD", label: "AUD, Australian dollar (AU$)" },
  { code: "JPY", label: "JPY, Japanese yen (¥)" },
];

/** Stored category values stay as they were; labels are plain. "" lets the server pick. */
export const SKILL_CATEGORIES: { value: string; label: string }[] = [
  { value: "", label: "Choose for me" },
  { value: "General", label: "General" },
  { value: "Communication", label: "Communication" },
  { value: "Customer Service", label: "Customer service" },
  { value: "Marketing", label: "Marketing" },
  { value: "Sales", label: "Sales" },
  { value: "Design", label: "Design" },
  { value: "Business", label: "Business and admin" },
  { value: "Data", label: "Data" },
  { value: "Frontend", label: "Frontend" },
  { value: "Backend", label: "Backend" },
  { value: "Database", label: "Database" },
  { value: "DevOps", label: "DevOps" },
  { value: "Cloud", label: "Cloud" },
  { value: "AI", label: "AI and machine learning" },
  { value: "Testing", label: "Testing and QA" },
  { value: "Architecture", label: "Architecture and system design" },
  { value: "Methodology", label: "Methods and management" },
];

export const PROFICIENCY_LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
