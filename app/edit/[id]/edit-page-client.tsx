"use client";

import WebsiteEditor from "@/components/website-editor";
import { useCallback, useRef, useState } from "react";

type EditPageClientProps = {
    id: string;
    initialSource: string;
};

export function EditPageClient({ id, initialSource }: EditPageClientProps) {
    const [saveStatus, setSaveStatus] = useState<
        "idle" | "saving" | "saved" | "error"
    >("idle");
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleSave = useCallback(
        async (source: string) => {
            setSaveStatus("saving");

            try {
                const res = await fetch(`/api/components/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ source }),
                });

                if (!res.ok) {
                    throw new Error("Save failed");
                }

                setSaveStatus("saved");

                if (timerRef.current) clearTimeout(timerRef.current);
                timerRef.current = setTimeout(() => setSaveStatus("idle"), 2000);
            } catch {
                setSaveStatus("error");
                if (timerRef.current) clearTimeout(timerRef.current);
                timerRef.current = setTimeout(() => setSaveStatus("idle"), 3000);
            }
        },
        [id],
    );

    return (
        <main className="relative h-screen w-screen bg-background text-foreground">
            {/* Save status indicator */}
            <div className="absolute right-4 top-4 z-50">
                {saveStatus === "saving" && (
                    <span className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs text-muted-foreground shadow-sm border border-border/60">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-yellow-400" />
                        Saving...
                    </span>
                )}
                {saveStatus === "saved" && (
                    <span className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs text-emerald-400 shadow-sm border border-border/60">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Saved
                    </span>
                )}
                {saveStatus === "error" && (
                    <span className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs text-red-400 shadow-sm border border-border/60">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                        Save failed
                    </span>
                )}
            </div>

            <div className="h-full w-full">
                <WebsiteEditor initialCode={initialSource} onSave={handleSave} />
            </div>
        </main>
    );
}
