import React from "react";
import { cn } from "@/lib/utils";

interface AppLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const PX = { sm: 26, md: 32, lg: 40, xl: 52 };

/** Static brand mark: Sakto's face on a resume sheet. */
export const AppLogo: React.FC<AppLogoProps> = ({ className, size = "md" }) => {
  const px = PX[size] ?? PX.md;
  return (
    <svg
      viewBox="0 0 34 40"
      width={px}
      height={(px * 40) / 34}
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M3 4a3 3 0 0 1 3-3h16l9 9v26a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#fff" />
      <path d="M22 1v6a3 3 0 0 0 3 3h6" fill="hsl(129 18% 86%)" />
      <circle cx="12" cy="18" r="2.6" fill="hsl(159 35% 10%)" />
      <circle cx="22" cy="18" r="2.6" fill="hsl(159 35% 10%)" />
      <path d="M12.5 24.5q4.5 4.5 9 0" stroke="hsl(159 35% 10%)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="8.5" cy="23" r="2" fill="hsl(357 86% 64%)" opacity=".55" />
      <circle cx="25.5" cy="23" r="2" fill="hsl(357 86% 64%)" opacity=".55" />
      <rect x="9" y="30" width="16" height="3" rx="1.5" fill="hsl(92 51% 51%)" />
    </svg>
  );
};
