import type { NextRequest } from "next/server";
import { apiError, internalError } from "@/lib/api-errors";
import { deleteAscentLog, getProblem } from "@/lib/problems";

// DELETE /api/problems/crimp-ladder/logs/1
// 204: empty body | 400: the id is not a positive whole number | 404: no such problem or log
export async function DELETE(_request: NextRequest, ctx: RouteContext<"/api/problems/[slug]/logs/[logId]">) {
  const { slug, logId } = await ctx.params;
  if (!/^[1-9]\d*$/.test(logId)) {
    return apiError(400, "INVALID_ID", "The log id must be a positive whole number.");
  }

  try {
    const problem = await getProblem(slug);
    if (!problem) return apiError(404, "NOT_FOUND", "Problem not found.");
    if (!(await deleteAscentLog(problem.id, Number(logId)))) {
      return apiError(404, "NOT_FOUND", "Log not found.");
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    return internalError(error);
  }
}
