"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowLeft01Icon as ArrowLeft,
  ArrowRight01Icon as ArrowRight,
  Cancel01Icon as X,
  CloudUploadIcon as Upload,
  File01Icon as FileIcon,
  Tick02Icon as Check,
} from "hugeicons-react";
import { useOnboarding } from "@/context/OnboardingContext";
import { uploadResume, updateCandidateProfile } from "@/lib/api";
import { hasPendingJob, notifyWorkspaceChanged } from "@/lib/events";
import { Mascot, MascotState } from "@/components/brand/Mascot";
import { AiWorking } from "@/components/brand/AiWorking";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Step = "resume" | "role" | "place" | "done";
const STEPS: { id: Exclude<Step, "done">; label: string }[] = [
  { id: "resume", label: "Resume" },
  { id: "role", label: "Role" },
  { id: "place", label: "Location" },
];

const ROLE_IDEAS = [
  "Customer Service Representative",
  "Marketing Associate",
  "Administrative Assistant",
  "Junior Software Developer",
  "Data Analyst",
  "Graphic Designer",
  "Sales Associate",
  "HR Assistant",
];

const EXPERIENCE = [
  { years: 0, label: "None yet", hint: "Student or fresh grad" },
  { years: 1, label: "About a year", hint: "Internships count" },
  { years: 2, label: "2 years", hint: "Some full-time work" },
  { years: 3, label: "3+ years", hint: "Switching careers" },
];

const WORK_TYPES = ["Remote", "Hybrid", "On-site"];
/** Jobs store "Onsite"; the matcher compares exact lowercase strings. */
const toStored = (w: string) => (w === "On-site" ? "Onsite" : w);
const toLabel = (w: string) => (w.toLowerCase().replace(/[\s_-]/g, "") === "onsite" ? "On-site" : w);

