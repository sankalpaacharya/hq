"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  JSXPreview,
  JSXPreviewContent,
  JSXPreviewError,
} from "@/components/ai-elements/jsx-preview";
import type { PromptInputMessage } from "@/components/ai-elements/prompt-input";
import { EditorState } from "@/components/editor-panel";
import { WebsiteEditorPreviewPanel } from "@/components/website-editor/preview-panel";
import { WebsiteEditorSidebar } from "@/components/website-editor/sidebar";
import { cn } from "@/lib/utils";

const DEFAULT_SOURCE = `<section className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 text-white">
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

const AUTOSAVE_DELAY_MS = 900;
const HOVER_OUTLINE = "1px solid hsl(213 94% 62%)";
const SELECTED_OUTLINE = "2px solid hsl(213 94% 62%)";
const SELECTED_SHADOW =
  "0 0 0 3px hsl(213 94% 62% / 0.2), inset 0 0 0 1px hsl(213 94% 62% / 0.6)";

const DEFAULT_EDITOR_STATE: EditorState = {
  text: "",
  color: "#111111",
  fontSize: 16,
  fontWeight: 400,
};

// ─── Tailwind class maps ──────────────────────────────────────────────────────

const FONT_SIZE_MAP: [number, string][] = [
  [12, "text-xs"],
  [14, "text-sm"],
  [16, "text-base"],
  [18, "text-lg"],
  [20, "text-xl"],
  [24, "text-2xl"],
  [30, "text-3xl"],
  [36, "text-4xl"],
  [42, "text-5xl"],
];

const FONT_WEIGHT_MAP: Record<number, string> = {
  300: "font-light",
  400: "font-normal",
  500: "font-medium",
  600: "font-semibold",
  700: "font-bold",
};

const TAILWIND_COLOR_PREFIXES = [
  "text-white",
  "text-black",
  "text-gray",
  "text-red",
  "text-orange",
  "text-amber",
  "text-yellow",
  "text-lime",
  "text-green",
  "text-emerald",
  "text-teal",
  "text-cyan",
  "text-sky",
  "text-blue",
  "text-indigo",
  "text-violet",
  "text-purple",
  "text-fuchsia",
  "text-pink",
  "text-rose",
  "text-slate",
  "text-zinc",
  "text-neutral",
  "text-stone",
  "text-foreground",
  "text-muted-foreground",
  "text-primary",
  "text-secondary",
  "text-destructive",
];

const TAILWIND_FONT_SIZE_CLASSES = FONT_SIZE_MAP.map(([, cls]) => cls);
const TAILWIND_FONT_WEIGHT_CLASSES = Object.values(FONT_WEIGHT_MAP);

function nearestFontSizeClass(px: number): string {
  let closest = FONT_SIZE_MAP[0];
  for (const entry of FONT_SIZE_MAP) {
    if (Math.abs(entry[0] - px) < Math.abs(closest[0] - px)) {
      closest = entry;
    }
  }
  return closest[1];
}

// Maps common hex values to Tailwind classes.
// For colors outside this map we fall back to inline style — unavoidable
// without a full color distance library, but covers all standard Tailwind picks.
const HEX_TO_TAILWIND: Record<string, string> = {
  "#ffffff": "text-white",
  "#000000": "text-black",
  "#f8fafc": "text-slate-50",
  "#0f172a": "text-slate-900",
  "#f1f5f9": "text-slate-100",
  "#1e293b": "text-slate-800",
  "#ef4444": "text-red-500",
  "#dc2626": "text-red-600",
  "#f97316": "text-orange-500",
  "#ea580c": "text-orange-600",
  "#eab308": "text-yellow-500",
  "#ca8a04": "text-yellow-600",
  "#22c55e": "text-green-500",
  "#16a34a": "text-green-600",
  "#10b981": "text-emerald-500",
  "#059669": "text-emerald-600",
  "#06b6d4": "text-cyan-500",
  "#0891b2": "text-cyan-600",
  "#3b82f6": "text-blue-500",
  "#2563eb": "text-blue-600",
  "#6366f1": "text-indigo-500",
  "#4f46e5": "text-indigo-600",
  "#8b5cf6": "text-violet-500",
  "#7c3aed": "text-violet-600",
  "#a855f7": "text-purple-500",
  "#9333ea": "text-purple-600",
  "#ec4899": "text-pink-500",
  "#db2777": "text-pink-600",
  "#6b7280": "text-gray-500",
  "#4b5563": "text-gray-600",
  "#111827": "text-gray-900",
  "#f9fafb": "text-gray-50",
};

function removeTailwindClasses(classList: DOMTokenList, prefixes: string[]) {
  const toRemove: string[] = [];
  classList.forEach((cls) => {
    if (
      prefixes.some((prefix) => cls === prefix || cls.startsWith(`${prefix}-`))
    ) {
      toRemove.push(cls);
    }
  });
  toRemove.forEach((cls) => classList.remove(cls));
}

function removeExactClasses(classList: DOMTokenList, classes: string[]) {
  classes.forEach((cls) => classList.remove(cls));
}

// ─── Color helpers ────────────────────────────────────────────────────────────

function toHexColor(value: string): string {
  if (value.startsWith("#")) return value;
  const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return "#111111";
  const [r, g, b] = match.slice(1, 4).map((p) => {
    const n = Number.parseInt(p, 10);
    return Number.isNaN(n) ? 17 : n;
  });
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

const normalizeTextContent = (value: string) =>
  value.replace(/\s+/g, " ").trim();

const storeSelectedShadow = (target: HTMLElement) => {
  if (target.dataset.prevSelectedShadow === undefined) {
    target.dataset.prevSelectedShadow = target.style.boxShadow;
  }
};

const clearSelectedShadow = (target: HTMLElement) => {
  if (target.dataset.prevSelectedShadow !== undefined) {
    target.style.boxShadow = target.dataset.prevSelectedShadow ?? "";
    delete target.dataset.prevSelectedShadow;
  } else {
    target.style.boxShadow = "";
  }
};

// ─── Types ────────────────────────────────────────────────────────────────────

export type WebsiteEditorProps = {
  initialCode?: string;
  onSave?: (source: string) => void;
  className?: string;
};

type WebsiteEditorShellProps = {
  className?: string;
  children: React.ReactNode;
};

const WebsiteEditorShell = ({
  className,
  children,
}: WebsiteEditorShellProps) => (
  <section
    className={cn(
      "relative h-full w-full overflow-hidden bg-background text-foreground",
      className,
    )}
  >
    <div className="relative h-full w-full p-4 md:p-6">{children}</div>
  </section>
);

type WebsiteEditorPanelsProps = { children: React.ReactNode };

const WebsiteEditorPanels = ({ children }: WebsiteEditorPanelsProps) => (
  <div className="h-full w-full rounded-2xl border border-border/60 bg-background shadow-xl shadow-black/10">
    {children}
  </div>
);

// ─── Root ─────────────────────────────────────────────────────────────────────

function WebsiteEditorRoot({
  initialCode = DEFAULT_SOURCE,
  onSave,
  className,
}: WebsiteEditorProps) {
  const [source, setSource] = useState(initialCode);
  const [selected, setSelected] = useState(false);
  const [editor, setEditor] = useState<EditorState>(DEFAULT_EDITOR_STATE);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("preview");
  const [selectionEnabled, setSelectionEnabled] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLElement | null>(null);
  const hoveredRef = useRef<HTMLElement | null>(null);

  // ── Serialize DOM → source ───────────────────────────────────────────────
  // Clones the host, strips selection UI artifacts (outline/shadow),
  // then updates source state so the autosave debounce fires.
  const serializeHostToSource = useCallback(() => {
    const host = hostRef.current;
    if (!host) return;
    const clone = host.cloneNode(true) as HTMLElement;
    clone.querySelectorAll<HTMLElement>("*").forEach((el) => {
      el.style.outline = "";
      el.style.boxShadow = el.dataset.prevSelectedShadow ?? "";
      delete el.dataset.prevSelectedShadow;
    });
    setSource(clone.innerHTML);
  }, []);

  const resetSelection = useCallback(() => {
    if (selectedRef.current) {
      selectedRef.current.style.outline = "";
      clearSelectedShadow(selectedRef.current);
    }
    if (hoveredRef.current) {
      hoveredRef.current.style.outline = "";
    }
    selectedRef.current = null;
    hoveredRef.current = null;
    setSelected(false);
    setSelectedTag(null);
    setEditor(DEFAULT_EDITOR_STATE);
  }, []);

  useEffect(() => {
    resetSelection();
  }, [resetSelection, source]);

  // ── Autosave ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!onSave) return;
    const handle = window.setTimeout(() => {
      onSave?.(source);
    }, AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(handle);
  }, [onSave, source]);

  // ── Preview ───────────────────────────────────────────────────────────────
  const previewContent = useMemo(() => {
    if (!source.trim()) {
      return (
        <div className="rounded-md border border-border bg-card p-6 text-sm text-muted-foreground">
          Paste JSX markup to see the preview.
        </div>
      );
    }
    return (
      <JSXPreview jsx={source}>
        <JSXPreviewError className="mb-3" />
        <JSXPreviewContent className="grid gap-3" />
      </JSXPreview>
    );
  }, [source]);

  // ── Hover / click ─────────────────────────────────────────────────────────

  const clearHover = (force = false) => {
    const hovered = hoveredRef.current;
    if (!hovered) return;
    if (force || hovered !== selectedRef.current) {
      hovered.style.outline = "";
    }
    hoveredRef.current = null;
  };

  const handleMove: React.MouseEventHandler<HTMLDivElement> = (event) => {
    if (!selectionEnabled) return;
    const host = hostRef.current;
    const target = event.target as HTMLElement | null;
    if (!host || !target || !host.contains(target) || target === host) {
      clearHover();
      return;
    }
    if (target === selectedRef.current) {
      clearHover();
      return;
    }
    if (hoveredRef.current && hoveredRef.current !== target) {
      hoveredRef.current.style.outline = "";
    }
    hoveredRef.current = target;
    target.style.outline = HOVER_OUTLINE;
  };

  const handleClick: React.MouseEventHandler<HTMLDivElement> = (event) => {
    if (!selectionEnabled) return;
    clearHover(true);
    const host = hostRef.current;
    const target = event.target as HTMLElement | null;
    if (!host || !target || !host.contains(target)) return;

    if (target === host) {
      if (selectedRef.current) {
        selectedRef.current.style.outline = "";
        clearSelectedShadow(selectedRef.current);
      }
      selectedRef.current = null;
      setSelected(false);
      setSelectedTag(null);
      setEditor(DEFAULT_EDITOR_STATE);
      return;
    }

    if (selectedRef.current && selectedRef.current !== target) {
      selectedRef.current.style.outline = "";
      clearSelectedShadow(selectedRef.current);
    }

    selectedRef.current = target;
    setSelectedTag(target.tagName.toLowerCase());
    const computed = window.getComputedStyle(target);
    const sizeValue = Number.parseFloat(computed.fontSize);
    const weightValue = Number.parseInt(computed.fontWeight, 10);

    target.style.outline = SELECTED_OUTLINE;
    storeSelectedShadow(target);
    target.style.boxShadow = SELECTED_SHADOW;
    setSelected(true);
    setEditor({
      text: normalizeTextContent(target.textContent ?? ""),
      color: toHexColor(computed.color),
      fontSize: Number.isNaN(sizeValue) ? 16 : sizeValue,
      fontWeight: Number.isNaN(weightValue) ? 400 : weightValue,
    });
  };

  // ── Apply functions — swap Tailwind classes, then serialize ───────────────

  const applyText = (value: string) => {
    const target = selectedRef.current;
    if (!target) return;
    target.textContent = value;
    setEditor((prev) => ({ ...prev, text: value }));
    // serializeHostToSource();
  };

  const applyColor = (value: string) => {
    const target = selectedRef.current;
    if (!target) return;

    const twClass = HEX_TO_TAILWIND[value.toLowerCase()];

    // Always remove existing Tailwind color classes first
    removeTailwindClasses(target.classList, TAILWIND_COLOR_PREFIXES);

    if (twClass) {
      // Clean Tailwind class — also clear any leftover inline style
      target.classList.add(twClass);
      target.style.color = "";
    } else {
      // No matching Tailwind class — use inline style as fallback
      // This keeps it working for arbitrary hex picks
      target.style.color = value;
    }

    setEditor((prev) => ({ ...prev, color: value }));
    // serializeHostToSource();
  };

  const applyFontSize = (value: number) => {
    const target = selectedRef.current;
    if (!target) return;

    removeExactClasses(target.classList, TAILWIND_FONT_SIZE_CLASSES);
    target.classList.add(nearestFontSizeClass(value));
    target.style.fontSize = "";

    setEditor((prev) => ({ ...prev, fontSize: value }));
    // serializeHostToSource();
  };

  const applyFontWeight = (value: number) => {
    const target = selectedRef.current;
    if (!target) return;

    removeExactClasses(target.classList, TAILWIND_FONT_WEIGHT_CLASSES);
    target.classList.add(FONT_WEIGHT_MAP[value] ?? "font-normal");
    target.style.fontWeight = "";

    setEditor((prev) => ({ ...prev, fontWeight: value }));
    // serializeHostToSource();
  };

  // ── Other handlers ────────────────────────────────────────────────────────

  const handlePromptSubmit = useCallback(({ text }: PromptInputMessage) => {
    const trimmed = text.trim();
    if (!trimmed) return;
  }, []);

  const handleSaveChanges = useCallback(() => {
    const host = hostRef.current;
    if (!host) return;

    // Strip selection UI artifacts before serializing
    const clone = host.cloneNode(true) as HTMLElement;
    clone.querySelectorAll<HTMLElement>("*").forEach((el) => {
      el.style.outline = "";
      el.style.boxShadow = el.dataset.prevSelectedShadow ?? "";
      delete (el.dataset as DOMStringMap).prevSelectedShadow;
    });

    const serialized = clone.innerHTML;
    setSource(serialized); // update source state
    onSave?.(serialized); // send to Supabase
  }, [onSave]);

  const handleSelectionToggle = useCallback(() => {
    setSelectionEnabled((prev) => {
      const next = !prev;
      if (next) {
        setActiveTab("preview");
      } else {
        resetSelection();
      }
      return next;
    });
  }, [resetSelection]);

  return (
    <WebsiteEditorShell className={className}>
      <WebsiteEditorPanels>
        <WebsiteEditorPreviewPanel
          previewContent={previewContent}
          hostRef={hostRef}
          onMouseMove={handleMove}
          onMouseLeave={() => clearHover()}
          onClick={handleClick}
          onSubmit={handlePromptSubmit}
          source={source}
          onSourceChange={setSource}
          editor={editor}
          selected={selected}
          selectedTag={selectedTag}
          onTextChange={applyText}
          onColorChange={applyColor}
          onFontSizeChange={applyFontSize}
          onFontWeightChange={applyFontWeight}
          onSaveChanges={handleSaveChanges}
          onGeneratePrompt={() => {}}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          selectionEnabled={selectionEnabled}
          onSelectionToggle={handleSelectionToggle}
        />
      </WebsiteEditorPanels>
    </WebsiteEditorShell>
  );
}

const WebsiteEditor = Object.assign(WebsiteEditorRoot, {
  Shell: WebsiteEditorShell,
  Panels: WebsiteEditorPanels,
  PreviewPanel: WebsiteEditorPreviewPanel,
  Sidebar: WebsiteEditorSidebar,
});

export default WebsiteEditor;
