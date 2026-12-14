import type { Metadata } from "next";
import { NewProblemForm } from "@/components/new-problem-form";

export const metadata: Metadata = {
  title: "New problem",
};

export default function NewProblemPage() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">New problem</h1>
      <NewProblemForm />
    </main>
  );
}
