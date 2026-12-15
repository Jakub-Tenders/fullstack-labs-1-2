export const GRADES = ["V0", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9", "V10"] as const;
export const HOLD_STYLES = ["Crimps", "Slopers", "Pinches", "Jugs", "Pockets"] as const;

export type Grade = (typeof GRADES)[number];
export type HoldStyle = (typeof HOLD_STYLES)[number];

export type Problem = {
  id: number;
  slug: string;
  title: string;
  setterName: string;
  targetGrade: string;
  holdStyle: string;
};

// id and slug are chosen by the server
export type NewProblem = Pick<Problem, "title" | "setterName" | "targetGrade" | "holdStyle">;

export type FieldErrors = Partial<Record<keyof NewProblem, string>>;

export function isGrade(value: string): value is Grade {
  return (GRADES as readonly string[]).includes(value);
}

function isHoldStyle(value: string): value is HoldStyle {
  return (HOLD_STYLES as readonly string[]).includes(value);
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Checks a parsed JSON object. Unknown keys never copied
export function validateNewProblem(
  body: Record<string, unknown>,
): { ok: true; data: NewProblem } | { ok: false; fields: FieldErrors } {
  const fields: FieldErrors = {};

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const setterName = typeof body.setterName === "string" ? body.setterName.trim() : "";
  const targetGrade = typeof body.targetGrade === "string" ? body.targetGrade : "";
  const holdStyle = typeof body.holdStyle === "string" ? body.holdStyle : "";

  if (title.length < 3 || title.length > 60) {
    fields.title = "The title must be between 3 and 60 characters.";
  } else if (slugify(title) === "") {
    fields.title = "The title must contain at least one letter or digit.";
  }
  if (setterName.length < 1 || setterName.length > 40) {
    fields.setterName = "The setter name must be between 1 and 40 characters.";
  }
  if (!isGrade(targetGrade)) {
    fields.targetGrade = `The grade must be one of ${GRADES.join(", ")}.`;
  }
  if (!isHoldStyle(holdStyle)) {
    fields.holdStyle = `The hold style must be one of ${HOLD_STYLES.join(", ")}.`;
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data: { title, setterName, targetGrade, holdStyle } };
}

// What a climber writes about a problem
export type AscentLog = {
  id: number;
  problemId: number;
  climberName: string;
  suggestedGrade: string;
  rating: number; // 1 to 5
  betaNotes: string;
  createdAt: string; // ISO 8601
};

// id, problemId and createdAt are chosen by the server
export type NewAscentLog = Pick<AscentLog, "climberName" | "suggestedGrade" | "rating" | "betaNotes">;

export type LogFieldErrors = Partial<Record<keyof NewAscentLog, string>>;

// Checks a parsed JSON object. Unknown keys never copied
export function validateNewAscentLog(
  body: Record<string, unknown>,
): { ok: true; data: NewAscentLog } | { ok: false; fields: LogFieldErrors } {
  const fields: LogFieldErrors = {};

  const climberName = typeof body.climberName === "string" ? body.climberName.trim() : "";
  const suggestedGrade = typeof body.suggestedGrade === "string" ? body.suggestedGrade : "";
  const rating = body.rating;
  const betaNotes = typeof body.betaNotes === "string" ? body.betaNotes.trim() : "";

  if (climberName.length < 1 || climberName.length > 40) {
    fields.climberName = "The climber name must be between 1 and 40 characters.";
  }
  if (!isGrade(suggestedGrade)) {
    fields.suggestedGrade = `The grade must be one of ${GRADES.join(", ")}.`;
  }
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    fields.rating = "The rating must be a whole number from 1 to 5.";
  }
  if (betaNotes.length < 1 || betaNotes.length > 500) {
    fields.betaNotes = "The beta notes must be between 1 and 500 characters.";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data: { climberName, suggestedGrade, rating: rating as number, betaNotes } };
}
