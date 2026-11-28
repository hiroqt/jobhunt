import React from "react";
import { Mascot } from "@/components/brand/Mascot";
import { cn } from "@/lib/utils";

/** Quick data loads (not AI work): a small mascot and a plain label. */
export const PageLoading: React.FC<{ label?: string; className?: string }> = ({ label = "Loading…", className }) => (
  <div className={cn("flex flex-col items-center justify-center gap-3 py-16 text-center", className)} role="status" aria-live="polite">
    <Mascot state="reading" size={72} />
    <p className="text-sm font-bold text-muted-foreground">{label}</p>
  </div>
);
