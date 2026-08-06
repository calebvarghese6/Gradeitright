import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Term } from "~/lib/supabase/types";
import { getEffectiveTerm, TERM_SYSTEMS } from "~/lib/terms";

// Infinite Campus is a K-12-only student information system, so its synced
// term is always one of the four high-school quarters regardless of the
// student's own configured term system.
const IC_QUARTER_ORDER = TERM_SYSTEMS.quarters.terms;

// Shared shape for every auto-sync source (Infinite Campus extension,
// Google Classroom, ...). Each source's route maps its own API response
// into this shape before calling applyClassesSync.
export const classSyncSchema = z.object({
  name: z.string().min(1).max(200),
  gradingMode: z.enum(["points", "weighted"]).optional().default("points"),
  categories: z
    .array(
      z.object({
        name: z.string().min(1).max(200),
        weightPercentage: z.number().min(0).max(100),
      }),
    )
    .max(20)
    .optional(),
  assignments: z
    .array(
      z.object({
        name: z.string().min(1).max(300),
        pointsEarned: z.number().min(0).nullable(),
        pointsPossible: z.number().positive(),
        date: z.string().max(20).nullable().optional(),
        isRemaining: z.boolean().optional(),
        categoryName: z.string().min(1).max(200).optional(),
        // Which school quarter the assignment belongs to. Sources without a
        // term concept (Google Classroom) omit this and fall back to the
        // class's current effective quarter.
        quarter: z.enum(["Q1", "Q2", "Q3", "Q4"]).optional(),
      }),
    )
    .max(500),
});

export const classesPayloadSchema = z.array(classSyncSchema).min(1).max(50);

export type ClassSyncInput = z.infer<typeof classSyncSchema>;

interface SyncedAssignmentRow {
  id: string;
  name: string;
  category_id: string | null;
  term: string;
}

