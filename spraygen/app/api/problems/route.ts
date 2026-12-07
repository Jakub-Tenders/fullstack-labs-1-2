import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { apiError, internalError } from "@/lib/api-errors";
import { GRADES, isGrade, validateNewProblem } from "@/lib/problem-schema";
import { createProblem, DuplicateProblemError, getProblems } from "@/lib/problems";

// GET /api/problems?grade=V3
// 200: Problem[] (can be empty) | 400: unknown grade
export async function GET(request: NextRequest) {
  const grade = request.nextUrl.searchParams.get("grade");

  if (grade !== null && !isGrade(grade)) {
    return apiError(400, "INVALID_GRADE", `The grade must be one of ${GRADES.join(", ")}.`);
  }

  try {
    const problems = await getProblems(grade ?? undefined);
    return NextResponse.json(problems);
  } catch (error) {
    return internalError(error);
  }
}

// POST /api/problems  { title, setterName, targetGrade, holdStyle }
// 201: Problem | 400: not JSON / not an object | 422: invalid fields or duplicate title
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "The request body must be valid JSON.");
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return apiError(400, "INVALID_BODY", "The request body must be a JSON object.");
  }

  const result = validateNewProblem(body as Record<string, unknown>);
  if (!result.ok) {
    return apiError(422, "VALIDATION_ERROR", "Some fields are invalid.", result.fields);
  }

  try {
    const problem = await createProblem(result.data);
    revalidatePath("/problems");
    return NextResponse.json(problem, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateProblemError) {
      return apiError(422, "VALIDATION_ERROR", "Some fields are invalid.", {
        title: "A problem with this title already exists.",
      });
    }
    return internalError(error);
  }
}
