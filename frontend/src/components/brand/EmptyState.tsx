import React from "react";
import { Mascot, MascotState } from "@/components/brand/Mascot";
import { cn } from "@/lib/utils";

/** Nothing here yet: Sakto, one line on why, one line on what to do, and the actions. */
export const EmptyState: React.FC<{
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  mascot?: MascotState;
  className?: string;
  compact?: boolean;
}> = ({ title, children, actions, mascot = "idle", className, compact }) => (
  <div
    className={cn(
      "flex flex-col items-center gap-4 rounded-pack border-2 border-dashed border-border text-center",
      compact ? "px-5 py-8" : "px-6 py-12",
      className
    )}
  >
    <Mascot state={mascot} size={compact ? 72 : 96} />
    <div className="max-w-md space-y-1.5">
      <p className="text-lg font-extrabold text-foreground">{title}</p>
      {children && <div className="text-[15px] leading-relaxed text-muted-foreground">{children}</div>}
    </div>
    {actions && <div className="flex flex-wrap justify-center gap-2">{actions}</div>}
  </div>
);
