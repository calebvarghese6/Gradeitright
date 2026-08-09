"use client";

import {
  Check,
  ChevronDown,
  MoreVertical,
  Plus,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { AssignmentDialog } from "~/components/dashboard/assignment-dialog";
import { GradeTrendChart } from "~/components/dashboard/grade-trend-chart";
import { TargetGradeControl } from "~/components/dashboard/target-grade-control";
import { TermOverrideDialog } from "~/components/dashboard/term-override-dialog";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader } from "~/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
  calculateClassGrade,
  cumulativeGradeSeries,
  type GradeResult,
  type GradeStatus,
  toLetterGrade,
} from "~/lib/grade-calculator";
import {
  MISSED_TARGET_MESSAGES,
  ON_TRACK_MESSAGES,
  pickMessage,
} from "~/lib/grade-messages";
import { createClient, ensureFreshSession } from "~/lib/supabase/client";
import type {
  AssignmentRow,
  ClassWithDetails,
  Term,
  TermSystemId,
} from "~/lib/supabase/types";
import { getEffectiveTerm, getTermStatus, TERM_SYSTEMS } from "~/lib/terms";
import { cn } from "~/lib/utils";

const STATUS_DOT: Record<GradeStatus, string> = {
  green: "bg-success",
  yellow: "bg-warning",
  red: "bg-destructive",
  none: "bg-muted-foreground/40",
};

const STATUS_CARD: Record<GradeStatus, string> = {
  green: "border-success/30 bg-success/5",
  yellow: "border-warning/30 bg-warning/5",
  // Missed-target is the one state that should feel unmistakably different —
  // a solid red wash, not just a tinted border like the other states.
  red: "border-destructive/50 bg-destructive/15",
  none: "border-border bg-muted/30",
};

function categoryName(
  categories: ClassWithDetails["categories"],
  id: string | null,
) {
  if (!id) return null;
  return categories.find((c) => c.id === id)?.name ?? null;
}

function AssignmentRowView({
  assignment,
  classId,
  categories,
  term,
  onSaved,
}: {
  assignment: AssignmentRow;
  classId: string;
  categories: ClassWithDetails["categories"];
  term: Term;
  onSaved: () => void;
}) {
  const catName = categoryName(categories, assignment.category_id);
  return (
    <AssignmentDialog
      classId={classId}
      categories={categories}
      assignment={assignment}
      term={term}
      onSaved={onSaved}
      trigger={
        <button
          type="button"
          className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-3 py-1.5 text-left text-sm transition-colors hover:bg-muted/40"
        >
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{assignment.name}</span>
            {catName && (
              <span className="truncate text-xs text-muted-foreground">
                {catName}
              </span>
            )}
          </span>
          <span className="text-sm tabular-nums text-muted-foreground">
            {assignment.is_remaining
              ? `— / ${assignment.points_possible}`
              : `${assignment.points_earned} / ${assignment.points_possible}`}
          </span>
        </button>
      }
    />
  );
}

function AssignmentRowStatic({
  assignment,
  categories,
}: {
  assignment: AssignmentRow;
  categories: ClassWithDetails["categories"];
}) {
  const catName = categoryName(categories, assignment.category_id);
  return (
    <div className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-3 py-1.5 text-sm text-muted-foreground">
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium text-foreground">
          {assignment.name}
        </span>
        {catName && <span className="truncate text-xs">{catName}</span>}
      </span>
      <span className="tabular-nums">
        {assignment.points_earned} / {assignment.points_possible}
      </span>
    </div>
  );
}

function AssignmentTable({
  assignments,
  emptyLabel,
  children,
}: {
  assignments: AssignmentRow[];
  emptyLabel: string;
  children: (assignment: AssignmentRow) => React.ReactNode;
}) {
  if (assignments.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border py-5 text-center text-sm text-muted-foreground">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-border bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground">
        <span>Assignment</span>
        <span>Score</span>
      </div>
      <div className="divide-y divide-border">
        {assignments.map((assignment) => children(assignment))}
      </div>
    </div>
  );
}