function normalize(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export interface ApplyClassesSyncResult {
  recordsUpdated: number;
  classesCreated: number;
  assignmentsCreated: number;
}

// Matches incoming classes/categories/assignments to the caller's existing
// data by normalized name; anything unrecognized is created, never
// ambiguously overwritten.
export async function applyClassesSync(
  supabase: SupabaseClient,
  userId: string,
  classes: ClassSyncInput[],
  selectedTerm?: Term,
): Promise<ApplyClassesSyncResult> {
  const { data: existingClasses, error: classesError } = await supabase
    .from("classes")
    .select(
      "id, name, grading_mode, current_term_override, categories(id, name, weight_percentage), assignments(id, name, category_id, term)",
    );
  if (classesError) {
    throw new Error("Sync failed");
  }

  const now = new Date();

  const classesByName = new Map(
    (existingClasses ?? []).map((c) => [normalize(c.name), c]),
  );

  let recordsUpdated = 0;
  let classesCreated = 0;
  let assignmentsCreated = 0;

  for (const incomingClass of classes) {
    let match = classesByName.get(normalize(incomingClass.name));
    const wantsWeighted =
      incomingClass.gradingMode === "weighted" &&
      (incomingClass.categories?.length ?? 0) > 0;

    if (!match) {
      const { data: created, error: createClassError } = await supabase
        .from("classes")
        .insert({
          user_id: userId,
          name: incomingClass.name,
          grading_mode: wantsWeighted ? "weighted" : "points",
        })
        .select("id, name, grading_mode, current_term_override")
        .single();
      if (createClassError || !created) continue;

      match = { ...created, categories: [], assignments: [] };
      classesByName.set(normalize(match.name), match);
      classesCreated += 1;
    } else if (
      wantsWeighted &&
      match.grading_mode === "points" &&
      (match.categories?.length ?? 0) === 0
    ) {
      // Safe to upgrade: no manually configured category weighting exists
      // yet, so nothing is lost by switching this class to weighted mode.
      const { error: upgradeError } = await supabase
        .from("classes")
        .update({ grading_mode: "weighted" })
        .eq("id", match.id);
      if (!upgradeError) match.grading_mode = "weighted";
    }

    const categoriesByName = new Map(
      (match.categories ?? []).map((c) => [normalize(c.name), c]),
    );

    if (match.grading_mode === "weighted") {
      for (const incomingCategory of incomingClass.categories ?? []) {
        if (categoriesByName.has(normalize(incomingCategory.name))) continue;

        const { data: createdCategory, error: createCategoryError } =
          await supabase
            .from("categories")
            .insert({
              class_id: match.id,
              name: incomingCategory.name,
              weight_percentage: incomingCategory.weightPercentage,
            })
            .select("id, name, weight_percentage")
            .single();
        if (!createCategoryError && createdCategory) {
          categoriesByName.set(
            normalize(createdCategory.name),
            createdCategory,
          );
        }
      }
    }

    // Untagged assignments (legacy-portal scrapes, older extension builds,
    // Google Classroom which has no term concept) fall back to whichever
    // term the class is currently on (respecting a manual override) — never
    // the DB's raw date-based default. Infinite Campus is always the
    // high-school quarter system regardless of the student's own profile.
    const effectiveTerm = getEffectiveTerm(match, "quarters", now);

    // Name-matching is scoped per term. Schools commonly reuse assignment
    // names ("Quiz 1", "Final Exam") every term — matching by name across
    // the whole class would let one term's sync silently overwrite a
    // different term's record.
    const assignmentsByTerm = new Map<
      string,
      Map<string, SyncedAssignmentRow>
    >();
    for (const a of (match.assignments ?? []) as SyncedAssignmentRow[]) {
      let byName = assignmentsByTerm.get(a.term);
      if (!byName) {
        byName = new Map();
        assignmentsByTerm.set(a.term, byName);
      }
      byName.set(normalize(a.name), a);
    }

    for (const incoming of incomingClass.assignments) {
      // Each assignment lands in the quarter it was scraped from, so a
      // sync that sees Q1 and Q2 terms files each one correctly instead of
      // dumping everything into the current term.
      const term = incoming.quarter ?? effectiveTerm;
      const assignment = assignmentsByTerm
        .get(term)
        ?.get(normalize(incoming.name));
      const categoryId = incoming.categoryName
        ? (categoriesByName.get(normalize(incoming.categoryName))?.id ?? null)
        : null;

      if (!assignment) {
        const { error: createAssignmentError } = await supabase
          .from("assignments")
          .insert({
            class_id: match.id,
            category_id: categoryId,
            name: incoming.name,
            points_earned: incoming.pointsEarned,
            points_possible: incoming.pointsPossible,
            is_remaining: incoming.pointsEarned == null,
            term,
          });
        if (!createAssignmentError) {
          assignmentsCreated += 1;
        }
        continue;
      }

      const { error: updateError } = await supabase
        .from("assignments")
        .update({
          points_earned: incoming.pointsEarned,
          points_possible: incoming.pointsPossible,
          is_remaining: incoming.pointsEarned == null,
          category_id: categoryId ?? assignment.category_id,
        })
        .eq("id", assignment.id);
      if (!updateError) {
        recordsUpdated += 1;
      }
    }

    // Move the class to the term the student was actually looking at when
    // they synced. Fallback when the source couldn't tell us which term was
    // selected: the newest term carrying grades. Either way, a Q3 sync shows
    // Q3 on the dashboard, not a date-guessed term.
    const syncedTerms = incomingClass.assignments
      .map((a) => a.quarter)
      .filter((q): q is "Q1" | "Q2" | "Q3" | "Q4" => q != null);
    const newestTerm =
      syncedTerms.length > 0
        ? syncedTerms.reduce((max, q) =>
            IC_QUARTER_ORDER.indexOf(q) > IC_QUARTER_ORDER.indexOf(max)
              ? q
              : max,
          )
        : null;
    const targetTerm = selectedTerm ?? newestTerm;
    if (targetTerm && match.current_term_override !== targetTerm) {
      const { error: overrideError } = await supabase
        .from("classes")
        .update({ current_term_override: targetTerm })
        .eq("id", match.id);
      if (!overrideError) match.current_term_override = targetTerm;
    }
  }

  return { recordsUpdated, classesCreated, assignmentsCreated };
}
