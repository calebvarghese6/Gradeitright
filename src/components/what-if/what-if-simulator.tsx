"use client";

import { GraduationCap } from "lucide-react";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { ClassSimulator } from "~/components/what-if/class-simulator";
import type { ClassWithDetails, TermSystemId } from "~/lib/supabase/types";
import { getEffectiveTerm } from "~/lib/terms";

function pickDefaultClassId(
  classes: ClassWithDetails[],
  termSystem: TermSystemId,
  now: Date,
): string | null {
  const withRemaining = classes.find((cls) => {
    const term = getEffectiveTerm(cls, termSystem, now);
    return cls.assignments.some((a) => a.term === term && a.is_remaining);
  });
  return (withRemaining ?? classes[0])?.id ?? null;
}

export function WhatIfSimulator({
  classes,
  termSystem,
}: {
  classes: ClassWithDetails[];
  termSystem: TermSystemId;
}) {
  const [now] = useState(() => new Date());
  const [selectedId, setSelectedId] = useState(() =>
    pickDefaultClassId(classes, termSystem, now),
  );

  if (classes.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-20 text-center">
        <div className="flex size-11 items-center justify-center rounded-full bg-muted">
          <GraduationCap className="size-5 text-muted-foreground" />
        </div>
        <p className="text-lg font-medium">No classes yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Add a class from the dashboard first, then come back here to try out
          different scores on what you have left.
        </p>
      </div>
    );
  }

  const selected = classes.find((c) => c.id === selectedId) ?? classes[0];
  const term = getEffectiveTerm(selected, termSystem, now);

  return (
    <div className="flex flex-col gap-6">
      <Select value={selected.id} onValueChange={setSelectedId}>
        <SelectTrigger className="w-full sm:w-64">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {classes.map((cls) => (
            <SelectItem key={cls.id} value={cls.id}>
              {cls.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <ClassSimulator key={selected.id} cls={selected} term={term} />
    </div>
  );
}
