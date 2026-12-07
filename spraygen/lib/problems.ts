import "server-only";

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { slugify, type NewProblem, type Problem } from "@/lib/problem-schema";

export type { Problem } from "@/lib/problem-schema";

// Read at request time (not imported), so problems written by POST show up
// without a rebuild.
const DATA_FILE = path.join(process.cwd(), "data", "problems.json");

// Slugs that would collide with a static route under /problems
const RESERVED_SLUGS = ["new"];

export class DuplicateProblemError extends Error {}

async function readAll(): Promise<Problem[]> {
  const text = await readFile(DATA_FILE, "utf8");
  return JSON.parse(text) as Problem[];
}

// Simulates a slow database query
export async function getProblems(grade?: string): Promise<Problem[]> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const all = await readAll();
  return grade ? all.filter((problem) => problem.targetGrade === grade) : all;
}

export async function getProblem(slug: string): Promise<Problem | undefined> {
  const all = await readAll();
  return all.find((problem) => problem.slug === slug);
}

export async function createProblem(input: NewProblem): Promise<Problem> {
  const all = await readAll();
  const slug = slugify(input.title);

  if (RESERVED_SLUGS.includes(slug) || all.some((problem) => problem.slug === slug)) {
    throw new DuplicateProblemError(`A problem with the slug "${slug}" already exists`);
  }

  const id = all.reduce((max, problem) => Math.max(max, problem.id), 0) + 1;
  const problem: Problem = { id, slug, ...input };

  await writeFile(DATA_FILE, `${JSON.stringify([...all, problem], null, 2)}\n`);
  return problem;
}
