import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteProblemButton } from "@/components/delete-problem-button";
import { NewProblemForm } from "@/components/new-problem-form";
import { getProblem } from "@/lib/problems";

export const metadata: Metadata = {
  title: "Edit problem",
};

export const dynamic = "force-dynamic";

export default async function EditProblemPage({ params }: PageProps<"/problems/[slug]/edit">) {
  const { slug } = await params;
  const problem = await getProblem(slug);
  if (!problem) notFound();

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">Edit {problem.title}</h1>
      <NewProblemForm problem={problem} />
      <DeleteProblemButton slug={problem.slug} />
    </main>
  );
}
