import { Badge } from "@/components/ui/badge";
import { HugeiconsIcon } from "@hugeicons/react";
import { CodeIcon } from "@hugeicons/core-free-icons";

type EditorState = {
  text: string;
  color: string;
  fontSize: number;
  fontWeight: number;
};

type EditorPanelProps = {
  editor: EditorState;
  selected: boolean;
  selectedTag?: string | null;
  onTextChange: (value: string) => void;
  onColorChange: (value: string) => void;
  onFontSizeChange: (value: number) => void;
  onFontWeightChange: (value: number) => void;
};

export type { EditorState, EditorPanelProps };

export default function EditorPanel({
  editor,
  selected,
  selectedTag,
  onTextChange,
  onColorChange,
  onFontSizeChange,
  onFontWeightChange,
}: EditorPanelProps) {
  return (
    <aside className="sticky top-4 rounded-md border border-border bg-background p-4 text-foreground">
      <div className="mb-4 flex items-center justify-between text-sm font-semibold tracking-wide">
        <span>Editor</span>
        {selectedTag ? (
          <Badge
            variant="default"
            className="gap-1.5 bg-blue-600 text-[0.625rem] text-white uppercase tracking-[0.2em] "
          >
            <span data-icon="inline-start" className="flex items-center">
              <HugeiconsIcon
                icon={CodeIcon}
                strokeWidth={2}
                className="size-3"
              />
            </span>
            {selectedTag}
          </Badge>
        ) : null}
      </div>
      <div className="text-xs font-medium uppercase text-muted-foreground">
        Content
      </div>
      <textarea
        value={editor.text}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder={selected ? "Edit text" : "Select an element"}
        rows={4}
        className="mt-2 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-left text-sm"
        disabled={!selected}
      />

      <div className="mt-5 text-xs font-medium uppercase text-muted-foreground">
        Style
      </div>
      <div className="mt-3 grid gap-3">
        <label className="grid gap-2 text-xs">
          Color
          <input
            type="color"
            value={editor.color}
            onChange={(event) => onColorChange(event.target.value)}
            disabled={!selected}
            className="h-9 w-full rounded-md border border-input bg-background"
          />
        </label>

        <label className="grid gap-2 text-xs">
          Font Size
          <div className="grid grid-cols-[1fr_72px] gap-2">
            <input
              type="range"
              min={12}
              max={42}
              value={editor.fontSize}
              onChange={(event) => onFontSizeChange(Number(event.target.value))}
              disabled={!selected}
            />
            <input
              type="number"
              min={12}
              max={42}
              value={editor.fontSize}
              onChange={(event) => onFontSizeChange(Number(event.target.value))}
              disabled={!selected}
              className="rounded-md border border-input bg-background px-2 py-1 text-xs"
            />
          </div>
        </label>

        <label className="grid gap-2 text-xs">
          Font Weight
          <select
            value={editor.fontWeight}
            onChange={(event) => onFontWeightChange(Number(event.target.value))}
            disabled={!selected}
            className="rounded-md border border-input bg-background px-3 py-2 text-xs"
          >
            {[300, 400, 500, 600, 700].map((weight) => (
              <option key={weight} value={weight}>
                {weight}
              </option>
            ))}
          </select>
        </label>
      </div>
    </aside>
  );
}
