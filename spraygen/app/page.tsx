import { GradePicker } from "@/components/grade-picker";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">SprayGen</h1>
      <p className="mt-2">Create and share spray wall boulder problems.</p>
      <GradePicker />
    </main>
  );
}