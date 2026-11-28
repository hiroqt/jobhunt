"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Add01Icon as Plus, FloppyDiskIcon as Save, RepeatIcon as Again } from "hugeicons-react";
import {
  getCandidateProfile,
  updateCandidateProfile,
  addCandidateSkill,
  removeCandidateSkill,
  getSkillTaxonomy,
} from "@/lib/api";
import { CandidateProfile, CandidateSkill, SkillTaxonomyItem } from "@/types";
import { PageIntro } from "@/components/brand/PageIntro";
import { PageLoading } from "@/components/brand/PageLoading";
import { Spinner } from "@/components/brand/Spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PrivacyNoticeModal } from "@/components/layout/PrivacyNoticeModal";
import { ResumeReader } from "@/components/profile/ResumeReader";
import { SkillList } from "@/components/profile/SkillList";
import {
  ProfileSection,
  Field,
  SelectField,
  InlineNote,
  WorkplaceToggle,
  CURRENCIES,
  SKILL_CATEGORIES,
  PROFICIENCY_LEVELS,
} from "@/components/profile/ProfileParts";
import { notifyWorkspaceChanged, openSetupWizard } from "@/lib/events";
import { cn, getCurrencySymbol, formatSalaryRange } from "@/lib/utils";

const splitList = (s: string) =>
  s
    .split(",")
    .map((r) => r.trim())
    .filter((r) => r.length > 0);

const NUMBER_INPUT = "tabular [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

