"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import { AiWorking, PROVIDER_LABELS } from "@/components/brand/AiWorking";
import { Spinner } from "@/components/brand/Spinner";
import { ProviderSelect } from "@/components/brand/ProviderSelect";
import {
  Tick02Icon as Check,
  Copy01Icon as Copy,
  Download01Icon as Download,
  BookmarkCheck01Icon as BookmarkCheck,
  ArrowExpand01Icon as Expand,
  ArrowUp01Icon as ArrowUp,
  ArrowRight01Icon as ArrowRight,
  ArrowDown01Icon as ChevronDown,
  LinkSquare01Icon as ExternalLink,
  Mail01Icon as Mail,
} from "hugeicons-react";
import { Job, CoverLetterGenResponse, CoverLetterTone, CoverLetterLength } from "@/types";
import { generateCoverLetter, saveCoverLetterForJob, getApplications } from "@/lib/api";
import { buildGmailComposeUrl, buildMailtoUrl, isUrlLengthSafe } from "@/lib/gmail";
import { notifyWorkspaceChanged } from "@/lib/events";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChoiceCapsules } from "@/components/coverletter/ChoiceCapsules";
import { isNetworkError, rawErrorMessage } from "@/components/jobs/capture/friendlyError";
import { cn } from "@/lib/utils";

interface CoverLetterGeneratorProps {
  job: Job;
  isModal?: boolean;
  onClose?: () => void;
  onFullscreen?: () => void;
  onSaved?: () => void;
}

/** Labels are plain words; values stay the backend's tone ids. */
const TONE_OPTIONS: { value: CoverLetterTone; label: string; hint: string }[] = [
  { value: "professional", label: "Professional", hint: "Polished and balanced. Safe for almost any job." },
  { value: "impactful", label: "Confident", hint: "Leads with your results and the difference you made." },
  { value: "technical", label: "Technical", hint: "Goes deeper into your tools, skills and how you work." },
  { value: "startup", label: "Startup-friendly", hint: "Energetic. Shows ownership and that you learn fast." },
];

const LENGTH_OPTIONS: { value: CoverLetterLength; label: string; note: string }[] = [
  { value: "concise", label: "Short", note: "~200 words" },
  { value: "standard", label: "Standard", note: "~350" },
  { value: "detailed", label: "Detailed", note: "~480" },
];

const ALERT = "rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink";

/**
 * Strictly strips all emojis, emoticons, and decorative pictographs from text.
 */
export function stripEmojis(text: string): string {
  if (!text) return "";
  return text
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2702}-\u{27B0}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{FE00}-\u{FE0F}\u{2300}-\u{23FF}\u{2B50}-\u{2B55}]/gu, "")
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/ ([,\.!\?:;])/g, "$1")
    .trim();
}

