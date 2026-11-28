import React from "react";
import { Cancel01Icon as X } from "hugeicons-react";
import { CandidateSkill } from "@/types";
import { EmptyState } from "@/components/brand/EmptyState";
import { Spinner } from "@/components/brand/Spinner";
import { cn } from "@/lib/utils";

interface SkillListProps {
  skills: CandidateSkill[];
  onRemove: (skill: CandidateSkill) => void;
  removingId?: string | null;
  /** The skill that was just added pops in; the rest stay still. */
  freshId?: string | null;
}

function yearsLabel(n: number) {
  if (!n) return "under a year";
  return `${n} yr${n === 1 ? "" : "s"}`;
}

/** Skills as removable chips, grouped by category only when there is more than one. */
export const SkillList: React.FC<SkillListProps> = ({ skills, onRemove, removingId, freshId }) => {
  if (skills.length === 0) {
    return (
      <EmptyState compact mascot="reading" title="No skills yet" className="border-0 py-4">
        Read your resume above and we'll add them for you, or add them one at a time below.
      </EmptyState>
    );
  }

  const groups: { name: string; items: CandidateSkill[] }[] = [];
  for (const s of skills) {
    const name = s.skill_category || "General";
    const g = groups.find((x) => x.name === name);
    if (g) g.items.push(s);
    else groups.push({ name, items: [s] });
  }
  const showGroups = groups.length > 1;

  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <div key={g.name} className="space-y-2.5">
          {showGroups && <h3 className="text-sm font-bold text-muted-foreground">{g.name}</h3>}
          <ul className="flex flex-wrap gap-2" aria-label={showGroups ? `${g.name} skills` : "Your skills"}>
            {g.items.map((s) => {
              const removing = removingId === s.id;
              return (
                <li
                  key={s.id}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border-1.5 border-border bg-background py-1 pl-3.5 pr-1 transition-opacity",
                    freshId === s.id && "animate-pop",
                    removing && "opacity-60"
                  )}
                >
                  <span className="text-sm font-bold text-foreground">{s.skill_name}</span>
                  <span className="text-[13px] font-semibold text-muted-foreground tabular">
                    {s.proficiency_level}, {yearsLabel(s.years_experience)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(s)}
                    disabled={removing}
                    className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-melon-soft hover:text-melon-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none"
                    aria-label={`Remove ${s.skill_name}`}
                  >
                    {removing ? <Spinner /> : <X className="h-3.5 w-3.5" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
};
