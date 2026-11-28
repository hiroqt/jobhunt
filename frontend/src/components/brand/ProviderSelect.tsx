import React from "react";
import { ArrowDown01Icon as ChevronDown } from "hugeicons-react";
import { cn } from "@/lib/utils";

/**
 * Which AI engine to use. Values are the backend's provider ids; when a cloud
 * provider has no key on the server, the backend falls back to the offline engine.
 */
export const PROVIDER_OPTIONS = [
  { value: "openrouter", label: "Nemotron 3 Ultra (free, OpenRouter)" },
  { value: "nemotron-light", label: "Nemotron 3.5 (free, faster, OpenRouter)" },
  { value: "gemini", label: "Gemini 2.5 Flash (Google)" },
  { value: "groq", label: "Llama 3.3 (Groq)" },
  { value: "nvidia", label: "Llama 3.3 (NVIDIA NIM)" },
  { value: "glm", label: "GLM-4 Flash (Zhipu)" },
  { value: "fallback", label: "Offline engine (no AI, always works)" },
] as const;

interface ProviderSelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  hint?: string;
  className?: string;
}

export const ProviderSelect: React.FC<ProviderSelectProps> = ({
  id,
  value,
  onChange,
  label = "AI engine",
  hint = "If a cloud engine is busy or unavailable, we switch to the offline engine.",
  className,
}) => (
  <div className={cn("space-y-1.5", className)}>
    <label htmlFor={id} className="block text-sm font-bold text-foreground">
      {label}
    </label>
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full appearance-none rounded-xl border-1.5 border-input bg-card pl-3.5 pr-10 text-sm font-semibold text-foreground transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {PROVIDER_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
    {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
  </div>
);
