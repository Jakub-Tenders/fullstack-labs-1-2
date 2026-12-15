// PostgreSQL through Prisma replaces data/problems.json, with the same functions.
import "server-only";
import { Prisma, type AscentLog as AscentLogRow } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { slugify, type AscentLog, type NewAscentLog, type NewProblem, type Problem } from "@/lib/problem-schema";

export type { AscentLog, Problem } from "@/lib/problem-schema";

// Slugs that would collide with a static route under /problems
const RESERVED_SLUGS = ["new"];

// P2025: no row matches the where clause. P2003: the problemId points to no problem.
// P2002: a @unique value (the slug) is already used.
function hasCode(err: unknown, code: "P2025" | "P2003" | "P2002"): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

// Simulates a slow database query
export async function getProblems(grade?: string): Promise<Problem[]> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return prisma.problem.findMany({
    where: grade ? { targetGrade: grade } : {},
    orderBy: { id: "asc" },
  });
}

export async function getProblem(slug: string): Promise<Problem | undefined> {
  return (await prisma.problem.findUnique({ where: { slug } })) ?? undefined;
}

// undefined: the slug is already used
export async function createProblem(input: NewProblem): Promise<Problem | undefined> {
  const slug = slugify(input.title);
  if (RESERVED_SLUGS.includes(slug)) return undefined;
  try {
    return await prisma.problem.create({ data: { slug, ...input } });
  } catch (err) {
    if (hasCode(err, "P2002")) return undefined;
    throw err;
  }
}

// PUT replaces the title, the setter, the grade and the hold style. The slug stays
// the same, so the URL of the problem does not change. undefined: no such problem
export async function updateProblem(slug: string, input: NewProblem): Promise<Problem | undefined> {
  try {
    return await prisma.problem.update({ where: { slug }, data: input });
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

export async function deleteProblem(slug: string): Promise<boolean> {
  const { count } = await prisma.problem.deleteMany({ where: { slug } });
  return count === 1;
}

// How many climbers sent the problem: 0 when nobody has yet
export async function getSends(problemId: number): Promise<number> {
  const send = await prisma.send.findUnique({ where: { problemId } });
  return send?.count ?? 0;
}

// One more send. One INSERT ... ON CONFLICT DO UPDATE: 20 sends at the same time
// give 20 more, not fewer. undefined: no such problem
export async function addSend(problemId: number): Promise<number | undefined> {
  try {
    const send = await prisma.send.upsert({
      where: { problemId },
      create: { problemId, count: 1 },
      update: { count: { increment: 1 } },
    });
    return send.count;
  } catch (err) {
    if (hasCode(err, "P2003")) return undefined;
    throw err;
  }
}

// The row has a Date; the API and the pages use an ISO string
function toAscentLog(row: AscentLogRow): AscentLog {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

// The logs of a problem, newest first
export async function getAscentLogs(problemId: number): Promise<AscentLog[]> {
  const rows = await prisma.ascentLog.findMany({ where: { problemId }, orderBy: { createdAt: "desc" } });
  return rows.map(toAscentLog);
}

export async function createAscentLog(problemId: number, input: NewAscentLog): Promise<AscentLog> {
  return toAscentLog(await prisma.ascentLog.create({ data: { problemId, ...input } }));
}

// problemId in the where: a log is only reachable through its own problem
export async function deleteAscentLog(problemId: number, logId: number): Promise<boolean> {
  const { count } = await prisma.ascentLog.deleteMany({ where: { id: logId, problemId } });
  return count === 1;
}