export function CoverLetterGenerator({ job, isModal = false, onClose, onFullscreen, onSaved }: CoverLetterGeneratorProps) {
  const uid = useId();
  const [tone, setTone] = useState<CoverLetterTone>("professional");
  const [length, setLength] = useState<CoverLetterLength>("standard");
  const [provider, setProvider] = useState<string>("openrouter");
  const [hiringManager, setHiringManager] = useState<string>("");
  const [customInstructions, setCustomInstructions] = useState<string>("");
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  // Bring the "writing" state into view; in the drawer it otherwise sits below the fold.
  useEffect(() => {
    if (loading) loaderRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [loading]);
  const [saving, setSaving] = useState<boolean>(false);
  const [result, setResult] = useState<CoverLetterGenResponse | null>(null);
  const [editableLetter, setEditableLetter] = useState<string>("");
  const [viewMode, setViewMode] = useState<"formatted" | "edit">("formatted");

  const [genError, setGenError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [copiedSubject, setCopiedSubject] = useState<boolean>(false);
  const [copiedBody, setCopiedBody] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [existingCoverLetter, setExistingCoverLetter] = useState<string | null>(null);

  // Email & Gmail dispatch
  const [recipientEmail, setRecipientEmail] = useState<string>(job.contact_email || "");
  const [emailSubject, setEmailSubject] = useState<string>(`Application for ${job.title} - ${job.company}`);
  const [emailDetectionSource, setEmailDetectionSource] = useState<"job_post" | "application" | "manual" | null>(
    job.contact_email ? "job_post" : null
  );
  const [copiedEmailAndSubject, setCopiedEmailAndSubject] = useState<boolean>(false);

  // Check if job already has a saved cover letter in an Application
  useEffect(() => {
    let isMounted = true;
    async function checkExisting() {
      try {
        const apps = await getApplications({ jobId: job.id });
        if (isMounted && apps && apps.length > 0) {
          if (apps[0].recruiter_email && !job.contact_email) {
            setRecipientEmail(apps[0].recruiter_email);
            setEmailDetectionSource("application");
          }
          if (apps[0].custom_cover_letter) {
            const cleaned = stripEmojis(apps[0].custom_cover_letter);
            setExistingCoverLetter(cleaned);
            if (!result) {
              setEditableLetter(cleaned);
            }
          }
        } else if (isMounted) {
          setExistingCoverLetter(null);
        }
      } catch (err) {
        console.error("Error checking existing cover letter:", err);
      }
    }
    checkExisting();
    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job.id, job.contact_email]);

  useEffect(() => {
    if (job.contact_email) {
      setRecipientEmail(job.contact_email);
      setEmailDetectionSource("job_post");
    }
  }, [job.contact_email]);

  const handleGenerate = async () => {
    setLoading(true);
    setSaveSuccess(false);
    setGenError(null);
    setSaveError(null);
    setNotice(null);
    try {
      const data = await generateCoverLetter({
        job_id: job.id,
        job_title: job.title,
        company: job.company,
        job_description: job.raw_description || job.summary || "",
        tone,
        length,
        custom_instructions: customInstructions.trim() ? stripEmojis(customInstructions.trim()) : undefined,
        hiring_manager_name: hiringManager.trim() ? stripEmojis(hiringManager.trim()) : undefined,
        provider,
      });

      // Strict zero-emoji guarantee on frontend
      const cleanedData: CoverLetterGenResponse = {
        ...data,
        cover_letter: stripEmojis(data.cover_letter),
        subject_line: stripEmojis(data.subject_line),
        salutation: stripEmojis(data.salutation),
        sign_off: stripEmojis(data.sign_off),
        body_paragraphs: data.body_paragraphs.map(stripEmojis),
        matched_skills_highlighted: data.matched_skills_highlighted.map(stripEmojis),
        key_strengths_featured: data.key_strengths_featured.map(stripEmojis),
        word_count: stripEmojis(data.cover_letter).split(/\s+/).length,
      };

      setResult(cleanedData);
      setEditableLetter(cleanedData.cover_letter);
      if (cleanedData.subject_line) {
        setEmailSubject(stripEmojis(cleanedData.subject_line));
      }
      setViewMode("formatted");
    } catch (err) {
      const raw = rawErrorMessage(err);
      setGenError(
        isNetworkError(raw)
          ? "We couldn't reach the server. Check your connection and try again."
          : /rate limit|http 429/i.test(raw)
          ? "You've written a lot of letters in a short time. Wait a minute, then try again."
          : provider === "fallback"
          ? "We couldn't write the letter this time. Try again in a moment."
          : "We couldn't write the letter this time. Try again, or pick the offline engine under AI engine."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (text: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      setNotice("Your browser blocked copying. Select the text and copy it yourself.");
    }
  };

  const handleCopyBody = () => {
    const textToCopy = stripEmojis(editableLetter || result?.cover_letter || "");
    if (!textToCopy) return;
    copyText(textToCopy, () => {
      setCopiedBody(true);
      setTimeout(() => setCopiedBody(false), 2000);
    });
  };

  const handleCopySubject = () => {
    const rawSubject = emailSubject || result?.subject_line || `Application for ${job.title} - Candidate`;
    copyText(stripEmojis(rawSubject), () => {
      setCopiedSubject(true);
      setTimeout(() => setCopiedSubject(false), 2000);
    });
  };

  const handleDraftInGmail = () => {
    const textBody = stripEmojis(editableLetter || result?.cover_letter || "");
    const subject = stripEmojis(emailSubject || `Application for ${job.title} - ${job.company}`);
    const to = recipientEmail.trim();

    const gmailUrl = buildGmailComposeUrl({ to, subject, body: textBody });

    if (!isUrlLengthSafe(gmailUrl)) {
      navigator.clipboard.writeText(textBody).catch(() => {});
      const safeUrl = buildGmailComposeUrl({
        to,
        subject,
        body: "Cover letter text has been copied to your clipboard! Paste directly here (Ctrl+V / Cmd+V).",
      });
      window.open(safeUrl, "_blank", "noopener,noreferrer");
      setNotice("Your letter is too long for a Gmail link, so we copied it. Paste it into the email body.");
    } else {
      window.open(gmailUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleOpenMailto = () => {
    const textBody = stripEmojis(editableLetter || result?.cover_letter || "");
    const subject = stripEmojis(emailSubject || `Application for ${job.title} - ${job.company}`);
    const to = recipientEmail.trim();
    window.location.href = buildMailtoUrl({ to, subject, body: textBody });
  };

  const handleCopyEmailAndSubject = () => {
    const to = recipientEmail.trim() || "No recipient email specified";
    const subject = stripEmojis(emailSubject || `Application for ${job.title} - ${job.company}`);
    copyText(`To: ${to}\nSubject: ${subject}`, () => {
      setCopiedEmailAndSubject(true);
      setTimeout(() => setCopiedEmailAndSubject(false), 2000);
    });
  };

  const handleSaveToApplication = async () => {
    const textToSave = stripEmojis(editableLetter || result?.cover_letter || "");
    if (!textToSave) return;
    setSaving(true);
    setSaveSuccess(false);
    setSaveError(null);
    try {
      await saveCoverLetterForJob(job.id, textToSave, recipientEmail.trim() || undefined);
      setSaveSuccess(true);
      setExistingCoverLetter(textToSave);
      notifyWorkspaceChanged();
      if (onSaved) onSaved();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(
        isNetworkError(rawErrorMessage(err))
          ? "We couldn't reach the server, so the letter isn't saved yet. Check your connection and try again."
          : "We couldn't save the letter to this job. Try again in a moment."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = (format: "txt" | "md") => {
    const text = stripEmojis(editableLetter || result?.cover_letter || "");
    if (!text) return;
    const filename = `Cover_Letter_${job.company.replace(/\s+/g, "_")}_${job.title.replace(/\s+/g, "_")}.${format}`;
    const element = document.createElement("a");
    const file = new Blob([text], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const letterText = editableLetter || result?.cover_letter || "";
  const wordCount = letterText.trim() ? letterText.trim().split(/\s+/).length : 0;
  const toneHint = TONE_OPTIONS.find((t) => t.value === tone)?.hint;
  const highlighted = result?.matched_skills_highlighted?.filter(Boolean) ?? [];
  const showOutput = !loading && (result || existingCoverLetter);

  return (
    <div className="min-w-0 space-y-8">
      {/* Inline (Jobs page) controls: open larger or tuck away */}
      {!isModal && (onFullscreen || onClose) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-foreground">Cover letter</h3>
          <div className="flex items-center gap-1">
            {onFullscreen && (
              <Button type="button" variant="ghost" size="sm" onClick={onFullscreen}>
                <Expand className="h-4 w-4" /> Full screen
              </Button>
            )}
            {onClose && (
              <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                <ArrowUp className="h-4 w-4" /> Hide
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Settings */}
      <section aria-label="How the letter should sound" className="space-y-6">
        <ChoiceCapsules
          name={`${uid}-tone`}
          legend="Tone"
          options={TONE_OPTIONS}
          value={tone}
          onChange={setTone}
          hint={toneHint}
          hintId={`${uid}-tone-hint`}
        />
        <ChoiceCapsules name={`${uid}-length`} legend="Length" options={LENGTH_OPTIONS} value={length} onChange={setLength} />

        <ProviderSelect id={`${uid}-provider`} value={provider} onChange={setProvider} className="max-w-md" />

        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            aria-expanded={showAdvanced}
            className="inline-flex items-center gap-1.5 text-left text-sm font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4"
          >
            {showAdvanced ? "Hide the extra details" : "Add a story to highlight, or who to address it to"}
            <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", showAdvanced && "rotate-180")} />
          </button>

          {showAdvanced && (
            <div className="animate-rise grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor={`${uid}-story`} className="block text-sm font-bold text-foreground">
                  A story or result to highlight <span className="font-semibold text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id={`${uid}-story`}
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="e.g. Ran our org's page and doubled its followers"
                  className="text-[15px]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor={`${uid}-recipient`} className="block text-sm font-bold text-foreground">
                  Recipient name <span className="font-semibold text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id={`${uid}-recipient`}
                  value={hiringManager}
                  onChange={(e) => setHiringManager(e.target.value)}
                  placeholder="e.g. Ms. Reyes, or the Hiring Team"
                  className="text-[15px]"
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <Button type="button" variant="next" size="lg" onClick={handleGenerate} disabled={loading} className="w-full sm:w-auto">
            {loading ? (
              <>
                <Spinner /> Writing…
              </>
            ) : (
              <>
                {result ? "Write it again" : "Write my cover letter"} <ArrowRight className="h-5 w-5" />
              </>
            )}
          </Button>
          {genError && (
            <p role="alert" className={ALERT}>
              {genError}
            </p>
          )}
        </div>
      </section>

      {loading && (
        <div ref={loaderRef} className="paper rounded-pack px-5 sm:px-6">
          <AiWorking
            variant="compact"
            mascot="reading"
            title="Writing your cover letter"
            steps={[
              "Reading the job post",
              "Matching it to your strongest skills",
              "Drafting in the tone you picked",
              "Polishing the opening and closing",
            ]}
            context={`Using ${PROVIDER_LABELS[provider] || provider}. Usually 10 to 25 seconds.`}
            stepMs={3200}
          />
        </div>
      )}

      {/* The letter */}
      {showOutput && (
        <section aria-labelledby={`${uid}-letter`} className="animate-rise space-y-5 border-t border-border pt-7">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h3 id={`${uid}-letter`} className="font-display text-xl text-foreground">
              Your cover letter
            </h3>
            {existingCoverLetter && !result && (
              <Badge variant="success">
                <BookmarkCheck className="h-3.5 w-3.5" /> Saved to this application
              </Badge>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`${uid}-subject`} className="block text-sm font-bold text-foreground">
              Email subject
            </label>
            <div className="flex gap-2">
              <Input
                id={`${uid}-subject`}
                value={emailSubject}
                onChange={(e) => setEmailSubject(stripEmojis(e.target.value))}
                placeholder="Application for…"
                className="min-w-0 flex-1 text-[15px]"
              />
              <Button type="button" variant="outline" onClick={handleCopySubject} className="h-11 shrink-0 px-4">
                {copiedSubject ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedSubject ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-semibold text-muted-foreground tabular">{wordCount} words</p>
              <div className="inline-flex rounded-full bg-muted p-1" role="group" aria-label="Letter view">
                {(["formatted", "edit"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={viewMode === m}
                    onClick={() => setViewMode(m)}
                    className={cn(
                      "rounded-full px-3.5 py-1 text-[13px] font-bold transition-colors",
                      viewMode === m
                        ? "bg-card text-foreground shadow-[0_2px_8px_-2px_hsl(var(--foreground)/0.18)]"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {m === "formatted" ? "Read" : "Edit"}
                  </button>
                ))}
              </div>
            </div>

            {viewMode === "formatted" ? (
              <article
                aria-label="Cover letter"
                className="paper rounded-pack px-5 py-7 sm:px-10 sm:py-10"
              >
                <div className="mx-auto max-w-[70ch] whitespace-pre-line break-words font-sans text-[15px] leading-[1.75] text-foreground">
                  {letterText}
                </div>
              </article>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor={`${uid}-edit`} className="sr-only">
                  Edit your cover letter
                </label>
                <Textarea
                  id={`${uid}-edit`}
                  value={editableLetter}
                  onChange={(e) => setEditableLetter(stripEmojis(e.target.value))}
                  rows={18}
                  className="rounded-pack px-5 py-6 font-sans text-[15px] leading-[1.75] sm:px-8"
                />
                <p className="text-[13px] text-muted-foreground">Your edits are used when you copy, download or save.</p>
              </div>
            )}
          </div>

          {highlighted.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-bold text-foreground">Skills it highlights</p>
              <ul className="flex flex-wrap gap-1.5">
                {highlighted.map((skill) => (
                  <li
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full bg-cala-soft px-2.5 py-1 text-[13px] font-semibold text-cala-ink"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={handleCopyBody}>
                {copiedBody ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedBody ? "Copied" : "Copy"}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline">
                    <Download className="h-4 w-4" /> Download <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuItem onSelect={() => handleDownload("txt")}>Plain text (.txt)</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => handleDownload("md")}>Markdown (.md)</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button type="button" onClick={handleSaveToApplication} disabled={saving}>
                {saving ? (
                  <>
                    <Spinner /> Saving…
                  </>
                ) : saveSuccess ? (
                  <>
                    <Check className="h-4 w-4" /> Saved
                  </>
                ) : (
                  <>
                    <BookmarkCheck className="h-4 w-4" /> Save to this application
                  </>
                )}
              </Button>
            </div>
            {saveSuccess && (
              <p role="status" className="animate-pop text-[13px] font-semibold text-cala-ink">
                Saved. You'll find it with this job in Jobs.
              </p>
            )}
            {saveError && (
              <p role="alert" className={ALERT}>
                {saveError}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-xl bg-secondary px-4 py-3 text-sm font-semibold text-foreground">
                {notice}
              </p>
            )}
          </div>

          {/* Send by email */}
          <div className="space-y-4 border-t border-border pt-6">
            <div>
              <h4 className="text-base font-extrabold text-foreground">Send it by email</h4>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Opens a draft with your letter filled in. Remember to attach your resume.
              </p>
            </div>
            <div className="max-w-md space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor={`${uid}-to`} className="text-sm font-bold text-foreground">
                  Recipient email
                </label>
                {recipientEmail && emailDetectionSource === "job_post" && (
                  <Badge variant="success">Found in the job post</Badge>
                )}
                {recipientEmail && emailDetectionSource === "application" && (
                  <Badge variant="muted">From your saved application</Badge>
                )}
              </div>
              <Input
                id={`${uid}-to`}
                type="email"
                value={recipientEmail}
                onChange={(e) => {
                  setRecipientEmail(e.target.value);
                  setEmailDetectionSource("manual");
                }}
                placeholder="hiring@company.com"
                className="text-[15px]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={handleDraftInGmail}>
                <Mail className="h-4 w-4" /> Draft in Gmail <ExternalLink className="h-3.5 w-3.5" />
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleOpenMailto}>
                <Mail className="h-4 w-4" /> Open my mail app
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={handleCopyEmailAndSubject}>
                {copiedEmailAndSubject ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedEmailAndSubject ? "Copied" : "Copy email and subject"}
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
