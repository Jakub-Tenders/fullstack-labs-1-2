import { NextResponse, type NextRequest } from "next/server";
import { apiError, internalError } from "@/lib/api-errors";
import { validateNewAscentLog } from "@/lib/problem-schema";
import { createAscentLog, getProblem } from "@/lib/problems";

// POST /api/problems/crimp-ladder/logs  { climberName, suggestedGrade, rating, betaNotes }
// 201: AscentLog | 400: not JSON / not an object | 422: invalid fields | 404: no such problem
export async function POST(request: NextRequest, ctx: RouteContext<"/api/problems/[slug]/logs">) {
  const { slug } = await ctx.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "The request body must be valid JSON.");
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return apiError(400, "INVALID_BODY", "The request body must be a JSON object.");
  }

  const result = validateNewAscentLog(body as Record<string, unknown>);
  if (!result.ok) {
    return apiError(422, "VALIDATION_ERROR", "Some fields are invalid.", result.fields);
  }

  try {
    const problem = await getProblem(slug);
    if (!problem) return apiError(404, "NOT_FOUND", "Problem not found.");
    const log = await createAscentLog(problem.id, result.data);
    return NextResponse.json(log, { status: 201 });
  } catch (error) {
    return internalError(error);
  }
}
