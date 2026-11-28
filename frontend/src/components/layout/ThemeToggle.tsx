"use client";

import React, { useEffect, useState } from "react";
import { Sun03Icon as Sun, Moon02Icon as Moon, LaptopIcon as Laptop } from "hugeicons-react";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
  /** "rail" sits on the dark nav rail; "default" sits on page surfaces. */
  tone?: "rail" | "default";
}

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Auto", icon: Laptop },
] as const;

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className, tone = "default" }) => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full p-0.5",
        tone === "rail" ? "bg-rail-raised" : "bg-muted",
        className
      )}
    >
      {OPTIONS.map((o) => {
        const active = mounted && theme === o.value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={o.label}
            title={o.label}
            onClick={() => setTheme(o.value)}
            className={cn(
              "grid h-7 w-7 place-items-center rounded-full transition-colors duration-200",
              tone === "rail"
                ? active
                  ? "bg-rail-foreground text-rail"
                  : "text-rail-muted hover:text-white"
                : active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
};
