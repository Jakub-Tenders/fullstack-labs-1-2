"use client"; // A click handler: it runs in the browser

import { useRouter } from "next/navigation";
import { useState } from "react";

// DELETE /api/problems/[slug], then go back to the list
export function DeleteProblemButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/problems/${slug}`, { method: "DELETE" });
      // 204 has no body: do not call res.json() on it
      if (res.status === 204) {
        router.push("/problems");
        router.refresh();
        return;
      }
      setError((await res.json())?.error?.message ?? "The problem could not be deleted.");
    } catch {
      setError("Could not reach the server. Check your connection.");
    }
    setPending(false);
  }

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        className="rounded border border-red-700 px-4 py-2 font-semibold text-red-700 disabled:opacity-50"
      >
        {pending ? "Deleting..." : "Delete this problem"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
