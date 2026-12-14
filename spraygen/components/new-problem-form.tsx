"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GRADES, HOLD_STYLES, type FieldErrors, type Problem } from "@/lib/problem-schema";

// Without a problem: POST /api/problems. With one (the edit page): PUT /api/problems/[slug].
// Then opens the problem.
export function NewProblemForm({ problem }: { problem?: Problem }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    const form = new FormData(event.currentTarget);

    try {
      const res = await fetch(problem ? `/api/problems/${problem.slug}` : "/api/problems", {
        method: problem ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data?.error?.message ?? "The problem could not be saved.");
        setFieldErrors(data?.error?.fields ?? {});
        setSubmitting(false);
        return;
      }

      const saved = data as Problem;
      // The server called revalidatePath("/problems"); refresh() drops the client router cache too
      router.push(`/problems/${saved.slug}`);
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}

      <Field label="Title" name="title" error={fieldErrors.title}>
        <input id="title" name="title" defaultValue={problem?.title} required className="rounded border px-2 py-1" />
      </Field>

      <Field label="Setter name" name="setterName" error={fieldErrors.setterName}>
        <input id="setterName" name="setterName" defaultValue={problem?.setterName} required className="rounded border px-2 py-1" />
      </Field>

      <Field label="Grade" name="targetGrade" error={fieldErrors.targetGrade}>
        <select id="targetGrade" name="targetGrade" defaultValue={problem?.targetGrade ?? "V3"} className="rounded border px-2 py-1">
          {GRADES.map((grade) => (
            <option key={grade}>{grade}</option>
          ))}
        </select>
      </Field>

      <Field label="Hold style" name="holdStyle" error={fieldErrors.holdStyle}>
        <select id="holdStyle" name="holdStyle" defaultValue={problem?.holdStyle ?? "Crimps"} className="rounded border px-2 py-1">
          {HOLD_STYLES.map((style) => (
            <option key={style}>{style}</option>
          ))}
        </select>
      </Field>

      <button
        type="submit"
        disabled={submitting}
        className="self-start rounded border px-4 py-2 font-semibold disabled:opacity-50"
      >
        {submitting ? "Saving..." : problem ? "Save changes" : "Create problem"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <label htmlFor={name} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
