"use client";

import { useState } from "react";
import { EducationLevelPicker } from "~/components/education-level-picker";
import { createClient } from "~/lib/supabase/client";
import type { EducationLevel, TermSystemId } from "~/lib/supabase/types";

export function AcademicInfoCard({
  userId,
  initialEducationLevel,
  initialTermSystem,
}: {
  userId: string;
  initialEducationLevel: EducationLevel;
  initialTermSystem: TermSystemId;
}) {
  const [educationLevel, setEducationLevel] = useState(initialEducationLevel);
  const [termSystem, setTermSystem] = useState(initialTermSystem);
  const [saved, setSaved] = useState(false);

  async function handleChange(
    nextLevel: EducationLevel,
    nextTermSystem: TermSystemId,
  ) {
    setEducationLevel(nextLevel);
    setTermSystem(nextTermSystem);
    setSaved(false);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ education_level: nextLevel, term_system: nextTermSystem })
      .eq("user_id", userId);
    if (!error) setSaved(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <EducationLevelPicker
        educationLevel={educationLevel}
        termSystem={termSystem}
        onChange={handleChange}
      />
      <p className="text-xs text-muted-foreground">
        Changing this won&apos;t move or relabel assignments and target grades
        you&apos;ve already recorded under your old terms.
      </p>
      {saved && <p className="text-xs text-success">Saved.</p>}
    </div>
  );
}
