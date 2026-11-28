"use client";

import React from "react";
import { AiWorking, PROVIDER_LABELS } from "@/components/brand/AiWorking";

interface AiPrepLoaderProps {
  jobTitle?: string;
  company?: string;
  provider?: string;
}

/** Shown while an interview prep kit is generated. */
export const AiPrepLoader: React.FC<AiPrepLoaderProps> = ({ jobTitle, company, provider = "openrouter" }) => {
  const engine = PROVIDER_LABELS[provider] || provider;
  const role = jobTitle ? `${jobTitle}${company ? ` at ${company}` : ""}` : "this role";
  return (
    <AiWorking
      mascot="thinking"
      title={`Building your prep kit for ${role}`}
      steps={[
        "Reading the job description",
        "Choosing questions they're likely to ask",
        "Outlining STAR answers you can adapt",
        "Adding smart questions for you to ask",
        "Putting your kit together",
      ]}
      context={`Using ${engine}. This usually takes 10 to 30 seconds.`}
      stepMs={3600}
    />
  );
};