// Change vs. the previous graded assignment — the number alone doesn't say
// which direction things are moving.
function DeltaBadge({ delta }: { delta: number }) {
  if (delta === 0) return null;
  const positive = delta > 0;
  return (
    <span
      className={cn(
        "flex items-center gap-0.5 text-xs font-medium tabular-nums",
        positive ? "text-success" : "text-destructive",
      )}
    >
      {positive ? (
        <TrendingUp className="size-3" />
      ) : (
        <TrendingDown className="size-3" />
      )}
      {positive ? "+" : ""}
      {delta}%
    </span>
  );
}

// A plain-language callout for "what do I need on what's left" — always
// tagged with the term it applies to, since a student may be looking at
// a different term's tab than the one currently in progress.
function WhatYouNeedCard({
  classId,
  grade,
  term,
}: {
  classId: string;
  grade: GradeResult;
  term: Term;
}) {
  // Even a perfect score on everything left can't reach the target —
  // this is the one state that gets a somber, human message instead of
  // the usual math-y summary. Missed is missed whether the term is
  // still open (best case falls short) or already over (it already did).
  const isMissedTarget = grade.status === "red";
  // Already mathematically locked in for the target, with the term
  // still open — a 0% on everything left wouldn't change the outcome.
  const isSecured =
    grade.status === "green" &&
    grade.requiredScore != null &&
    grade.requiredScore <= 0;

  // Picked per class/term so several classes in the same state don't all
  // show the identical line, but stable across re-renders of the same card
  // (typing in an unrelated field shouldn't reroll it) — and, critically,
  // identical between server and client, since a Math.random() pick here
  // would mismatch during hydration.
  const message = useMemo(() => {
    const seed = `${classId}:${term}`;
    if (isMissedTarget) return pickMessage(MISSED_TARGET_MESSAGES, seed);
    if (isSecured) return pickMessage(ON_TRACK_MESSAGES, seed);
    return null;
  }, [classId, term, isMissedTarget, isSecured]);

  const headline =
    isMissedTarget && grade.highestAchievable != null
      ? `${Math.round(grade.highestAchievable)}%`
      : !isMissedTarget &&
          !isSecured &&
          (grade.status === "yellow" || grade.status === "green") &&
          grade.requiredScore != null
        ? `${Math.round(grade.requiredScore)}%`
        : null;

  const headlineLabel = isMissedTarget
    ? "Maximum possible score"
    : "Needed on what's left";

  return (
    <div className={cn("rounded-lg border p-3", STATUS_CARD[grade.status])}>
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium",
            isMissedTarget ? "text-destructive" : "text-muted-foreground",
          )}
        >
          <Target className="size-3.5" />
          What you need
        </span>
        <Badge variant="outline" className="text-[10px]">
          {term}
        </Badge>
      </div>

      {headline && (
        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span
            className={cn(
              "text-2xl font-bold tabular-nums",
              isMissedTarget && "text-destructive",
            )}
          >
            {headline}
          </span>
          <span className="text-xs text-muted-foreground">{headlineLabel}</span>
        </div>
      )}

      <p
        className={cn(
          "mt-1 text-sm",
          isMissedTarget
            ? "font-medium text-destructive"
            : isSecured
              ? "font-medium text-success"
              : "text-muted-foreground",
        )}
      >
        {message ?? grade.summary}
      </p>
    </div>
  );
}

