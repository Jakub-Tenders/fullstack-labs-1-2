"use client"; // A click handler: it runs in the browser

import { useRouter } from "next/navigation";
import { useState } from "react";

// DELETE /api/problems/[slug]/logs/[logId], then refresh the page
export function DeleteLogButton({ slug, logId }: { slug: string; logId: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/problems/${slug}/logs/${logId}`, { method: "DELETE" });
      // 204 has no body: do not call res.json() on it
      if (res.status === 204) router.refresh();
      else setError((await res.json())?.error?.message ?? "The log could not be deleted.");
    } catch {
      setError("Could not reach the server.");
    }
    setPending(false);
  }

  return (
    <>
      <button type="button" onClick={remove} disabled={pending} className="text-sm underline disabled:opacity-50">
        {pending ? "Deleting..." : "Delete"}
      </button>
      {error && (
        <span role="alert" className="ml-2 text-sm text-red-700">
          {error}
        </span>
      )}
    </>
  );
}
