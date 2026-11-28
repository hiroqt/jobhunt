import React from "react";
import { cn } from "@/lib/utils";

/**
 * Top of every page. The page name already sits in the header bar (h1), so this
 * carries one plain sentence about what the page is for, plus the page actions.
 * No icon tiles, no eyebrow labels, no repeated title.
 */
export const PageIntro: React.FC<{
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}> = ({ children, actions, className }) => (
  <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", className)}>
    <p className="max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{children}</p>
    {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
  </div>
);