export default function ProfilePage() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [taxonomy, setTaxonomy] = useState<SkillTaxonomyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Profile fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [headline, setHeadline] = useState("");
  const [summary, setSummary] = useState("");
  const [yearsExp, setYearsExp] = useState<number>(0);
  const [education, setEducation] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [targetRoles, setTargetRoles] = useState("");
  const [locations, setLocations] = useState("");
  const [workplaceTypes, setWorkplaceTypes] = useState<string[]>([]);
  const [minSalary, setMinSalary] = useState<number>(0);
  const [targetSalary, setTargetSalary] = useState<number>(0);
  const [currency, setCurrency] = useState("PHP");

  // Add-skill form
  const [skillInputName, setSkillInputName] = useState("");
  const [skillCategory, setSkillCategory] = useState("");
  const [proficiency, setProficiency] = useState("Intermediate");
  const [skillYears, setSkillYears] = useState<number>(1);
  const [addingSkill, setAddingSkill] = useState(false);
  const [skillError, setSkillError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [freshSkillId, setFreshSkillId] = useState<string | null>(null);

  /** The last saved profile, to tell whether the form has unsaved changes. */
  const [saved, setSaved] = useState<CandidateProfile | null>(null);

  const hydrate = (p: CandidateProfile) => {
    setProfile(p);
    setSaved(p);
    setFullName(p.full_name || "");
    setEmail(p.email || "");
    setHeadline(p.headline || "");
    setSummary(p.summary || "");
    setYearsExp(p.years_of_experience || 0);
    setEducation(p.education_level || "");
    setPortfolioUrl(p.portfolio_url || "");
    setGithubUrl(p.github_url || "");
    setLinkedinUrl(p.linkedin_url || "");
    setTargetRoles(p.target_roles?.join(", ") || "");
    setLocations(p.preferred_locations?.join(", ") || "");
    setWorkplaceTypes(p.workplace_types || []);
    setMinSalary(p.min_salary || 0);
    setTargetSalary(p.target_salary || 0);
    setCurrency(p.currency || "PHP");
  };

  const loadData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [profData, taxData] = await Promise.all([getCandidateProfile(), getSkillTaxonomy().catch(() => [])]);
      hydrate(profData);
      setTaxonomy(taxData);
    } catch (err) {
      console.error("Error loading candidate profile:", err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formValues = useMemo(
    () => ({
      full_name: fullName.trim(),
      email: email.trim(),
      headline: headline.trim(),
      summary: summary.trim(),
      years_of_experience: Math.max(0, Math.round(Number(yearsExp) || 0)),
      education_level: education.trim(),
      portfolio_url: portfolioUrl.trim(),
      github_url: githubUrl.trim(),
      linkedin_url: linkedinUrl.trim(),
      target_roles: splitList(targetRoles),
      preferred_locations: splitList(locations),
      workplace_types: workplaceTypes,
      min_salary: Math.max(0, Math.round(Number(minSalary) || 0)),
      target_salary: Math.max(0, Math.round(Number(targetSalary) || 0)),
      currency,
    }),
    [fullName, email, headline, summary, yearsExp, education, portfolioUrl, githubUrl, linkedinUrl, targetRoles, locations, workplaceTypes, minSalary, targetSalary, currency]
  );

  const isDirty = useMemo(() => {
    if (!saved) return false;
    const was = {
      full_name: (saved.full_name || "").trim(),
      email: (saved.email || "").trim(),
      headline: (saved.headline || "").trim(),
      summary: (saved.summary || "").trim(),
      years_of_experience: saved.years_of_experience || 0,
      education_level: (saved.education_level || "").trim(),
      portfolio_url: (saved.portfolio_url || "").trim(),
      github_url: (saved.github_url || "").trim(),
      linkedin_url: (saved.linkedin_url || "").trim(),
      target_roles: saved.target_roles || [],
      preferred_locations: saved.preferred_locations || [],
      workplace_types: saved.workplace_types || [],
      min_salary: saved.min_salary || 0,
      target_salary: saved.target_salary || 0,
      currency: saved.currency || "PHP",
    };
    return JSON.stringify(was) !== JSON.stringify(formValues);
  }, [saved, formValues]);

  useEffect(() => {
    if (isDirty) setSavedSuccess(false);
  }, [isDirty]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    setSaveError(null);
    try {
      const updated = await updateCandidateProfile(formValues);
      hydrate(updated);
      setSavedSuccess(true);
      window.dispatchEvent(new CustomEvent("profile-updated"));
      notifyWorkspaceChanged();
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err) {
      console.error("Error saving profile:", err);
      const detail = err instanceof Error && err.message ? ` (${err.message})` : "";
      setSaveError(`We couldn't save your profile${detail}. Check your connection and try again.`);
    } finally {
      setSaving(false);
    }
  };

  const handleResumeRead = (p: CandidateProfile) => {
    hydrate(p);
    getSkillTaxonomy().then(setTaxonomy).catch(() => {});
    window.dispatchEvent(new CustomEvent("profile-updated"));
    notifyWorkspaceChanged();
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = skillInputName.trim();
    setSkillError(null);
    if (!name) {
      setSkillError("Type a skill name first.");
      return;
    }
    if (profile?.skills.some((s) => s.skill_name.toLowerCase() === name.toLowerCase())) {
      setSkillError(`${name} is already in your skills.`);
      return;
    }
    setAddingSkill(true);
    try {
      const newSkill: CandidateSkill = await addCandidateSkill({
        skill_name: name,
        skill_category: skillCategory || undefined,
        proficiency: proficiency,
        years: Math.max(0, Math.round(Number(skillYears) || 0)),
      });
      setProfile((prev) => (prev ? { ...prev, skills: [...prev.skills, newSkill] } : prev));
      setFreshSkillId(newSkill.id);
      setSkillInputName("");
      notifyWorkspaceChanged();
    } catch (err) {
      const detail = err instanceof Error && err.message ? err.message : "";
      setSkillError(
        /already/i.test(detail) ? `${name} is already in your skills.` : `We couldn't add that skill${detail ? ` (${detail})` : ""}. Try again.`
      );
    } finally {
      setAddingSkill(false);
    }
  };

  const handleRemoveSkill = async (skill: CandidateSkill) => {
    setSkillError(null);
    setRemovingId(skill.id);
    try {
      await removeCandidateSkill(skill.id);
      setProfile((prev) => (prev ? { ...prev, skills: prev.skills.filter((s) => s.id !== skill.id) } : prev));
      notifyWorkspaceChanged();
    } catch (err) {
      console.error("Error removing skill:", err);
      setSkillError(`We couldn't remove ${skill.skill_name}. Try again.`);
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) return <PageLoading label="Loading your profile…" />;

  if (loadError || !profile) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-10">
        <InlineNote tone="error">We couldn&apos;t load your profile. Check your connection and try again.</InlineNote>
        <Button variant="outline" onClick={loadData}>
          Try again
        </Button>
      </div>
    );
  }

  const symbol = getCurrencySymbol(currency);
  const currencyOptions = CURRENCIES.some((c) => c.code === currency)
    ? CURRENCIES
    : [...CURRENCIES, { code: currency, label: currency }];
  const range = formatSalaryRange(formValues.min_salary, formValues.target_salary, currency);
  const minAboveTarget = formValues.min_salary > 0 && formValues.target_salary > 0 && formValues.min_salary > formValues.target_salary;

  return (
    <div className="space-y-12 pb-12">
      <PageIntro
        actions={
          <Button variant="outline" onClick={openSetupWizard}>
            <Again className="h-4 w-4" /> Run setup again
          </Button>
        }
      >
        This is what every job gets scored against. Keep it current for better matches.
      </PageIntro>

      <ProfileSection
        id="resume"
        title="Your resume"
        description="Upload or paste it and we'll fill in your details and skills for you. You can edit everything after."
      >
        <ResumeReader onRead={handleResumeRead} onOpenPrivacy={() => setPrivacyOpen(true)} />
      </ProfileSection>

      <form onSubmit={handleSaveProfile} className="space-y-12" aria-label="Your profile">
        <ProfileSection id="about" title="About you" description="Your name signs your cover letters, and your years of experience count toward every fit score.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="profile-fullname" label="Full name">
              <Input
                id="profile-fullname"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Maria Santos"
              />
            </Field>
            <Field id="profile-email" label="Email">
              <Input
                id="profile-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </Field>
            <Field
              id="profile-headline"
              label="Headline"
              hint="One line about you."
              className="sm:col-span-2"
            >
              <Input
                id="profile-headline"
                aria-describedby="profile-headline-hint"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Marketing graduate | Social media and content"
              />
            </Field>
            <Field
              id="profile-experience"
              label="Years of work experience"
              hint="Internships count. Put 0 if you're just starting."
            >
              <Input
                id="profile-experience"
                type="number"
                min="0"
                inputMode="numeric"
                aria-describedby="profile-experience-hint"
                value={yearsExp}
                onChange={(e) => setYearsExp(Number(e.target.value))}
                className={NUMBER_INPUT}
              />
            </Field>
            <Field id="profile-education" label="Education">
              <Input
                id="profile-education"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="e.g. BS Business Administration"
              />
            </Field>
            <Field
              id="profile-summary"
              label="Short summary"
              hint="A few lines about your background. We use it when tailoring your resume and building interview prep."
              className="sm:col-span-2"
            >
              <Textarea
                id="profile-summary"
                rows={4}
                aria-describedby="profile-summary-hint"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="What you studied, where you've worked or interned, and what you're good at."
                className="text-[15px]"
              />
            </Field>
          </div>

          <div className="mt-6 grid gap-5 border-t-1.5 border-border pt-6 md:grid-cols-3">
            <Field id="profile-portfolio" label="Portfolio or website">
              <Input
                id="profile-portfolio"
                type="url"
                inputMode="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://"
              />
            </Field>
            <Field id="profile-linkedin" label="LinkedIn">
              <Input
                id="profile-linkedin"
                type="url"
                inputMode="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/…"
              />
            </Field>
            <Field id="profile-github" label="GitHub">
              <Input
                id="profile-github"
                type="url"
                inputMode="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/…"
              />
            </Field>
          </div>
        </ProfileSection>

        <ProfileSection
          id="looking-for"
          title="What you're looking for"
          description="Fit scores compare every job with these: the job title, the workplace type and the pay."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="profile-target-roles"
              label="Job titles you want"
              hint="Separate with commas."
              className="sm:col-span-2"
            >
              <Input
                id="profile-target-roles"
                aria-describedby="profile-target-roles-hint"
                value={targetRoles}
                onChange={(e) => setTargetRoles(e.target.value)}
                placeholder="e.g. Marketing Associate, Social Media Coordinator"
              />
            </Field>
            <Field
              id="profile-locations"
              label="Where you want to work"
              hint="Cities, regions or countries. Separate with commas."
              className="sm:col-span-2"
            >
              <Input
                id="profile-locations"
                aria-describedby="profile-locations-hint"
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                placeholder="e.g. Metro Manila, Cebu, Singapore"
              />
            </Field>

            <fieldset className="space-y-2.5 sm:col-span-2">
              <legend className="text-sm font-bold text-foreground">Workplace</legend>
              <WorkplaceToggle value={workplaceTypes} onChange={setWorkplaceTypes} describedBy="profile-workplace-hint" />
              <p id="profile-workplace-hint" className="text-[13px] leading-snug text-muted-foreground">
                Pick any. Jobs that match one of these get full points for workplace.
              </p>
            </fieldset>
          </div>

          <div className="mt-6 grid gap-5 border-t-1.5 border-border pt-6 sm:grid-cols-3">
            <Field id="profile-currency" label="Currency">
              <SelectField id="profile-currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {currencyOptions.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </SelectField>
            </Field>
            {(
              [
                ["profile-min-salary", "Minimum pay", minSalary, setMinSalary],
                ["profile-target-salary", "Target pay", targetSalary, setTargetSalary],
              ] as const
            ).map(([id, label, value, set]) => (
              <Field key={id} id={id} label={label}>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                    {symbol}
                  </span>
                  <Input
                    id={id}
                    type="number"
                    min="0"
                    step="1000"
                    inputMode="numeric"
                    aria-describedby="profile-salary-hint"
                    value={value || ""}
                    onChange={(e) => set(Number(e.target.value))}
                    placeholder="0"
                    className={cn(NUMBER_INPUT, symbol.length > 1 ? "pl-11" : "pl-8")}
                  />
                </div>
              </Field>
            ))}
            <div className="space-y-1 sm:col-span-3" id="profile-salary-hint">
              {range && (
                <p className="text-sm text-foreground">
                  You&apos;re asking for <span className="font-extrabold tabular">{range}</span>.
                </p>
              )}
              <p className="text-[13px] leading-snug text-muted-foreground">
                When a job lists its pay, jobs below your minimum score lower on salary.
              </p>
              {minAboveTarget && (
                <p className="text-[13px] font-semibold text-melon-ink">Your minimum is higher than your target. Is that right?</p>
              )}
            </div>
          </div>
        </ProfileSection>

        <div
          className={cn(
            "flex flex-wrap items-center justify-end gap-x-4 gap-y-3 lg:ml-[calc(15rem+2.5rem)]",
            isDirty &&
              "paper-slip paper-mango sticky bottom-3 z-20 animate-rise px-4 py-3 sm:px-5"
          )}
        >
          <p className="mr-auto text-sm font-semibold text-muted-foreground" role="status" aria-live="polite">
            {isDirty ? "You have unsaved changes." : savedSuccess ? "Profile saved." : ""}
          </p>
          <Button type="submit" variant={isDirty ? "next" : "default"} disabled={saving} className="w-full sm:w-auto">
            {saving ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Save profile
              </>
            )}
          </Button>
          {saveError && <InlineNote tone="error" className="w-full">{saveError}</InlineNote>}
        </div>
      </form>

      <ProfileSection
        id="skills"
        title="Your skills"
        description="Skills make up the biggest part of every fit score. Add the ones you'd be happy to talk about in an interview."
      >
        <SkillList skills={profile.skills} onRemove={handleRemoveSkill} removingId={removingId} freshId={freshSkillId} />

        <form onSubmit={handleAddSkill} className="mt-6 space-y-4 border-t-1.5 border-border pt-6" aria-labelledby="add-skill-title">
          <h3 id="add-skill-title" className="text-base font-extrabold text-foreground">
            Add a skill
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Field id="add-skill-name" label="Skill">
              <Input
                id="add-skill-name"
                list="taxonomy-suggestions"
                placeholder="e.g. Canva, Excel, Customer service"
                value={skillInputName}
                onChange={(e) => setSkillInputName(e.target.value)}
              />
              <datalist id="taxonomy-suggestions">
                {taxonomy.map((item) => (
                  <option key={item.id} value={item.name} />
                ))}
              </datalist>
            </Field>
            <Field id="add-skill-category" label="Category">
              <SelectField id="add-skill-category" value={skillCategory} onChange={(e) => setSkillCategory(e.target.value)}>
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c.value || "auto"} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </SelectField>
            </Field>
          </div>
          <div className="grid grid-cols-2 items-end gap-4 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
            <Field id="add-skill-proficiency" label="How good are you?">
              <SelectField id="add-skill-proficiency" value={proficiency} onChange={(e) => setProficiency(e.target.value)}>
                {PROFICIENCY_LEVELS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </SelectField>
            </Field>
            <Field id="add-skill-years" label="Years">
              <Input
                id="add-skill-years"
                type="number"
                min="0"
                inputMode="numeric"
                value={skillYears}
                onChange={(e) => setSkillYears(Number(e.target.value))}
                className={NUMBER_INPUT}
              />
            </Field>
            <Button type="submit" variant="outline" disabled={addingSkill} className="col-span-2 h-11 sm:col-span-1">
              {addingSkill ? <Spinner /> : <Plus className="h-4 w-4" />} Add skill
            </Button>
          </div>
          {skillError && <InlineNote tone="error">{skillError}</InlineNote>}
        </form>
      </ProfileSection>

      <PrivacyNoticeModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}
