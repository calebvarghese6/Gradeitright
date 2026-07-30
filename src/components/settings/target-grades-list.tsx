"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TargetGradeControl } from "~/components/dashboard/target-grade-control";
import { getEffectiveQuarter } from "~/lib/quarter";
import { createClient, ensureFreshSession } from "~/lib/supabase/client";
import type { ClassWithDetails } from "~/lib/supabase/types";

function TargetGradeRow({ cls }: { cls: ClassWithDetails }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const effectiveQuarter = getEffectiveQuarter(cls, new Date());
  const targetGrade =
    cls.target_grades.find((t) => t.quarter === effectiveQuarter) ?? null;

  async function handleChange(value: number) {
    setError(null);
    const supabase = createClient();

    const sessionCheck = await ensureFreshSession(supabase);
    if (!sessionCheck.ok) {
      setError(sessionCheck.message);
      return;
    }

    const { error: saveError } = targetGrade
      ? await supabase
          .from("target_grades")
          .update({ target_percentage: value })
          .eq("id", targetGrade.id)
      : await supabase.from("target_grades").insert({
          class_id: cls.id,
          quarter: effectiveQuarter,
          target_percentage: value,
        });

    if (saveError) {
      setError("Couldn't save — try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{cls.name}</span>
        <span className="text-xs text-muted-foreground">
          {effectiveQuarter}
          {error && <span className="text-destructive"> — {error}</span>}
        </span>
      </div>
      <TargetGradeControl
        value={targetGrade?.target_percentage ?? null}
        onChange={handleChange}
      />
    </div>
  );
}

export function TargetGradesList({ classes }: { classes: ClassWithDetails[] }) {
  if (classes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Add a class from your dashboard to set a target grade.
      </p>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-border/60">
      {classes.map((cls) => (
        <TargetGradeRow key={cls.id} cls={cls} />
      ))}
    </div>
  );
}
