import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { apiError, internalError } from "@/lib/api-errors";
import { validateNewProblem } from "@/lib/problem-schema";
import { deleteProblem, getProblem, updateProblem } from "@/lib/problems";

type Context = RouteContext<"/api/problems/[slug]">;

// GET /api/problems/crimp-ladder
// 200: Problem | 404: no such problem
export async function GET(_request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;
  try {
    const problem = await getProblem(slug);
    if (!problem) return apiError(404, "NOT_FOUND", "Problem not found.");
    return NextResponse.json(problem);
  } catch (error) {
    return internalError(error);
  }
}

// PUT /api/problems/crimp-ladder  { title, setterName, targetGrade, holdStyle }
// 200: Problem | 400: not JSON / not an object | 422: invalid fields | 404: no such problem
export async function PUT(request: NextRequest, ctx: Context) {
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

  const result = validateNewProblem(body as Record<string, unknown>);
  if (!result.ok) {
    return apiError(422, "VALIDATION_ERROR", "Some fields are invalid.", result.fields);
  }

  try {
    const problem = await updateProblem(slug, result.data);
    if (!problem) return apiError(404, "NOT_FOUND", "Problem not found.");
    revalidatePath("/problems");
    return NextResponse.json(problem);
  } catch (error) {
    return internalError(error);
  }
}

// DELETE /api/problems/crimp-ladder
// 204: empty body | 404: no such problem
export async function DELETE(_request: NextRequest, ctx: Context) {
  const { slug } = await ctx.params;
  try {
    if (!(await deleteProblem(slug))) return apiError(404, "NOT_FOUND", "Problem not found.");
    revalidatePath("/problems");
    return new Response(null, { status: 204 });
  } catch (error) {
    return internalError(error);
  }
}
