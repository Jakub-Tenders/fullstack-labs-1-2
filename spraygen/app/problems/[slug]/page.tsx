import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SendButton } from "@/components/send-button";
import { getProblem, getSends } from "@/lib/problems";

// Rendered on each request: a problem can be created, edited or deleted at any time
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/problems/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const problem = await getProblem(slug);
  if (!problem) return {};
  return { title: problem.title };
}

export default async function ProblemPage({ params }: PageProps<"/problems/[slug]">) {
  const { slug } = await params;
  const problem = await getProblem(slug);
  if (!problem) notFound();

  const sends = await getSends(problem.id);

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">{problem.title}</h1>
      <p className="mt-2">
        {problem.targetGrade} · {problem.holdStyle} · set by {problem.setterName}
      </p>
      <p className="mt-2">Sent {sends} times</p>
      <SendButton slug={problem.slug} />
      <div className="mt-6 flex gap-4">
        <Link href={`/problems/${problem.slug}/edit`} className="underline">
          Edit this problem
        </Link>
        <Link href="/problems" className="underline">
          Back to all problems
        </Link>
      </div>
    </main>
  );
}
