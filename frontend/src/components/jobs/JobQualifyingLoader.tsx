"use client";

import React from "react";
import { AiWorking, PROVIDER_LABELS } from "@/components/brand/AiWorking";

interface JobQualifyingLoaderProps {
  url?: string;
  rawText?: string;
  provider?: string;
}

function getDomain(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Shown while a pasted job link or text is read and scored. */
export const JobQualifyingLoader: React.FC<JobQualifyingLoaderProps> = ({ url, provider = "openrouter" }) => {
  const domain = getDomain(url);
  const engine = PROVIDER_LABELS[provider] || provider;
  return (
    <AiWorking
      mascot="scanning"
      title="Checking how well you fit"
      steps={[
        domain ? `Opening the post on ${domain}` : "Reading the job post",
        "Picking out duties and must-have skills",
        "Comparing them with your profile",
        "Working out your Fit Facts",
      ]}
      context={`Using ${engine}. This usually takes 5 to 20 seconds.`}
      stepMs={3000}
    />
  );
};
