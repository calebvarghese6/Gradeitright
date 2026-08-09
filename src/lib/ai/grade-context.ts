import {
  calculateClassGrade,
  projectScenarios,
  toLetterGrade,
} from "~/lib/grade-calculator";
import {
  findWeakestCategory,
  rankRemainingByLeverage,
} from "~/lib/grade-insights";
import type {
  AssignmentRow,
  ClassWithDetails,
  TermSystemId,
} from "~/lib/supabase/types";
import { getEffectiveTerm } from "~/lib/terms";

function formatAssignment(a: AssignmentRow): string {
  return a.is_remaining
    ? `${a.name} (${a.points_possible} pts, not yet graded)`
    : `${a.name} (${a.points_earned ?? 0}/${a.points_possible})`;
}

/**
 * Renders a user's classes into plain-text context for the AI assistant.
 * All grade math runs through the same deterministic calculator the
 * dashboard uses — the model only narrates these numbers, it never computes
 * grades itself.
 */
export function buildGradeContext(
  classes: ClassWithDetails[],
  termSystem: TermSystemId,
  now: Date,
): string | null {
  if (classes.length === 0) return null;

  const blocks = classes.map((cls) => {
    const term = getEffectiveTerm(cls, termSystem, now);
    const result = calculateClassGrade(cls, term);
    const scenarios = projectScenarios(cls, term);
    const assignments = cls.assignments.filter((a) => a.term === term);
    const remaining = assignments.filter((a) => a.is_remaining);
    const completed = assignments.filter((a) => !a.is_remaining);

    const lines = [
      `Class: ${cls.name} (${cls.grading_mode} grading, ${term})`,
      `Current grade: ${
        result.currentGrade != null
          ? `${result.currentGrade}%`
          : "no graded work yet"
      }`,
      `Target: ${
        result.targetLabel
          ? `${result.targetLabel}${
              result.targetPercentage != null
                ? ` (${result.targetPercentage}%)`
                : ""
            }`
          : "none set"
      }`,
      result.summary,
    ];

    if (scenarios.length > 0) {
      lines.push("If the remaining assignments are scored at:");
      for (const s of scenarios) {
        lines.push(
          `  - ${s.score}% average -> final grade ${s.finalGrade}% (${toLetterGrade(s.finalGrade)})`,
        );
      }
    }

    if (remaining.length > 0) {
      lines.push(
        `Remaining (not yet graded): ${remaining.map(formatAssignment).join(", ")}`,
      );
    }

    const weakest = findWeakestCategory(cls, term);
    if (weakest) {
      lines.push(
        `Weakest category: "${weakest.categoryName}" is averaging ${weakest.categoryAverage}% and, weighted at ${weakest.weightPercentage}% of the grade, is dragging the overall average down more than any other category.`,
      );
    }

    const leverage = rankRemainingByLeverage(cls, term);
    if (leverage.length > 0) {
      const top = leverage[0];
      lines.push(
        `Highest-leverage upcoming work: "${top.assignment.name}" (${top.assignment.points_possible} pts) swings the final grade by up to ${top.swing} percentage points depending on the score — the single biggest lever among what's left.`,
      );
    }

    if (completed.length > 0) {
      lines.push(
        `Completed this term: ${completed.map(formatAssignment).join(", ")}`,
      );
    }

    return lines.join("\n");
  });

  return blocks.join("\n\n");
}
