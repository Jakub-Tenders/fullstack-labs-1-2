// npm run reset-data: empties the three tables, then inserts data/seed/*.json.
// Runs outside Next.js, so it creates its own client instead of importing lib/prisma.ts.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function seed<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(`data/seed/${file}`, "utf8"));
}

type SeedProblem = {
  id: number;
  slug: string;
  title: string;
  setterName: string;
  targetGrade: string;
  holdStyle: string;
};
type SeedSend = { problemId: number; count: number };

async function main() {
  const problems = await seed<SeedProblem[]>("problems.json");
  const sends = await seed<SeedSend[]>("sends.json");

  await prisma.$executeRaw`TRUNCATE TABLE "AscentLog", "Send", "Problem" RESTART IDENTITY`;
  await prisma.problem.createMany({ data: problems });
  // Inserting explicit ids does not move the sequence: the next new problem would get id 1
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Problem"', 'id'), (SELECT MAX(id) FROM "Problem"))`;
  await prisma.send.createMany({ data: sends });
  console.log(`Seeded ${problems.length} problems, ${sends.length} sends`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
