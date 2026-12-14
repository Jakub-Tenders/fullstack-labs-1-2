import { NextResponse, type NextRequest } from "next/server";
import { apiError, internalError } from "@/lib/api-errors";
import { addSend, getProblem } from "@/lib/problems";

// POST /api/problems/crimp-ladder/sends: one more send, no body
// 201: { count } | 404: no such problem
export async function POST(_request: NextRequest, ctx: RouteContext<"/api/problems/[slug]/sends">) {
  const { slug } = await ctx.params;
  try {
    const problem = await getProblem(slug);
    if (!problem) return apiError(404, "NOT_FOUND", "Problem not found.");
    const count = await addSend(problem.id);
    if (count === undefined) return apiError(404, "NOT_FOUND", "Problem not found.");
    return NextResponse.json({ count }, { status: 201 });
  } catch (error) {
    return internalError(error);
  }
}
