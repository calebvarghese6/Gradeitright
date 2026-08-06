import type { ClassRow, Term, TermSystemId } from "~/lib/supabase/types";

export type TermStatus = "completed" | "current" | "upcoming";

interface TermSystemConfig {
  label: string;
  terms: Term[];
  /** Maps a calendar month (0-11) to a term. Gap months (between the last
   * term of one year and the first of the next) map forward to the
   * upcoming term, never backward to the one that just ended. */
  monthToTerm: (month: number) => Term;
}

/**
 * Every supported academic calendar. `quarters` is the original high-school
 * year this app was built around; the rest cover the realistic spread of
 * college calendars (2-4 terms/year, three different naming conventions).
 */
export const TERM_SYSTEMS: Record<TermSystemId, TermSystemConfig> = {
  quarters: {
    label: "Quarters (Q1–Q4)",
    terms: ["Q1", "Q2", "Q3", "Q4"],
    monthToTerm(month) {
      if (month >= 7 && month <= 9) return "Q1"; // Aug-Oct
      if (month === 10 || month === 11 || month === 0) return "Q2"; // Nov-Jan
      if (month === 1 || month === 2) return "Q3"; // Feb-Mar
      if (month >= 3 && month <= 5) return "Q4"; // Apr-Jun
      return "Q1"; // July (gap, upcoming)
    },
  },
  semesters: {
    label: "Semesters (Fall, Spring)",
    terms: ["Fall", "Spring"],
    monthToTerm(month) {
      if (month >= 7 && month <= 11) return "Fall"; // Aug-Dec
      if (month >= 0 && month <= 4) return "Spring"; // Jan-May
      return "Fall"; // Jun-Jul (gap, upcoming)
    },
  },
  semesters_summer: {
    label: "Semesters + Summer (Fall, Spring, Summer)",
    terms: ["Fall", "Spring", "Summer"],
    monthToTerm(month) {
      if (month >= 7 && month <= 11) return "Fall"; // Aug-Dec
      if (month >= 0 && month <= 3) return "Spring"; // Jan-Apr
      return "Summer"; // May-Jul
    },
  },
  college_quarters: {
    label: "Quarters (Fall, Winter, Spring)",
    terms: ["Fall", "Winter", "Spring"],
    monthToTerm(month) {
      if (month >= 8 && month <= 11) return "Fall"; // Sep-Dec
      if (month >= 0 && month <= 2) return "Winter"; // Jan-Mar
      if (month >= 3 && month <= 5) return "Spring"; // Apr-Jun
      return "Fall"; // Jul-Aug (gap, upcoming)
    },
  },
  college_quarters_summer: {
    label: "Quarters + Summer (Fall, Winter, Spring, Summer)",
    terms: ["Fall", "Winter", "Spring", "Summer"],
    monthToTerm(month) {
      if (month >= 8 && month <= 11) return "Fall"; // Sep-Dec
      if (month >= 0 && month <= 2) return "Winter"; // Jan-Mar
      if (month >= 3 && month <= 5) return "Spring"; // Apr-Jun
      return "Summer"; // Jul-Aug
    },
  },
  trimesters: {
    label: "Trimesters (3 terms)",
    terms: ["Trimester 1", "Trimester 2", "Trimester 3"],
    monthToTerm(month) {
      if (month >= 8 && month <= 11) return "Trimester 1"; // Sep-Dec
      if (month >= 0 && month <= 3) return "Trimester 2"; // Jan-Apr
      return "Trimester 3"; // May-Aug
    },
  },
};

export const COLLEGE_TERM_SYSTEMS: TermSystemId[] = [
  "semesters",
  "semesters_summer",
  "college_quarters",
  "college_quarters_summer",
  "trimesters",
];

export function getCurrentTermByDate(systemId: TermSystemId, date: Date): Term {
  return TERM_SYSTEMS[systemId].monthToTerm(date.getMonth());
}

export function getEffectiveTerm(
  cls: Pick<ClassRow, "current_term_override">,
  systemId: TermSystemId,
  now: Date,
): Term {
  return cls.current_term_override ?? getCurrentTermByDate(systemId, now);
}

export function getTermStatus(
  term: Term,
  effectiveTerm: Term,
  systemId: TermSystemId,
): TermStatus {
  const terms = TERM_SYSTEMS[systemId].terms;
  const idx = terms.indexOf(term);
  const currentIdx = terms.indexOf(effectiveTerm);
  if (idx < currentIdx) return "completed";
  if (idx === currentIdx) return "current";
  return "upcoming";
}
