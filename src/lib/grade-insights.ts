import { calculateClassGrade, projectWithScores } from "~/lib/grade-calculator";
import type {
  AssignmentRow,
  ClassWithDetails,
  Term,
} from "~/lib/supabase/types";

const MIN_CATEGORY_IMPACT = 0.05;

export interface CategoryInsight {
  categoryName: string;
  categoryAverage: number;
  weightPercentage: number;
  impact: number;
}

/**
 * The category dragging a weighted class's average down the most, weighted
 * by how much of the grade it controls. Only meaningful with 2+ categories
 * that each have at least one graded assignment — comparing a category to
 * itself, or to one with nothing graded yet, tells you nothing.
 */
export function findWeakestCategory(
  cls: ClassWithDetails,
  term: Term,
): CategoryInsight | null {
  if (cls.grading_mode !== "weighted" || cls.categories.length < 2) {
    return null;
  }

  const overall = calculateClassGrade(cls, term).currentGrade;
  if (overall == null) return null;

  const totalWeight = cls.categories.reduce(
    (s, c) => s + c.weight_percentage,
    0,
  );
  if (totalWeight === 0) return null;

  const assignments = cls.assignments.filter((a) => a.term === term);
  let weakest: CategoryInsight | null = null;

  for (const cat of cls.categories) {
    const completed = assignments.filter(
      (a) => a.category_id === cat.id && !a.is_remaining,
    );
    const possible = completed.reduce((s, a) => s + a.points_possible, 0);
    if (possible === 0) continue;

    const earned = completed.reduce((s, a) => s + (a.points_earned ?? 0), 0);
    const categoryAverage = (earned / possible) * 100;
    const weightFraction = cat.weight_percentage / totalWeight;
    const impact = weightFraction * (overall - categoryAverage);

    if (
      impact > MIN_CATEGORY_IMPACT &&
      (weakest == null || impact > weakest.impact)
    ) {
      weakest = {
        categoryName: cat.name,
        categoryAverage: Math.round(categoryAverage * 10) / 10,
        weightPercentage: cat.weight_percentage,
        impact: Math.round(impact * 10) / 10,
      };
    }
  }

  return weakest;
}

export interface AssignmentLeverage {
  assignment: AssignmentRow;
  swing: number;
}

/**
 * Ranks a term's ungraded assignments by how much each one alone can swing
 * the final grade — final grade at a hypothetical 100% vs. 0% on just that
 * assignment, with every other remaining assignment left uncounted. The
 * weighted/points average is linear in each remaining assignment's score
 * independently, so this swing doesn't depend on what the others end up
 * scoring. Requires 2+ remaining assignments; with only one left there's
 * nothing to rank it against.
 */
export function rankRemainingByLeverage(
  cls: ClassWithDetails,
  term: Term,
): AssignmentLeverage[] {
  const remaining = cls.assignments.filter(
    (a) => a.term === term && a.is_remaining,
  );
  if (remaining.length < 2) return [];

  return remaining
    .map((assignment) => {
      const best = projectWithScores(cls, term, {
        [assignment.id]: 100,
      }).finalGrade;
      const worst = projectWithScores(cls, term, {
        [assignment.id]: 0,
      }).finalGrade;
      const swing =
        best != null && worst != null
          ? Math.round((best - worst) * 10) / 10
          : 0;
      return { assignment, swing };
    })
    .filter((r) => r.swing > 0)
    .sort((a, b) => b.swing - a.swing);
}
