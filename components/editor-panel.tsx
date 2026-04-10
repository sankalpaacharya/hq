type EditorState = {
  text: string;
  color: string;
  borderRadius: number;
};

type EditorPanelProps = {
  editor: EditorState;
  selected: boolean;
  onTextChange: (value: string) => void;
  onColorChange: (value: string) => void;
  onBorderRadiusChange: (value: number) => void;
};

export type { EditorState, EditorPanelProps };

export default function EditorPanel({
  editor,
  selected,
  onTextChange,
  onColorChange,
  onBorderRadiusChange,
}: EditorPanelProps) {
  return (
    <aside
      style={{
        position: "sticky",
        top: 24,
        borderRadius: 18,
        background: "#0f172a",
        color: "#e2e8f0",
        padding: 20,
        boxShadow: "0 18px 35px rgba(15, 23, 42, 0.25)",
        border: "1px solid rgba(148, 163, 184, 0.18)",
      }}
    >
      <div
        style={{ marginBottom: 16, fontWeight: 600, letterSpacing: "0.02em" }}
      >
        Editor
      </div>
      <div
        style={{ fontSize: 12, textTransform: "uppercase", color: "#94a3b8" }}
      >
        Content
      </div>
      <textarea
        value={editor.text}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder={selected ? "Edit text" : "Select an element"}
        rows={4}
        style={{
          marginTop: 8,
          width: "100%",
          borderRadius: 12,
          border: "1px solid rgba(148, 163, 184, 0.2)",
          padding: 10,
          background: "#111827",
          color: "#e2e8f0",
          resize: "vertical",
          fontSize: 14,
        }}
        disabled={!selected}
      />

      <div
        style={{
          marginTop: 18,
          fontSize: 12,
          textTransform: "uppercase",
          color: "#94a3b8",
        }}
      >
        Style
      </div>
      <div style={{ display: "grid", gap: 12, marginTop: 10 }}>
        <label style={{ display: "grid", gap: 6, fontSize: 12 }}>
          Color
          <input
            type="color"
            value={editor.color}
            onChange={(event) => onColorChange(event.target.value)}
            disabled={!selected}
            style={{
              width: "100%",
              height: 38,
              borderRadius: 10,
              border: "1px solid rgba(148, 163, 184, 0.3)",
              background: "#111827",
            }}
          />
        </label>

        <label style={{ display: "grid", gap: 6, fontSize: 12 }}>
          Border Radius
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 60px", gap: 8 }}
          >
            <input
              type="range"
              min={0}
              max={48}
              value={editor.borderRadius}
              onChange={(event) =>
                onBorderRadiusChange(Number(event.target.value))
              }
              disabled={!selected}
            />
            <input
              type="number"
              min={0}
              max={48}
              value={editor.borderRadius}
              onChange={(event) =>
                onBorderRadiusChange(Number(event.target.value))
              }
              disabled={!selected}
              style={{
                borderRadius: 10,
                border: "1px solid rgba(148, 163, 184, 0.3)",
                background: "#111827",
                color: "#e2e8f0",
                padding: "6px 8px",
              }}
            />
          </div>
        </label>
      </div>
    </aside>
  );
}
