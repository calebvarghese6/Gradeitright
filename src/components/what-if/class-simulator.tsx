"use client";

import { RotateCcw, Target, TrendingUp, Zap } from "lucide-react";
import { useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Slider } from "~/components/ui/slider";
import {
  calculateClassGrade,
  projectWithScores,
  toLetterGrade,
} from "~/lib/grade-calculator";
import { rankRemainingByLeverage } from "~/lib/grade-insights";
import type { ClassWithDetails, Term } from "~/lib/supabase/types";
import { cn } from "~/lib/utils";

function defaultScoreFor(requiredScore: number | null): number {
  if (requiredScore == null) return 85;
  return Math.min(100, Math.max(0, Math.round(requiredScore)));
}

export function ClassSimulator({
  cls,
  term,
}: {
  cls: ClassWithDetails;
  term: Term;
}) {
  const remaining = cls.assignments
    .filter((a) => a.term === term && a.is_remaining)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  const grade = calculateClassGrade(cls, term);
  const leverage = rankRemainingByLeverage(cls, term);
  const topLeverageId = leverage[0]?.assignment.id ?? null;

  const [scores, setScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      remaining.map((a) => [a.id, defaultScoreFor(grade.requiredScore)]),
    ),
  );

  if (remaining.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
          <p className="font-medium">Nothing to simulate yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {cls.name} doesn&apos;t have any remaining assignments logged for{" "}
            {term}. Add one from the dashboard, then come back here to try out
            different scores.
          </p>
        </CardContent>
      </Card>
    );
  }

  const projected = projectWithScores(cls, term, scores).finalGrade;
  const target = grade.targetPercentage;
  const status: "green" | "red" | "none" =
    target == null ? "none" : (projected ?? 0) >= target ? "green" : "red";

  function setAll(value: number) {
    setScores(Object.fromEntries(remaining.map((a) => [a.id, value])));
  }

  return (
    <div className="flex flex-col gap-5">
      <Card
        className={cn(
          status === "green" && "border-success/30 bg-success/5",
          status === "red" && "border-destructive/50 bg-destructive/15",
        )}
      >
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Projected final grade
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <p
                className={cn(
                  "text-3xl font-bold tracking-tight tabular-nums",
                  status === "red" && "text-destructive",
                )}
              >
                {projected != null ? `${projected}%` : "—"}
              </p>
              {projected != null && (
                <span className="text-sm text-muted-foreground">
                  {toLetterGrade(projected)}
                </span>
              )}
            </div>
          </div>
          {target != null ? (
            <div className="flex items-center gap-1.5 text-sm">
              <Target className="size-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                Target {grade.targetLabel}
              </span>
              <Badge
                variant={status === "green" ? "outline" : "destructive"}
                className={
                  status === "green"
                    ? "border-success/40 bg-success/10 text-success"
                    : undefined
                }
              >
                {status === "green" ? "On track" : "Short"}
              </Badge>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No target set for this class yet.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => setAll(100)}>
          <TrendingUp className="size-3.5" />
          Ace everything
        </Button>
        {grade.requiredScore != null && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAll(defaultScoreFor(grade.requiredScore))}
          >
            <Target className="size-3.5" />
            Set to what you need
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => setAll(0)}>
          <RotateCcw className="size-3.5" />
          Reset to 0%
        </Button>
      </div>

      <Card className="overflow-hidden py-0">
        <CardHeader className="border-b px-6 py-4">
          <CardTitle className="text-base">Remaining assignments</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border px-6">
          {remaining.map((a) => (
            <div key={a.id} className="flex flex-col gap-2.5 py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  {a.name}
                  {a.id === topLeverageId && (
                    <Badge
                      variant="outline"
                      className="gap-1 border-primary/30 text-[10px] text-primary"
                    >
                      <Zap className="size-3" />
                      Biggest impact
                    </Badge>
                  )}
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {scores[a.id]}% ·{" "}
                  {Math.round((scores[a.id] / 100) * a.points_possible)} /{" "}
                  {a.points_possible} pts
                </span>
              </div>
              <Slider
                value={[scores[a.id]]}
                onValueChange={([v]) =>
                  setScores((prev) => ({ ...prev, [a.id]: v }))
                }
                min={0}
                max={100}
                step={1}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
