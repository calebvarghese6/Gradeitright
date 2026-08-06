"use client";

import { GraduationCap, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ClassCard } from "~/components/dashboard/class-card";
import { CreateClassDialog } from "~/components/dashboard/create-class-dialog";
import { PageHeader } from "~/components/dashboard/page-header";
import { Button } from "~/components/ui/button";
import { calculateClassGrade } from "~/lib/grade-calculator";
import { createClient } from "~/lib/supabase/client";
import { fetchClassesWithDetails } from "~/lib/supabase/queries";
import type { ClassWithDetails, TermSystemId } from "~/lib/supabase/types";
import { getEffectiveTerm } from "~/lib/terms";
import { cn } from "~/lib/utils";

function StatTile({
  label,
  value,
  dotClassName,
}: {
  label: string;
  value: string;
  dotClassName?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3.5">
      <div className="flex items-center gap-1.5">
        {dotClassName && (
          <span
            className={cn("size-1.5 shrink-0 rounded-full", dotClassName)}
            aria-hidden
          />
        )}
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
    </div>
  );
}

function useOverviewStats(
  classes: ClassWithDetails[],
  termSystem: TermSystemId,
) {
  return useMemo(() => {
    if (classes.length === 0) return null;
    const now = new Date();
    const grades = classes.map((cls) =>
      calculateClassGrade(cls, getEffectiveTerm(cls, termSystem, now)),
    );
    const withGrade = grades.filter((g) => g.currentGrade != null);
    const avg =
      withGrade.length > 0
        ? withGrade.reduce((sum, g) => sum + (g.currentGrade ?? 0), 0) /
          withGrade.length
        : null;
    return {
      classCount: classes.length,
      avg,
      onTrack: grades.filter((g) => g.status === "green").length,
      needsAttention: grades.filter(
        (g) => g.status === "yellow" || g.status === "red",
      ).length,
    };
  }, [classes, termSystem]);
}

export function DashboardContent({
  initialClasses,
  termSystem,
}: {
  initialClasses: ClassWithDetails[];
  termSystem: TermSystemId;
}) {
  const [classes, setClasses] = useState(initialClasses);
  const stats = useOverviewStats(classes, termSystem);

  const refetch = useCallback(async () => {
    const supabase = createClient();
    const data = await fetchClassesWithDetails(supabase);
    setClasses(data);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("dashboard-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "classes" },
        refetch,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "categories" },
        refetch,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "assignments" },
        refetch,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "target_grades" },
        refetch,
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-8 md:px-10 md:py-10">
      <PageHeader
        title="Your classes"
        description="Know exactly what you need on what's left."
        actions={
          classes.length > 0 && (
            <CreateClassDialog
              onCreated={refetch}
              termSystem={termSystem}
              trigger={
                <Button>
                  <Plus className="size-4" />
                  New class
                </Button>
              }
            />
          )
        }
      />

      {classes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-20 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted">
            <GraduationCap className="size-5 text-muted-foreground" />
          </div>
          <p className="text-lg font-medium">No classes yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Add your first class to see your current grade, your target, and
            exactly what you need on what&apos;s left.
          </p>
          <CreateClassDialog
            onCreated={refetch}
            termSystem={termSystem}
            trigger={
              <Button className="mt-2">
                <Plus className="size-4" />
                Add your first class
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {stats && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatTile
                label="Classes tracked"
                value={String(stats.classCount)}
              />
              <StatTile
                label="Average grade"
                value={stats.avg != null ? `${Math.round(stats.avg)}%` : "—"}
              />
              <StatTile
                label="On track"
                value={String(stats.onTrack)}
                dotClassName="bg-success"
              />
              <StatTile
                label="Needs attention"
                value={String(stats.needsAttention)}
                dotClassName={
                  stats.needsAttention > 0
                    ? "bg-warning"
                    : "bg-muted-foreground/40"
                }
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {classes.map((cls) => (
              <ClassCard
                key={cls.id}
                cls={cls}
                termSystem={termSystem}
                onChanged={refetch}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
