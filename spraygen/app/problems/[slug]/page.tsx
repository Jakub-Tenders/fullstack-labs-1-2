import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AscentLogForm } from "@/components/ascent-log-form";
import { DeleteLogButton } from "@/components/delete-log-button";
import { SendButton } from "@/components/send-button";
import { SprayWall } from "@/components/spray-wall";
import { getAscentLogs, getProblem, getSends } from "@/lib/problems";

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
  const logs = await getAscentLogs(problem.id);

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">{problem.title}</h1>
      <p className="mt-2">
        {problem.targetGrade} · {problem.holdStyle} · set by {problem.setterName}
      </p>
      <SprayWall problem={problem} />
      <p className="mt-6">Sent {sends} times</p>
      <SendButton slug={problem.slug} />
      <section aria-labelledby="logs" className="mt-8">
        <h2 id="logs" className="text-xl font-semibold">
          Ascent logs ({logs.length})
        </h2>
        {logs.length === 0 ? (
          <p className="mt-2">No log yet. Be the first to share your beta.</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {logs.map((log) => (
              <li key={log.id} className="rounded border p-3">
                <p className="font-semibold">
                  {log.climberName} · feels {log.suggestedGrade} · {log.rating} / 5
                </p>
                <p className="mt-1">{log.betaNotes}</p>
                <DeleteLogButton slug={problem.slug} logId={log.id} />
              </li>
            ))}
          </ul>
        )}
        <AscentLogForm slug={problem.slug} grade={problem.targetGrade} />
      </section>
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
