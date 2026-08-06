"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TargetGradeControl } from "~/components/dashboard/target-grade-control";
import { createClient, ensureFreshSession } from "~/lib/supabase/client";
import type { ClassWithDetails, TermSystemId } from "~/lib/supabase/types";
import { getEffectiveTerm } from "~/lib/terms";

function TargetGradeRow({
  cls,
  termSystem,
}: {
  cls: ClassWithDetails;
  termSystem: TermSystemId;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const effectiveTerm = getEffectiveTerm(cls, termSystem, new Date());
  const targetGrade =
    cls.target_grades.find((t) => t.term === effectiveTerm) ?? null;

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
          term: effectiveTerm,
          target_percentage: value,
        });

    if (saveError) {
      setError("Couldn't save — try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-4 px-3 py-2 transition-colors hover:bg-muted/40">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{cls.name}</span>
        <span className="text-xs text-muted-foreground">
          {effectiveTerm}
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

export function TargetGradesList({
  classes,
  termSystem,
}: {
  classes: ClassWithDetails[];
  termSystem: TermSystemId;
}) {
  if (classes.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
        Add a class from your dashboard to set a target grade.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-border bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground">
        <span>Class</span>
        <span>Target</span>
      </div>
      <div className="divide-y divide-border">
        {classes.map((cls) => (
          <TargetGradeRow key={cls.id} cls={cls} termSystem={termSystem} />
        ))}
      </div>
    </div>
  );
}
