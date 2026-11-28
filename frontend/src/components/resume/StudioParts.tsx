"use client";

import React from "react";
import { Add01Icon as Plus, Delete02Icon as Trash2 } from "hugeicons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** A plain bold label above its control. Never an uppercase eyebrow. */
export const Field: React.FC<{
  id: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ id, label, hint, action, className, children }) => (
  <div className={cn("min-w-0 space-y-1.5", className)}>
    <div className="flex min-h-[20px] items-center justify-between gap-2">
      <label htmlFor={id} className="text-[13px] font-bold text-foreground">
        {label}
      </label>
      {action}
    </div>
    {children}
    {hint && <p className="text-[13px] leading-snug text-muted-foreground">{hint}</p>}
  </div>
);

/** "Show on resume" switch for a section. Calamansi when on, outline track when off. */
export const ShowSwitch: React.FC<{ on: boolean; onToggle: () => void; sectionName: string }> = ({
  on,
  onToggle,
  sectionName,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={`Show ${sectionName} on resume`}
    onClick={onToggle}
    className="inline-flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 text-[13px] font-bold text-foreground transition-colors hover:bg-accent"
  >
    <span
      aria-hidden="true"
      className={cn(
        "relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200 ease-out-expo",
        on ? "bg-cala" : "bg-muted ring-1.5 ring-inset ring-input"
      )}
    >
      <span
        className={cn(
          "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-card shadow-[0_1px_3px_hsl(var(--foreground)/0.3)] transition-transform duration-200 ease-pop",
          on && "translate-x-4"
        )}
      />
    </span>
    <span>{on ? "On resume" : "Hidden"}</span>
  </button>
);

/** Round icon button that removes one entry. */
export const RemoveButton: React.FC<{ label: string; onClick: () => void; className?: string }> = ({
  label,
  onClick,
  className,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={cn(
      "grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-melon-soft hover:text-melon-ink",
      className
    )}
  >
    <Trash2 className="h-4 w-4" />
  </button>
);

/** Small label naming one entry in a list ("Position 2"), with its remove button. */
export const EntryHeader: React.FC<{ label: string; removeLabel: string; onRemove?: () => void }> = ({
  label,
  removeLabel,
  onRemove,
}) => (
  <div className="flex min-h-9 items-center justify-between gap-2">
    <p className="text-[13px] font-bold text-muted-foreground">{label}</p>
    {onRemove && <RemoveButton label={removeLabel} onClick={onRemove} />}
  </div>
);

/**
 * One group of the editor: a real heading, an optional "show on resume" switch, the
 * heading text printed on the resume, the entries, and an add button.
 */
export const EditorSection: React.FC<{
  id: string;
  title: string;
  description?: React.ReactNode;
  visible?: boolean;
  onToggleVisible?: () => void;
  resumeHeading?: string;
  onResumeHeadingChange?: (value: string) => void;
  addLabel?: string;
  onAdd?: () => void;
  headerAction?: React.ReactNode;
  emptyText?: string;
  isEmpty?: boolean;
  children?: React.ReactNode;
}> = ({
  id,
  title,
  description,
  visible = true,
  onToggleVisible,
  resumeHeading,
  onResumeHeadingChange,
  addLabel,
  onAdd,
  headerAction,
  emptyText,
  isEmpty,
  children,
}) => (
  <section aria-labelledby={`${id}-title`} className="paper rounded-pack p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h3 id={`${id}-title`} className="font-display text-lg leading-tight text-foreground">
        {title}
      </h3>
      {onToggleVisible && <ShowSwitch on={visible} onToggle={onToggleVisible} sectionName={title.toLowerCase()} />}
      {headerAction}
    </div>
    {description && <p className="mt-1.5 max-w-prose text-[15px] leading-relaxed text-muted-foreground">{description}</p>}

    {!visible ? (
      <p className="mt-4 rounded-xl bg-muted px-4 py-3 text-[13px] font-semibold text-muted-foreground">
        Hidden from your preview and PDF. Switch it back on to show it.
      </p>
    ) : (
      <>
        {onResumeHeadingChange && (
          <Field id={`${id}-heading`} label="Heading on your resume" className="mt-4">
            <Input
              id={`${id}-heading`}
              value={resumeHeading ?? ""}
              onChange={(e) => onResumeHeadingChange(e.target.value)}
              className="font-bold uppercase"
            />
          </Field>
        )}
        {isEmpty && emptyText ? (
          <p className="mt-4 text-[15px] text-muted-foreground">{emptyText}</p>
        ) : (
          children
        )}
        {onAdd && (
          <Button type="button" variant="outline" size="sm" onClick={onAdd} className="mt-5">
            <Plus className="h-4 w-4" />
            {addLabel}
          </Button>
        )}
      </>
    )}
  </section>
);

/** Capsule segmented control for switching views (Edit / Preview / Format check). */
export function ViewSwitch<T extends string>({
  value,
  onChange,
  options,
  label,
  stretch,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; icon?: React.ReactNode }[];
  label: string;
  stretch?: boolean;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("h-12 items-center gap-1 rounded-full bg-muted p-1", stretch ? "flex w-full" : "inline-flex", className)}
    >
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-bold transition-[background-color,color,box-shadow] duration-200 ease-out-expo",
              stretch && "flex-1 px-2",
              active
                ? "bg-card text-foreground shadow-[0_2px_8px_-2px_hsl(var(--foreground)/0.18)]"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
