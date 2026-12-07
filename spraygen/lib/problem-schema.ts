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
