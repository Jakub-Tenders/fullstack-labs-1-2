"use client";

import Link from "next/link";
import { useState } from "react";
import { GRADES, type Problem } from "@/lib/problem-schema";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "success"; problems: Problem[] };

// Calls GET /api/problems?grade=... from the browser
export function GradePicker() {
  const [grade, setGrade] = useState<string>("V3");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ kind: "loading" });

    try {
      const res = await fetch(`/api/problems?grade=${encodeURIComponent(grade)}`);
      const data = await res.json();

      if (!res.ok) {
        setStatus({ kind: "error", message: data?.error?.message ?? "The problems could not be loaded." });
        return;
      }
      setStatus({ kind: "success", problems: data as Problem[] });
    } catch {
      setStatus({ kind: "error", message: "Could not reach the server. Check your connection." });
    }
  }

  return (
    <section className="mt-8">
      <form onSubmit={handleSubmit} className="flex items-end gap-3">
        <label className="flex flex-col text-sm">
          Grade
          <select
            value={grade}
            onChange={(event) => setGrade(event.target.value)}
            className="mt-1 rounded border px-2 py-1"
          >
            {GRADES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={status.kind === "loading"}
          className="rounded border px-4 py-1 font-semibold disabled:opacity-50"
        >
          Find problems
        </button>
      </form>

      <div aria-live="polite" className="mt-4">
        {status.kind === "loading" && <p>Loading the {grade} problems...</p>}
        {status.kind === "error" && (
          <p role="alert" className="text-red-700">
            {status.message}
          </p>
        )}
        {status.kind === "success" && status.problems.length === 0 && (
          <p>
            No problem at this grade yet.{" "}
            <Link href="/problems/new" className="underline">
              Create one
            </Link>
          </p>
        )}
        {status.kind === "success" && status.problems.length > 0 && (
          <ul className="space-y-2">
            {status.problems.map((problem) => (
              <li key={problem.id}>
                <Link href={`/problems/${problem.slug}`} className="underline">
                  {problem.title}
                </Link>{" "}
                <span className="text-sm">({problem.holdStyle})</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
