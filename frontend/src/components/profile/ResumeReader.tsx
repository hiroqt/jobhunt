"use client";

import React, { useRef, useState } from "react";
import { CloudUploadIcon as Upload, File01Icon as FileIcon } from "hugeicons-react";
import { uploadResume } from "@/lib/api";
import { CandidateProfile } from "@/types";
import { AiWorking, PROVIDER_LABELS } from "@/components/brand/AiWorking";
import { ProviderSelect } from "@/components/brand/ProviderSelect";
import { Spinner } from "@/components/brand/Spinner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { InlineNote } from "@/components/profile/ProfileParts";
import { cn } from "@/lib/utils";

interface ResumeReaderProps {
  /** Called with the updated profile once the resume has been read. */
  onRead: (profile: CandidateProfile) => void;
  onOpenPrivacy: () => void;
}

function sizeLabel(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Upload or paste a resume; the chosen AI engine fills in the profile and skills. */
export const ResumeReader: React.FC<ResumeReaderProps> = ({ onRead, onOpenPrivacy }) => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [pastedResumeText, setPastedResumeText] = useState("");
  const [resumeProvider, setResumeProvider] = useState("nemotron-light");
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [resumeParseSuccess, setResumeParseSuccess] = useState<string | null>(null);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<"file" | "paste">("file");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const file = uploadMode === "file" ? resumeFile : null;
  const text = uploadMode === "paste" ? pastedResumeText.trim() : "";
  const ready = Boolean(file || text);

  const handleResumeUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setResumeParseSuccess(null);
    setResumeError(null);
    if (!ready) {
      setResumeError(uploadMode === "file" ? "Choose your resume file first." : "Paste your resume text first.");
      return;
    }
    setIsParsingResume(true);
    try {
      const res = await uploadResume(file, text || undefined, resumeProvider);
      const n = res.skills?.length || 0;
      setResumeParseSuccess(
        n > 0
          ? `Done! We found ${n} skill${n === 1 ? "" : "s"} and filled in your details. Check them over below.`
          : "We read your resume but didn't spot any skills. Add them below, or try again with a cloud AI engine."
      );
      onRead(res);
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : "";
      setResumeError(`We couldn't read that resume${detail}. Try a PDF or TXT file, paste the text instead, or switch to the offline engine.`);
    } finally {
      setIsParsingResume(false);
    }
  };

  if (isParsingResume) {
    return (
      <AiWorking
        variant="compact"
        mascot="reading"
        title="Reading your resume"
        steps={["Opening your file", "Finding your skills", "Spotting roles you fit", "Filling in your profile"]}
        context={`Using ${PROVIDER_LABELS[resumeProvider] || resumeProvider}. Usually 5 to 20 seconds.`}
        stepMs={2600}
      />
    );
  }

  return (
    <form onSubmit={handleResumeUpload} className="space-y-5">
      {resumeParseSuccess && <InlineNote tone="success">{resumeParseSuccess}</InlineNote>}

      <Tabs value={uploadMode} onValueChange={(v) => setUploadMode(v as "file" | "paste")}>
        <TabsList aria-label="How to add your resume">
          <TabsTrigger value="file">Upload a file</TabsTrigger>
          <TabsTrigger value="paste">Paste text</TabsTrigger>
        </TabsList>

        <TabsContent value="file" className="mt-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) setResumeFile(f);
            }}
            className={cn(
              "flex w-full flex-col items-center gap-2.5 rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              dragOver ? "border-mango bg-mango-soft" : "border-input bg-background hover:border-foreground/30"
            )}
          >
            {resumeFile ? (
              <>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cala-soft text-cala-ink">
                  <FileIcon className="h-5 w-5" />
                </span>
                <span className="max-w-full truncate text-[15px] font-bold text-foreground">{resumeFile.name}</span>
                <span className="text-[13px] text-muted-foreground">
                  <span className="tabular">{sizeLabel(resumeFile.size)}</span>. Click to pick a different file.
                </span>
              </>
            ) : (
              <>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-foreground">
                  <Upload className="h-5 w-5" />
                </span>
                <span className="text-[15px] font-bold text-foreground">Drop your resume here, or click to choose</span>
                <span className="text-[13px] text-muted-foreground">PDF or TXT file</span>
              </>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) setResumeFile(e.target.files[0]);
            }}
            className="sr-only"
            tabIndex={-1}
            aria-label="Choose a PDF or TXT resume"
          />
        </TabsContent>

        <TabsContent value="paste" className="mt-4 space-y-1.5">
          <label htmlFor="resume-paste" className="block text-sm font-bold text-foreground">
            Your resume text
          </label>
          <Textarea
            id="resume-paste"
            rows={8}
            value={pastedResumeText}
            onChange={(e) => setPastedResumeText(e.target.value)}
            placeholder="Copy everything from your resume and paste it here: experience, education, skills and links."
            className="text-[15px]"
          />
        </TabsContent>
      </Tabs>

      <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <ProviderSelect id="resume-ai-provider" value={resumeProvider} onChange={setResumeProvider} hint="" />
        <Button type="submit" disabled={!ready} className="w-full sm:w-auto">
          {isParsingResume ? (
            <>
              <Spinner /> Reading…
            </>
          ) : (
            <>
              <FileIcon className="h-4 w-4" /> Read my resume
            </>
          )}
        </Button>
      </div>

      {resumeError && <InlineNote tone="error">{resumeError}</InlineNote>}

      <p className="text-[13px] leading-relaxed text-muted-foreground">
        Your resume goes to the AI engine you pick. The offline engine doesn&apos;t send it anywhere else. If a cloud engine is busy,
        we switch to the offline one.{" "}
        <button
          type="button"
          onClick={onOpenPrivacy}
          className="font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4"
        >
          Privacy notes
        </button>
      </p>
    </form>
  );
};