function TermTabBar({
  cls,
  termSystem,
  selectedTerm,
  effectiveTerm,
  onSelect,
}: {
  cls: ClassWithDetails;
  termSystem: TermSystemId;
  selectedTerm: Term;
  effectiveTerm: Term;
  onSelect: (term: Term) => void;
}) {
  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-muted/70 p-1">
      {TERM_SYSTEMS[termSystem].terms.map((term) => {
        const status = getTermStatus(term, effectiveTerm, termSystem);
        const isSelected = term === selectedTerm;
        const completedGrade =
          status === "completed"
            ? calculateClassGrade(cls, term).currentGrade
            : null;
        const letter =
          status === "completed"
            ? completedGrade != null
              ? toLetterGrade(completedGrade)
              : "NG"
            : null;

        return (
          <button
            key={term}
            type="button"
            onClick={() => onSelect(term)}
            title={status === "upcoming" ? "Not Started Yet" : undefined}
            className={cn(
              "flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              // Selected tab lifts onto a card-colored chip within the muted
              // track; unselected tabs stay visible in their own state
              // color — green for completed terms, neutral for the rest.
              isSelected &&
                (status === "completed"
                  ? "bg-card text-success shadow-sm"
                  : "bg-card text-foreground shadow-sm"),
              !isSelected &&
                status === "completed" &&
                "text-success/75 hover:text-success",
              !isSelected &&
                status !== "completed" &&
                "text-muted-foreground hover:text-foreground",
            )}
          >
            {status === "completed" && <Check className="size-3" />}
            {term}
            {letter && (
              <span
                className={cn(
                  "rounded px-1 text-[10px] font-semibold",
                  isSelected ? "bg-success/15" : "bg-success/10",
                )}
              >
                {letter}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ClassCard({
  cls,
  termSystem,
  onChanged,
}: {
  cls: ClassWithDetails;
  termSystem: TermSystemId;
  onChanged: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const effectiveTerm = getEffectiveTerm(cls, termSystem, new Date());
  const [selectedTerm, setSelectedTerm] = useState<Term>(effectiveTerm);

  // Follow the class's current term when it changes underneath us — a
  // sync or an override from another tab moves the card to the new term
  // instead of leaving the view stuck on the one from first render.
  useEffect(() => {
    setSelectedTerm(effectiveTerm);
  }, [effectiveTerm]);

  const termStatus = getTermStatus(selectedTerm, effectiveTerm, termSystem);
  const grade = calculateClassGrade(cls, selectedTerm);
  const trendSeries = useMemo(
    () => cumulativeGradeSeries(cls, selectedTerm),
    [cls, selectedTerm],
  );
  const delta =
    trendSeries.length >= 2
      ? Math.round(
          (trendSeries[trendSeries.length - 1].grade -
            trendSeries[trendSeries.length - 2].grade) *
            10,
        ) / 10
      : null;
  const targetGrade =
    cls.target_grades.find((t) => t.term === selectedTerm) ?? null;

  const termAssignments = cls.assignments.filter(
    (a) => a.term === selectedTerm,
  );
  const completed = termAssignments
    .filter((a) => !a.is_remaining)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  const remaining = termAssignments
    .filter((a) => a.is_remaining)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  async function handleTargetChange(value: number) {
    const supabase = createClient();

    const sessionCheck = await ensureFreshSession(supabase);
    if (!sessionCheck.ok) {
      window.alert(sessionCheck.message);
      return;
    }

    if (targetGrade) {
      await supabase
        .from("target_grades")
        .update({ target_percentage: value })
        .eq("id", targetGrade.id);
    } else {
      await supabase.from("target_grades").insert({
        class_id: cls.id,
        term: selectedTerm,
        target_percentage: value,
      });
    }
    onChanged();
  }

  async function handleDeleteClass() {
    if (!window.confirm(`Delete ${cls.name}? This can't be undone.`)) return;
    const supabase = createClient();

    const sessionCheck = await ensureFreshSession(supabase);
    if (!sessionCheck.ok) {
      window.alert(sessionCheck.message);
      return;
    }

    await supabase.from("classes").delete().eq("id", cls.id);
    onChanged();
  }

  return (
    <Card className="overflow-hidden gap-0 py-0 transition-shadow hover:shadow-md">
      <CardHeader className="gap-3 pt-5 pb-4">
        <TermTabBar
          cls={cls}
          termSystem={termSystem}
          selectedTerm={selectedTerm}
          effectiveTerm={effectiveTerm}
          onSelect={setSelectedTerm}
        />

        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "size-2.5 shrink-0 rounded-full",
                STATUS_DOT[grade.status],
              )}
              aria-hidden
            />
            <div>
              <h3 className="font-semibold leading-tight">{cls.name}</h3>
              <Badge
                variant="outline"
                className="mt-1 font-normal text-[11px] text-muted-foreground"
              >
                {cls.grading_mode === "weighted" ? "Weighted" : "Points"}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm">
                  <MoreVertical className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <TermOverrideDialog
                  classId={cls.id}
                  currentOverride={cls.current_term_override}
                  termSystem={termSystem}
                  onSaved={onChanged}
                  trigger={
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                      Change current term
                    </DropdownMenuItem>
                  }
                />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={handleDeleteClass}
                >
                  Delete class
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setExpanded((v) => !v)}
            >
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  expanded && "rotate-180",
                )}
              />
            </Button>
          </div>
        </div>

        {termStatus === "upcoming" ? (
          <p className="rounded-md bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
            Grades for this term will appear here when it begins.
          </p>
        ) : termStatus === "completed" ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Final grade
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <p className="text-[1.75rem] leading-none font-semibold tracking-tight tabular-nums">
                    {grade.currentGrade != null
                      ? `${grade.currentGrade}%`
                      : "—"}
                  </p>
                  {delta != null && <DeltaBadge delta={delta} />}
                </div>
              </div>
              <Badge variant="outline" className="text-muted-foreground">
                Term complete
              </Badge>
            </div>
            <GradeTrendChart points={trendSeries} status={grade.status} />
          </>
        ) : (
          <>
            <div className="flex items-center gap-5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Current
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <p className="text-[1.75rem] leading-none font-semibold tracking-tight tabular-nums">
                    {grade.currentGrade != null
                      ? `${grade.currentGrade}%`
                      : "—"}
                  </p>
                  {delta != null && <DeltaBadge delta={delta} />}
                </div>
              </div>
              <div className="h-9 w-px bg-border" aria-hidden />
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Target
                </p>
                <p className="mt-0.5 text-[1.75rem] leading-none font-semibold tracking-tight text-muted-foreground tabular-nums">
                  {grade.targetLabel ?? "—"}
                </p>
              </div>
            </div>

            <GradeTrendChart points={trendSeries} status={grade.status} />

            <WhatYouNeedCard
              classId={cls.id}
              grade={grade}
              term={selectedTerm}
            />
          </>
        )}
      </CardHeader>

      {expanded && termStatus === "upcoming" && (
        <CardContent className="border-t border-border py-4">
          <p className="text-sm text-muted-foreground">
            Nothing to show yet — this term hasn&apos;t started.
          </p>
        </CardContent>
      )}

      {expanded && termStatus === "completed" && (
        <CardContent className="flex flex-col gap-4 border-t border-border py-4">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Assignments</span>
            <AssignmentTable
              assignments={completed}
              emptyLabel="No assignments recorded for this term."
            >
              {(assignment) => (
                <AssignmentRowStatic
                  key={assignment.id}
                  assignment={assignment}
                  categories={cls.categories}
                />
              )}
            </AssignmentTable>
          </div>
        </CardContent>
      )}

      {expanded && termStatus === "current" && (
        <CardContent className="flex flex-col gap-5 border-t border-border py-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Target grade</span>
            <TargetGradeControl
              value={targetGrade?.target_percentage ?? null}
              onChange={handleTargetChange}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Assignments</span>
              <AssignmentDialog
                classId={cls.id}
                categories={cls.categories}
                defaultIsRemaining={false}
                term={selectedTerm}
                onSaved={onChanged}
                trigger={
                  <Button variant="outline" size="sm">
                    <Plus className="size-4" />
                    Add
                  </Button>
                }
              />
            </div>
            <AssignmentTable
              assignments={completed}
              emptyLabel="No completed assignments yet."
            >
              {(assignment) => (
                <AssignmentRowView
                  key={assignment.id}
                  assignment={assignment}
                  classId={cls.id}
                  categories={cls.categories}
                  term={selectedTerm}
                  onSaved={onChanged}
                />
              )}
            </AssignmentTable>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Remaining</span>
              <AssignmentDialog
                classId={cls.id}
                categories={cls.categories}
                defaultIsRemaining={true}
                term={selectedTerm}
                onSaved={onChanged}
                trigger={
                  <Button variant="outline" size="sm">
                    <Plus className="size-4" />
                    Add
                  </Button>
                }
              />
            </div>
            <AssignmentTable
              assignments={remaining}
              emptyLabel="Nothing left logged yet."
            >
              {(assignment) => (
                <AssignmentRowView
                  key={assignment.id}
                  assignment={assignment}
                  classId={cls.id}
                  categories={cls.categories}
                  term={selectedTerm}
                  onSaved={onChanged}
                />
              )}
            </AssignmentTable>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
