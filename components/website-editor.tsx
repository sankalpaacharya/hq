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

function toHexColor(value: string): string {
  if (value.startsWith("#")) {
    return value;
  }

  const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) {
    return "#111111";
  }

  const [r, g, b] = match.slice(1, 4).map((part) => {
    const parsed = Number.parseInt(part, 10);
    return Number.isNaN(parsed) ? 17 : parsed;
  });

  return `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

const normalizeTextContent = (value: string) =>
  value.replace(/\s+/g, " ").trim();

const PROMPT_TEXTAREA_ID = "website-editor-prompt";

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

type WebsiteEditorPanelsProps = {
  children: React.ReactNode;
};

const WebsiteEditorPanels = ({ children }: WebsiteEditorPanelsProps) => (
  <div className="h-full w-full rounded-2xl border border-border/60 bg-background shadow-xl shadow-black/10">
    {children}
  </div>
);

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

  useEffect(() => {
    if (!onSave) return;
    const handle = window.setTimeout(() => {
      onSave?.(source);
    }, AUTOSAVE_DELAY_MS);

    return () => window.clearTimeout(handle);
  }, [onSave, source]);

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

    if (!host || !target || !host.contains(target)) {
      return;
    }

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

  const applyText = (value: string) => {
    const target = selectedRef.current;
    if (!target) return;
    target.textContent = value;
    setEditor((prev) => ({ ...prev, text: value }));
  };

  const applyColor = (value: string) => {
    const target = selectedRef.current;
    if (!target) return;
    target.style.color = value;
    setEditor((prev) => ({ ...prev, color: value }));
  };

  const applyFontSize = (value: number) => {
    const target = selectedRef.current;
    if (!target) return;
    target.style.fontSize = `${value}px`;
    setEditor((prev) => ({ ...prev, fontSize: value }));
  };

  const applyFontWeight = (value: number) => {
    const target = selectedRef.current;
    if (!target) return;
    target.style.fontWeight = `${value}`;
    setEditor((prev) => ({ ...prev, fontWeight: value }));
  };

  const handlePromptSubmit = useCallback(({ text }: PromptInputMessage) => {
    const trimmed = text.trim();
    if (!trimmed) return;
  }, []);

  const handleSaveChanges = useCallback(() => {
    onSave?.(source);
  }, [onSave, source]);

  const handleGeneratePrompt = useCallback(() => {
    const textarea = document.getElementById(
      PROMPT_TEXTAREA_ID,
    ) as HTMLTextAreaElement | null;
    if (!textarea) return;
    textarea.scrollIntoView({ behavior: "smooth", block: "center" });
    textarea.focus();
  }, []);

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
          onGeneratePrompt={handleGeneratePrompt}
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
