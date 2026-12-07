import { NextResponse, type NextRequest } from "next/server";
import { apiError, internalError } from "@/lib/api-errors";
import { GRADES, isGrade } from "@/lib/problem-schema";
import { getProblems } from "@/lib/problems";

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