/** Small chip input: type, press Enter or comma to add. */
const ChipInput: React.FC<{
  id: string;
  values: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
  max?: number;
}> = ({ id, values, onChange, placeholder, max = 5 }) => {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const v = raw.trim();
    if (!v || values.some((x) => x.toLowerCase() === v.toLowerCase()) || values.length >= max) return;
    onChange([...values, v]);
    setDraft("");
  };
  return (
    <div className="space-y-2.5">
      <Input
        id={id}
        value={draft}
        placeholder={values.length >= max ? `That's ${max}, plenty for now` : placeholder}
        disabled={values.length >= max}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && values.length) {
            onChange(values.slice(0, -1));
          }
        }}
        onBlur={() => add(draft)}
        className="h-12 text-base"
      />
      {values.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Added">
          {values.map((v) => (
            <li key={v} className="animate-pop inline-flex items-center gap-1.5 rounded-full bg-primary py-1 pl-3 pr-1.5 text-sm font-bold text-primary-foreground">
              {v}
              <button
                type="button"
                onClick={() => onChange(values.filter((x) => x !== v))}
                className="grid h-5 w-5 place-items-center rounded-full hover:bg-primary-foreground/20"
                aria-label={`Remove ${v}`}
              >
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const SetupWizard: React.FC = () => {
  const router = useRouter();
  const { isWizardOpen, closeWizard, isReturning, profile, refresh } = useOnboarding();

  const [step, setStep] = useState<Step>("resume");
  const [file, setFile] = useState<File | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [pasted, setPasted] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [skillsFound, setSkillsFound] = useState<string[]>([]);
  const [firstName, setFirstName] = useState("");

  const [roles, setRoles] = useState<string[]>([]);
  const [years, setYears] = useState<number | null>(null);
  // The real number of years (from the profile or the resume). The radio only
  // offers buckets 0-3, so we save only when the user picks one, and never
  // shrink a larger real value down to the "3+" bucket.
  const [actualYears, setActualYears] = useState<number | null>(null);
  const [yearsTouched, setYearsTouched] = useState(false);
  const [places, setPlaces] = useState<string[]>([]);
  const [workTypes, setWorkTypes] = useState<string[]>(["Remote", "Hybrid"]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  // Start from whatever the workspace already knows.
  useEffect(() => {
    if (!isWizardOpen) return;
    setStep("resume");
    setParseError(null);
    setSaveError(null);
    setYearsTouched(false);
    if (profile) {
      // Load the full lists: reopening setup must never drop roles or places.
      if (profile.target_roles.length) setRoles(profile.target_roles);
      if (profile.preferred_locations.length) setPlaces(profile.preferred_locations);
      if (profile.years_of_experience) {
        setActualYears(profile.years_of_experience);
        setYears(Math.min(3, profile.years_of_experience));
      }
      if (profile.workplace_types.length) setWorkTypes(profile.workplace_types.map(toLabel));
      if (profile.skills.length) setSkillsFound(profile.skills.map((s) => s.skill_name));
      if (profile.full_name) setFirstName(profile.full_name.split(" ")[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWizardOpen]);

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const mascotState: MascotState =
    step === "done" ? "celebrating" : parsing ? "reading" : step === "resume" ? "wave" : step === "role" ? "thinking" : "idle";

  async function readResume() {
    if (!file && !pasted.trim()) return;
    setParsing(true);
    setParseError(null);
    try {
      // Send exactly one source: the pasted text in paste mode, the file otherwise.
      const p = await uploadResume(pasteMode ? null : file, pasteMode ? pasted : undefined);
      setSkillsFound(p.skills.map((s) => s.skill_name));
      if (p.full_name) setFirstName(p.full_name.split(" ")[0]);
      if (p.target_roles.length && roles.length === 0) setRoles(p.target_roles.slice(0, 3));
      if (p.preferred_locations.length && places.length === 0) setPlaces(p.preferred_locations.slice(0, 5));
      if (p.years_of_experience) {
        setActualYears(p.years_of_experience);
        if (!yearsTouched) setYears(Math.min(3, p.years_of_experience));
      }
      notifyWorkspaceChanged();
    } catch (e) {
      setParseError(
        e instanceof Error && e.message
          ? `We couldn't read that resume (${e.message}). Try a PDF or TXT file, or paste the text instead.`
          : "We couldn't read that resume. Try a PDF or TXT file, or paste the text instead."
      );
    } finally {
      setParsing(false);
    }
  }

  async function saveAndFinish() {
    setSaving(true);
    setSaveError(null);
    try {
      const yearsPatch =
        yearsTouched && years !== null
          ? { years_of_experience: years === 3 && (actualYears ?? 0) > 3 ? (actualYears as number) : years }
          : {};
      await updateCandidateProfile({
        target_roles: roles,
        ...yearsPatch,
        preferred_locations: places,
        workplace_types: workTypes.map(toStored),
      });
      await refresh();
      notifyWorkspaceChanged();
      setStep("done");
    } catch (e) {
      setSaveError("We couldn't save that. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  function finish(goTo?: string) {
    closeWizard();
    if (goTo) router.push(goTo);
  }

  const searchHref = `/searches?new=1${roles[0] ? `&role=${encodeURIComponent(roles[0])}` : ""}${
    places[0] ? `&location=${encodeURIComponent(places[0])}` : ""
  }${workTypes[0] ? `&work=${encodeURIComponent(workTypes[0])}` : ""}`;

  const resumeReady = skillsFound.length > 0;
  // A job pasted on the landing page waits for setup; PendingJobLauncher opens it after.
  const pendingJob = step === "done" && hasPendingJob();

  function pickFile(f: File | null | undefined) {
    if (!f) return;
    const okType = /\.(pdf|txt)$/i.test(f.name) || f.type === "application/pdf" || f.type === "text/plain";
    if (!okType) {
      setParseError("That file type isn't supported. Use a PDF or TXT file, or paste the text instead.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setParseError("That file is over 5 MB. Try a smaller PDF, or paste the text instead.");
      return;
    }
    setParseError(null);
    setFile(f);
  }

  return (
    <DialogPrimitive.Root open={isWizardOpen} onOpenChange={(o) => !o && closeWizard({ dismissed: true })}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto outline-none md:flex-row"
          aria-describedby="setup-intro"
          onOpenAutoFocus={(e) => {
            // Land on the dialog itself, not on "Skip setup", so nothing lights up uninvited.
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus();
          }}
          tabIndex={-1}
        >
          {/* Rail: mascot + progress */}
          <aside className="relative flex shrink-0 flex-col bg-rail text-rail-foreground [--mascot-line:148_30%_86%] md:w-[38%] md:max-w-[520px]">
            <div className="flex flex-1 flex-row items-center gap-5 px-6 py-5 md:flex-col md:items-start md:justify-center md:gap-8 md:px-12 md:py-12">
              <Mascot state={mascotState} size={190} className="hidden md:block" />
              <Mascot state={mascotState} size={72} className="md:hidden" />
              <div className="min-w-0">
                <DialogPrimitive.Title className="font-display text-2xl leading-tight text-white md:text-[2.1rem]">
                  {step === "done"
                    ? `You're all set${firstName ? `, ${firstName}` : ""}!`
                    : isReturning
                    ? "Welcome back! Let's set up again."
                    : "Hi, I'm Sakto. Let's find jobs that fit you."}
                </DialogPrimitive.Title>
                <p id="setup-intro" className="mt-2 max-w-sm text-sm leading-relaxed text-rail-muted md:text-base">
                  {step === "done"
                    ? "Your profile is ready. Every job you find will now get a fit score."
                    : isReturning
                    ? "Your workspace only lasts while this tab is open, so it starts fresh each visit. Three quick steps, about a minute."
                    : "Three quick steps, about a minute. You can change anything later."}
                </p>
              </div>
            </div>
            {step !== "done" && (
              <ol className="hidden gap-2 px-12 pb-10 md:flex" aria-label="Setup progress">
                {STEPS.map((s, i) => (
                  <li key={s.id} className="flex-1">
                    <span
                      className={cn(
                        "block h-2 rounded-full transition-colors duration-300",
                        i < stepIndex ? "bg-cala" : i === stepIndex ? "bg-mango" : "bg-rail-raised"
                      )}
                    />
                    <span className={cn("mt-2 block text-xs font-bold", i === stepIndex ? "text-white" : "text-rail-muted")}>
                      {i + 1}. {s.label}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </aside>

          {/* Work area */}
          <section className="paper-flat relative flex flex-1 flex-col border-1.5 md:my-4 md:-ml-6 md:mr-4">
            <div className="flex items-center justify-between px-6 pt-5 md:px-14 md:pt-8">
              <span className="text-sm font-bold text-muted-foreground md:invisible">
                {step !== "done" && `Step ${stepIndex + 1} of 3`}
              </span>
              {step !== "done" && (
                <button
                  type="button"
                  onClick={() => closeWizard({ dismissed: true })}
                  className="rounded-full px-3 py-1.5 text-sm font-bold text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  Skip setup
                </button>
              )}
            </div>

            <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-8 md:px-0">
              {step === "resume" && (
                <div key="resume" className="animate-rise space-y-6">
                  <header>
                    <h2 className="font-display text-3xl text-foreground">Add your resume</h2>
                    <p className="mt-2 text-base text-muted-foreground">
                      We read it to find your skills, so every job can be scored against them.
                    </p>
                  </header>

                  {parsing ? (
                    <AiWorking
                      variant="compact"
                      mascot="reading"
                      title="Reading your resume"
                      steps={["Opening your file", "Finding your skills", "Spotting roles you fit", "Filling in your profile"]}
                      stepMs={2400}
                    />
                  ) : resumeReady ? (
                    <div className="paper paper-cala animate-pop p-5">
                      <p className="flex items-center gap-2 font-bold text-foreground">
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-cala text-[hsl(96_70%_12%)]">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                        Found {skillsFound.length} skill{skillsFound.length === 1 ? "" : "s"}
                      </p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {skillsFound.slice(0, 14).map((s) => (
                          <li key={s} className="rounded-full bg-card px-2.5 py-0.5 text-[13px] font-semibold text-foreground">
                            {s}
                          </li>
                        ))}
                        {skillsFound.length > 14 && (
                          <li className="px-1 py-0.5 text-[13px] font-semibold text-muted-foreground">
                            +{skillsFound.length - 14} more
                          </li>
                        )}
                      </ul>
                      <button
                        type="button"
                        onClick={() => {
                          setSkillsFound([]);
                          setFile(null);
                          setPasted("");
                        }}
                        className="mt-3 text-sm font-bold text-cala-ink underline underline-offset-4"
                      >
                        Use a different resume
                      </button>
                    </div>
                  ) : pasteMode ? (
                    <div className="space-y-2">
                      <label htmlFor="setup-paste" className="text-sm font-bold text-foreground">
                        Paste your resume text
                      </label>
                      <Textarea
                        id="setup-paste"
                        rows={9}
                        value={pasted}
                        onChange={(e) => setPasted(e.target.value)}
                        placeholder="Copy everything from your resume and paste it here."
                        className="text-[15px]"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOver(true);
                      }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOver(false);
                        pickFile(e.dataTransfer.files?.[0]);
                      }}
                      className={cn(
                        "flex w-full flex-col items-center gap-3 rounded-pack border-2 border-dashed px-6 py-10 text-center transition-colors",
                        dragOver ? "border-mango bg-mango-soft" : "border-input bg-card hover:border-foreground/30"
                      )}
                    >
                      {file ? (
                        <>
                          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cala-soft text-cala-ink">
                            <FileIcon className="h-6 w-6" />
                          </span>
                          <span className="max-w-full truncate text-base font-bold text-foreground">{file.name}</span>
                          <span className="text-sm text-muted-foreground">Ready to read. Click to pick another file.</span>
                        </>
                      ) : (
                        <>
                          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-foreground">
                            <Upload className="h-6 w-6" />
                          </span>
                          <span className="text-base font-bold text-foreground">Drop your resume here, or click to choose</span>
                          <span className="text-sm text-muted-foreground">PDF or TXT, up to 5 MB</span>
                        </>
                      )}
                    </button>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    className="sr-only"
                    onChange={(e) => pickFile(e.target.files?.[0])}
                  />

                  {parseError && (
                    <p role="alert" className="rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink">
                      {parseError}
                    </p>
                  )}

                  {!parsing && !resumeReady && (
                    <button
                      type="button"
                      onClick={() => setPasteMode((v) => !v)}
                      className="text-sm font-bold text-foreground underline decoration-mango decoration-2 underline-offset-4"
                    >
                      {pasteMode ? "Upload a file instead" : "No file? Paste the text instead"}
                    </button>
                  )}
                </div>
              )}

              {step === "role" && (
                <div key="role" className="animate-rise space-y-7">
                  <header>
                    <h2 className="font-display text-3xl text-foreground">What job are you after?</h2>
                    <p className="mt-2 text-base text-muted-foreground">Add up to 3. Press Enter after each one.</p>
                  </header>
                  <div className="space-y-3">
                    <label htmlFor="setup-roles" className="sr-only">
                      Target roles
                    </label>
                    <ChipInput id="setup-roles" values={roles} onChange={setRoles} placeholder="e.g. Marketing Associate" max={3} />
                    {roles.length < 3 && (
                      <div className="flex flex-wrap gap-2">
                        {ROLE_IDEAS.filter((r) => !roles.includes(r))
                          .slice(0, 6)
                          .map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setRoles([...roles, r])}
                              className="rounded-full border-1.5 border-dashed border-input px-3 py-1 text-sm font-semibold text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                            >
                              + {r}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                  <fieldset className="space-y-3">
                    <legend className="text-sm font-bold text-foreground">How much work experience do you have?</legend>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {EXPERIENCE.map((x) => (
                        <label
                          key={x.years}
                          className={cn(
                            "cursor-pointer rounded-2xl border-1.5 bg-card p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                            years === x.years ? "border-foreground bg-secondary" : "border-input hover:border-foreground/30"
                          )}
                        >
                          <input
                            type="radio"
                            name="setup-years"
                            className="sr-only"
                            checked={years === x.years}
                            onChange={() => {
                              setYears(x.years);
                              setYearsTouched(true);
                            }}
                          />
                          <span className="block text-sm font-extrabold text-foreground">{x.label}</span>
                          <span className="block text-xs text-muted-foreground">{x.hint}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}

              {step === "place" && (
                <div key="place" className="animate-rise space-y-7">
                  <header>
                    <h2 className="font-display text-3xl text-foreground">Where do you want to work?</h2>
                    <p className="mt-2 text-base text-muted-foreground">Cities, regions, or countries. We use this to score location fit.</p>
                  </header>
                  <div>
                    <label htmlFor="setup-places" className="sr-only">
                      Preferred locations
                    </label>
                    <ChipInput id="setup-places" values={places} onChange={setPlaces} placeholder="e.g. Metro Manila, Cebu, Singapore" />
                  </div>
                  <fieldset className="space-y-3">
                    <legend className="text-sm font-bold text-foreground">What kind of workplace? Pick any.</legend>
                    <div className="flex flex-wrap gap-2.5">
                      {WORK_TYPES.map((w) => {
                        const on = workTypes.includes(w);
                        return (
                          <button
                            key={w}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setWorkTypes(on ? workTypes.filter((x) => x !== w) : [...workTypes, w])}
                            className={cn(
                              "inline-flex h-11 items-center gap-2 rounded-full border-1.5 px-5 text-sm font-bold transition-colors",
                              on ? "border-foreground bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:border-foreground/30"
                            )}
                          >
                            {on && <Check className="h-4 w-4" strokeWidth={3} />}
                            {w}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  {saveError && (
                    <p role="alert" className="rounded-xl bg-melon-soft px-4 py-3 text-sm font-semibold text-melon-ink">
                      {saveError}
                    </p>
                  )}
                </div>
              )}

              {step === "done" && pendingJob && (
                <div key="done-pending" className="animate-rise space-y-6">
                  <h2 className="font-display text-3xl text-foreground">Now, the job you pasted</h2>
                  <p className="text-base text-muted-foreground">
                    Your profile is ready, so its fit score will mean something. We'll open it for you.
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button variant="next" size="lg" onClick={() => finish()}>
                      Check my fit <ArrowRight className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" size="lg" onClick={() => finish(searchHref)}>
                      Search for more jobs
                    </Button>
                  </div>
                </div>
              )}

              {step === "done" && !pendingJob && (
                <div key="done" className="animate-rise space-y-6">
                  <h2 className="font-display text-3xl text-foreground">Next: find your first jobs</h2>
                  <p className="text-base text-muted-foreground">
                    {roles[0]
                      ? `We'll set up a search for ${roles[0]}${places[0] ? ` in ${places[0]}` : ""}. You can change it before it runs.`
                      : "Set up a search, or paste a job link with Add job to score it right away."}
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button variant="next" size="lg" onClick={() => finish(searchHref)}>
                      Find jobs{roles[0] ? ` for ${roles[0].length > 26 ? "this role" : roles[0]}` : ""}
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" size="lg" onClick={() => finish("/app")}>
                      Go to Home
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {step !== "done" && (
              <footer className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-foreground/10 bg-[hsl(var(--paper))] px-4 py-3 sm:px-6 sm:py-4 md:static md:rounded-b-[24px] md:bg-transparent md:px-14">
                <Button
                  variant="ghost"
                  onClick={() => setStep(STEPS[Math.max(0, stepIndex - 1)].id)}
                  className={cn("px-3 sm:px-5", stepIndex === 0 && "hidden sm:invisible sm:inline-flex")}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <div className="ml-auto flex items-center gap-1 sm:gap-2 [&>button]:h-11 sm:[&>button]:h-12">
                  {step === "resume" && !resumeReady && !parsing && (
                    <Button variant="ghost" className="px-3 sm:px-5" onClick={() => setStep("role")}>
                      I'll add it later
                    </Button>
                  )}
                  {step === "resume" &&
                    (resumeReady ? (
                      <Button variant="next" size="lg" onClick={() => setStep("role")}>
                        Continue <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="next"
                        size="lg"
                        disabled={parsing || (pasteMode ? !pasted.trim() : !file)}
                        onClick={readResume}
                      >
                        {parsing ? "Reading…" : "Read my resume"}
                      </Button>
                    ))}
                  {step === "role" && (
                    <Button variant="next" size="lg" disabled={roles.length === 0} onClick={() => setStep("place")}>
                      Continue <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                  {step === "place" && (
                    <Button variant="next" size="lg" disabled={saving || workTypes.length === 0} onClick={saveAndFinish}>
                      {saving ? "Saving…" : "Finish setup"}
                    </Button>
                  )}
                </div>
              </footer>
            )}
          </section>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
