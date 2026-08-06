"use client";

import { EducationLevelPicker } from "~/components/education-level-picker";
import { Button } from "~/components/ui/button";
import { createClient } from "~/lib/supabase/client";
import type { EducationLevel, TermSystemId } from "~/lib/supabase/types";

export function StepEducation({
  userId,
  educationLevel,
  termSystem,
  onChange,
  onNext,
}: {
  userId: string;
  educationLevel: EducationLevel;
  termSystem: TermSystemId;
  onChange: (educationLevel: EducationLevel, termSystem: TermSystemId) => void;
  onNext: () => void;
}) {
  async function handleChange(
    nextLevel: EducationLevel,
    nextTermSystem: TermSystemId,
  ) {
    onChange(nextLevel, nextTermSystem);
    const supabase = createClient();
    await supabase
      .from("profiles")
      .update({ education_level: nextLevel, term_system: nextTermSystem })
      .eq("user_id", userId);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Tell us about you</h1>
        <p className="text-sm text-muted-foreground">
          This decides how we split your grades into terms.
        </p>
      </div>

      <EducationLevelPicker
        educationLevel={educationLevel}
        termSystem={termSystem}
        onChange={handleChange}
      />

      <Button size="lg" onClick={onNext} className="w-full">
        Continue
      </Button>
    </div>
  );
}
