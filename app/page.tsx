"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { CodeIcon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

const PLACEHOLDER_JSX = `<section className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 text-white">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">
        Launch kit
      </p>
      <h2 className="text-2xl font-semibold">Orbit analytics</h2>
    </div>
    <span className="rounded-full border border-emerald-200/40 px-3 py-1 text-xs">
      Live preview
    </span>
  </div>
  <p className="text-sm text-white/70">
    Track campaign lift, compare cohorts, and highlight the segments that
    matter most to your next rollout.
  </p>
  <div className="flex flex-wrap gap-2">
    <button className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950">
      Generate report
    </button>
    <button className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80">
      View changelog
    </button>
  </div>
</section>`;

export default function LandingPage() {
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleCreate = useCallback(async () => {
    const code = source.trim();
    if (!code) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/components", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: code }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create component");
      }

      const data = await res.json();
      router.push(`/edit/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }, [source, router]);

  const handlePasteExample = useCallback(() => {
    setSource(PLACEHOLDER_JSX);
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-foreground">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card px-4 py-1.5 text-xs text-muted-foreground">
            <HugeiconsIcon icon={CodeIcon} strokeWidth={2} className="size-3.5" />
            Visual Component Editor
          </div>
          <h1 className="text-4xl font-bold tracking-tight">
            Paste. Edit. <span className="text-emerald-400">Ship.</span>
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            Paste any JSX component and visually edit its text, colors, and
            typography — no code edits needed.
          </p>
        </div>

        {/* Code input area */}
        <div className="rounded-2xl border border-border/60 bg-card shadow-xl shadow-black/10">
          <div className="flex items-center justify-between border-b border-border/40 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
            </div>
            <span className="text-xs text-muted-foreground">JSX</span>
          </div>
          <textarea
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Paste your JSX component here..."
            rows={14}
            spellCheck={false}
            className="w-full resize-none bg-transparent px-5 py-4 font-mono text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePasteExample}
            className="rounded-lg border border-border/60 px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          >
            Try an example
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={loading || !source.trim()}
            className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create component"}
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2.5} className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
