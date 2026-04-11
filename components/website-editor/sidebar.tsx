"use client";

import EditorPanel, { EditorState } from "@/components/editor-panel";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

export type WebsiteEditorSidebarProps = {
  editor: EditorState;
  selected: boolean;
  selectedTag: string | null;
  onTextChange: (value: string) => void;
  onColorChange: (value: string) => void;
  onFontSizeChange: (value: number) => void;
  onFontWeightChange: (value: number) => void;
  onSaveChanges: () => void;
  onGeneratePrompt: () => void;
};

export function WebsiteEditorSidebar({
  editor,
  selected,
  selectedTag,
  onTextChange,
  onColorChange,
  onFontSizeChange,
  onFontWeightChange,
  onSaveChanges,
  onGeneratePrompt,
}: WebsiteEditorSidebarProps) {
  return (
    <div className="flex h-full w-80 flex-col border-r border-border/60 bg-background p-4">
      <div className="flex-1">
        <EditorPanel
          editor={editor}
          selected={selected}
          selectedTag={selectedTag}
          onTextChange={onTextChange}
          onColorChange={onColorChange}
          onFontSizeChange={onFontSizeChange}
          onFontWeightChange={onFontWeightChange}
        />
      </div>
      <div className="mt-4 grid gap-2">
        <Button
          className="w-full justify-between"
          onClick={onSaveChanges}
          type="button"
        >
          <span className="flex items-center gap-2">
            <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
            Save changes
          </span>
        </Button>
        {/* <Button
          className="w-full justify-between"
          variant="outline"
          onClick={onGeneratePrompt}
          type="button"
        >
          <span className="flex items-center gap-2">
            <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2} />
            Generate prompt
          </span>
        </Button> */}
      </div>
    </div>
  );
}
