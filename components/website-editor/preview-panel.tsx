"use client";

// import {
//   PromptInput,
//   PromptInputBody,
//   PromptInputFooter,
//   PromptInputSubmit,
//   PromptInputTextarea,
//   PromptInputTools,
//   type PromptInputMessage,
// } from "@/components/ai-elements/prompt-input";
import { CodeEditor, CodeEditorArea } from "@/components/chatcn/ai/code-editor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import { CodeIcon, Cursor01Icon, EyeIcon } from "@hugeicons/core-free-icons";
import type { EditorState } from "@/components/editor-panel";
import { WebsiteEditorSidebar } from "@/components/website-editor/sidebar";

const PROMPT_TEXTAREA_ID = "website-editor-prompt";

export type WebsiteEditorPreviewPanelProps = {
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
  selectedTag: string | null;
  onTextChange: (value: string) => void;
  onColorChange: (value: string) => void;
  onFontSizeChange: (value: number) => void;
  onFontWeightChange: (value: number) => void;
  onSaveChanges: () => void;
  onGeneratePrompt: () => void;
  activeTab: string;
  onTabChange: (value: string) => void;
  selectionEnabled: boolean;
  onSelectionToggle: () => void;
};

export function WebsiteEditorPreviewPanel({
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
  selectedTag,
  onTextChange,
  onColorChange,
  onFontSizeChange,
  onFontWeightChange,
  onSaveChanges,
  onGeneratePrompt,
  activeTab,
  onTabChange,
  selectionEnabled,
  onSelectionToggle,
}: WebsiteEditorPreviewPanelProps) {
  return (
    <div className="flex h-full">
      <WebsiteEditorSidebar
        editor={editor}
        selected={selected}
        selectedTag={selectedTag}
        onTextChange={onTextChange}
        onColorChange={onColorChange}
        onFontSizeChange={onFontSizeChange}
        onFontWeightChange={onFontWeightChange}
        onSaveChanges={onSaveChanges}
        onGeneratePrompt={onGeneratePrompt}
      />
      <div className="relative flex h-full flex-1 flex-col">
        <Tabs
          value={activeTab}
          onValueChange={onTabChange}
          className="flex h-full flex-col"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border/60 bg-background px-3 py-2">
            <div className="flex items-center gap-2">
              <TabsList variant="line" className="w-fit gap-1">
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
              <Button
                size="icon-sm"
                variant="secondary"
                type="button"
                aria-pressed={selectionEnabled}
                onClick={onSelectionToggle}
                className={cn(
                  "h-7 w-7",
                  selectionEnabled &&
                    "border-blue-400/50 bg-blue-600 text-blue-100 hover:bg-blue-700",
                )}
              >
                <HugeiconsIcon
                  icon={Cursor01Icon}
                  strokeWidth={2}
                  className="size-3.5"
                />
              </Button>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
            </div>
          </div>
          <TabsContent value="preview" className="flex-1 overflow-auto p-5">
            <div className="relative flex h-full min-h-[320px] flex-col">
              <div
                ref={hostRef}
                onMouseMove={onMouseMove}
                onMouseLeave={onMouseLeave}
                onClick={onClick}
                className="flex-1 rounded-2xl bg-background p-5"
              >
                {previewContent}
              </div>
              {/* <div className="pointer-events-auto mt-4 flex justify-center">
                <PromptInput
                  className="w-full max-w-[560px] rounded-2xl border border-border/60 bg-background shadow-lg"
                  onSubmit={onSubmit}
                >
                  <PromptInputBody>
                    <PromptInputTextarea
                      id={PROMPT_TEXTAREA_ID}
                      placeholder="Ask for a change..."
                    />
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
              </div> */}
            </div>
          </TabsContent>
          <TabsContent value="code" className="flex-1 overflow-hidden p-5">
            <CodeEditor
              value={source}
              onValueChange={onSourceChange}
              language="javascript"
              theme="github-dark"
              className="h-full rounded-2xl bg-background"
            >
              <CodeEditorArea height="100%" className="h-full" />
            </CodeEditor>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
