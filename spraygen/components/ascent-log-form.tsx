"use client"; // A form with state and a submit handler: it runs in the browser

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GRADES, type LogFieldErrors } from "@/lib/problem-schema";

// POST /api/problems/[slug]/logs. On 201, router.refresh() asks the server for the
// page again, so the new log appears in the list.
export function AscentLogForm({ slug, grade }: { slug: string; grade: string }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<LogFieldErrors>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const res = await fetch(`/api/problems/${slug}/logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          climberName: form.get("climberName"),
          suggestedGrade: form.get("suggestedGrade"),
          // A <select> gives a string: the API expects a number
          rating: Number(form.get("rating")),
          betaNotes: form.get("betaNotes"),
        }),
      });

      if (res.status === 201) {
        formElement.reset();
        router.refresh();
      } else {
        const data = await res.json();
        setError(data?.error?.message ?? "The log could not be saved.");
        setFieldErrors(data?.error?.fields ?? {});
      }
    } catch {
      setError("Could not reach the server. Check your connection.");
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}

      <Field label="Your name" name="climberName" error={fieldErrors.climberName}>
        <input id="climberName" name="climberName" className="rounded border px-2 py-1" />
      </Field>

      <div className="flex gap-4">
        <Field label="Suggested grade" name="suggestedGrade" error={fieldErrors.suggestedGrade}>
          <select id="suggestedGrade" name="suggestedGrade" defaultValue={grade} className="rounded border px-2 py-1">
            {GRADES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>

        <Field label="Rating" name="rating" error={fieldErrors.rating}>
          <select id="rating" name="rating" defaultValue="3" className="rounded border px-2 py-1">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Beta notes" name="betaNotes" error={fieldErrors.betaNotes}>
        <textarea id="betaNotes" name="betaNotes" rows={3} className="rounded border px-2 py-1" />
      </Field>

      <button
        type="submit"
        disabled={submitting}
        className="self-start rounded border px-4 py-2 font-semibold disabled:opacity-50"
      >
        {submitting ? "Saving..." : "Post the log"}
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
