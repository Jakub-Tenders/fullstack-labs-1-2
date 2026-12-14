"use client"; // State and a click handler: it runs in the browser

import { useRouter } from "next/navigation";
import { useState } from "react";

// POST /api/problems/[slug]/sends, then refresh the page to show the new count
export function SendButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/problems/${slug}/sends`, { method: "POST" });
      if (res.status === 201) router.refresh();
      else setError((await res.json())?.error?.message ?? "The send could not be saved.");
    } catch {
      setError("Could not reach the server. Check your connection.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={send}
        disabled={pending}
        className="rounded border px-4 py-2 font-semibold disabled:opacity-50"
      >
        {pending ? "Saving..." : "I sent it"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
