import type { Metadata } from "next";
import { ProblemList } from "@/components/problem-list";
import { getProblems } from "@/lib/problems";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Problems",
};

// Rendered on each request, so loading.tsx also shows under npm start
export const dynamic = "force-dynamic";

export default async function ProblemsPage() {
  const problems = await getProblems();

  return (
    <main className="mx-auto max-w-2xl p-8">
            <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Problems</h1>
        <Link href="/problems/new" className="rounded border px-4 py-2 font-semibold">
          New problem
        </Link>
      </div>
      <ProblemList problems={problems} />
    </main>
  );
}
