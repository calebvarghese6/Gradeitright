"use client";

import { Label } from "~/components/ui/label";
import type { EducationLevel, TermSystemId } from "~/lib/supabase/types";
import { COLLEGE_TERM_SYSTEMS, TERM_SYSTEMS } from "~/lib/terms";
import { cn } from "~/lib/utils";

const DEFAULT_COLLEGE_TERM_SYSTEM: TermSystemId = "semesters";

export function EducationLevelPicker({
  educationLevel,
  termSystem,
  onChange,
}: {
  educationLevel: EducationLevel;
  termSystem: TermSystemId;
  onChange: (educationLevel: EducationLevel, termSystem: TermSystemId) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>I&apos;m a</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChange("high_school", "quarters")}
            className={cn(
              "rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
              educationLevel === "high_school"
                ? "border-primary bg-primary/5 font-medium"
                : "border-border text-muted-foreground hover:border-foreground/20 hover:bg-accent",
            )}
          >
            High school student
          </button>
          <button
            type="button"
            onClick={() =>
              onChange(
                "college",
                educationLevel === "college"
                  ? termSystem
                  : DEFAULT_COLLEGE_TERM_SYSTEM,
              )
            }
            className={cn(
              "rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
              educationLevel === "college"
                ? "border-primary bg-primary/5 font-medium"
                : "border-border text-muted-foreground hover:border-foreground/20 hover:bg-accent",
            )}
          >
            College student
          </button>
        </div>
      </div>

      {educationLevel === "college" && (
        <div className="flex flex-col gap-2">
          <Label>How is your school year split up?</Label>
          <p className="text-xs text-muted-foreground">
            Not every college runs the same calendar — pick whatever matches
            yours.
          </p>
          <div className="flex flex-col gap-2">
            {COLLEGE_TERM_SYSTEMS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onChange("college", id)}
                className={cn(
                  "rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                  termSystem === id
                    ? "border-primary bg-primary/5 font-medium"
                    : "border-border text-muted-foreground hover:border-foreground/20 hover:bg-accent",
                )}
              >
                {TERM_SYSTEMS[id].label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
