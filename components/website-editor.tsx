"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  JSXPreview,
  JSXPreviewContent,
  JSXPreviewError,
} from "@/components/ai-elements/jsx-preview";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import EditorPanel, { EditorState } from "@/components/editor-panel";
import { CodeEditor, CodeEditorArea } from "@/components/chatcn/ai/code-editor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import { CodeIcon, EyeIcon } from "@hugeicons/core-free-icons";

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
  <div className="h-full w-full rounded-2xl border border-border/60 bg-background/70 shadow-xl shadow-black/10 backdrop-blur">
    {children}
  </div>
);

type WebsiteEditorSidebarProps = {
  editor: EditorState;
  selected: boolean;
  onTextChange: (value: string) => void;
  onColorChange: (value: string) => void;
  onFontSizeChange: (value: number) => void;
  onFontWeightChange: (value: number) => void;
};

const WebsiteEditorSidebar = ({
  editor,
  selected,
  onTextChange,
  onColorChange,
  onFontSizeChange,
  onFontWeightChange,
}: WebsiteEditorSidebarProps) => (
  <div className="w-80 border-r border-border/60 bg-card/40 p-4">
    <EditorPanel
      editor={editor}
      selected={selected}
      onTextChange={onTextChange}
      onColorChange={onColorChange}
      onFontSizeChange={onFontSizeChange}
      onFontWeightChange={onFontWeightChange}
    />
  </div>
);

type WebsiteEditorPreviewPanelProps = {
  previewContent: React.ReactNode;
  hostRef: React.RefObject<HTMLDivElement>;
  onMouseMove: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave: () => void;
  onClick: React.MouseEventHandler<HTMLDivElement>;
  onSubmit: (message: PromptInputMessage) => void;
  source: string;
  onSourceChange: (value: string) => void;
  editor: EditorState;
  selected: boolean;
  onTextChange: (value: string) => void;
  onColorChange: (value: string) => void;
  onFontSizeChange: (value: number) => void;
  onFontWeightChange: (value: number) => void;
};

const WebsiteEditorPreviewPanel = ({
  previewContent,
  hostRef,
  onMouseMove,
  onMouseLeave,
  onClick,
  onSubmit,
  source,
  onSourceChange,
  editor,
  selected,
  onTextChange,
  onColorChange,
  onFontSizeChange,
  onFontWeightChange,
}: WebsiteEditorPreviewPanelProps) => (
  <div className="flex h-full">
    <WebsiteEditorSidebar
      editor={editor}
      selected={selected}
      onTextChange={onTextChange}
      onColorChange={onColorChange}
      onFontSizeChange={onFontSizeChange}
      onFontWeightChange={onFontWeightChange}
    />
    <div className="relative flex h-full flex-1 flex-col">
      <Tabs defaultValue="preview" className="flex h-full flex-col">
        <div className="border-b border-border/60 px-4 py-3">
          <TabsList
            variant="line"
            className="w-fit gap-1"
          >
            <TabsTrigger
              value="preview"
              className="flex-none gap-1.5 px-2 py-1 text-[11px]"
            >
              <HugeiconsIcon icon={EyeIcon} strokeWidth={2} />
              Preview
            </TabsTrigger>
            <TabsTrigger
              value="code"
              className="flex-none gap-1.5 px-2 py-1 text-[11px]"
            >
              <HugeiconsIcon icon={CodeIcon} strokeWidth={2} />
              Code
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="preview" className="flex-1 overflow-auto p-5">
          <div className="relative flex h-full min-h-[320px] flex-col">
            <div
              ref={hostRef}
              onMouseMove={onMouseMove}
              onMouseLeave={onMouseLeave}
              onClick={onClick}
              className="flex-1 rounded-2xl border border-border/60 bg-card/70 p-5 shadow-inner"
            >
              {previewContent}
            </div>
            <div className="pointer-events-auto mt-4 flex justify-center">
              <PromptInput
                className="w-full max-w-[560px] rounded-2xl border border-border/60 bg-background/90 shadow-lg"
                onSubmit={onSubmit}
              >
                <PromptInputBody>
                  <PromptInputTextarea placeholder="Ask for a change..." />
                </PromptInputBody>
                <PromptInputFooter>
                  <PromptInputTools>
                    <span className="text-xs text-muted-foreground">
                      Enter to send
                    </span>
                  </PromptInputTools>
                  <PromptInputSubmit />
                </PromptInputFooter>
              </PromptInput>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="code" className="flex-1 overflow-hidden p-5">
          <CodeEditor
            value={source}
            onValueChange={onSourceChange}
            language="javascript"
            className="h-full rounded-2xl border border-border/60 bg-card/70"
          >
            <CodeEditorArea height="100%" className="h-full" />
          </CodeEditor>
        </TabsContent>
      </Tabs>
    </div>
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
  const hostRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLElement | null>(null);
  const hoveredRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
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
    setEditor(DEFAULT_EDITOR_STATE);
  }, [source]);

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
      setEditor(DEFAULT_EDITOR_STATE);
      return;
    }

    if (selectedRef.current && selectedRef.current !== target) {
      selectedRef.current.style.outline = "";
      clearSelectedShadow(selectedRef.current);
    }

    selectedRef.current = target;
    const computed = window.getComputedStyle(target);
    const sizeValue = Number.parseFloat(computed.fontSize);
    const weightValue = Number.parseInt(computed.fontWeight, 10);

    target.style.outline = SELECTED_OUTLINE;
    storeSelectedShadow(target);
    target.style.boxShadow = SELECTED_SHADOW;
    setSelected(true);
    setEditor({
      text: target.textContent ?? "",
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
          onTextChange={applyText}
          onColorChange={applyColor}
          onFontSizeChange={applyFontSize}
          onFontWeightChange={applyFontWeight}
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
