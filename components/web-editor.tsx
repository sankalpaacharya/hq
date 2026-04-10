"use client";

import { useRef, useState } from "react";
import EditorPanel, { EditorState } from "./editor-panel";

type WebEditorProps = {
  component: React.ReactNode;
};

const DEFAULT_EDITOR_STATE: EditorState = {
  text: "",
  color: "#111111",
  borderRadius: 0,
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

export default function WebEditor({ component }: WebEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLElement | null>(null);
  const hoveredRef = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState(false);
  const [editor, setEditor] = useState<EditorState>(DEFAULT_EDITOR_STATE);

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
    target.style.outline = "1px solid rgba(56, 189, 248, 0.7)";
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
      }
      selectedRef.current = null;
      setSelected(false);
      setEditor(DEFAULT_EDITOR_STATE);
      return;
    }

    if (selectedRef.current && selectedRef.current !== target) {
      selectedRef.current.style.outline = "";
    }

    selectedRef.current = target;
    const computed = window.getComputedStyle(target);
    const radiusValue = Number.parseInt(computed.borderRadius, 10);

    target.style.outline = "2px solid rgba(14, 116, 144, 0.95)";
    setSelected(true);
    setEditor({
      text: target.textContent ?? "",
      color: toHexColor(computed.color),
      borderRadius: Number.isNaN(radiusValue) ? 0 : radiusValue,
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

  const applyBorderRadius = (value: number) => {
    const target = selectedRef.current;
    if (!target) return;
    target.style.borderRadius = `${value}px`;
    setEditor((prev) => ({ ...prev, borderRadius: value }));
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) 320px",
        gap: 24,
        alignItems: "start",
      }}
    >
      <div
        ref={hostRef}
        onMouseMove={handleMove}
        onMouseLeave={() => clearHover()}
        onClick={handleClick}
        style={{
          position: "relative",
          minHeight: 320,
          borderRadius: 16,
          border: "1px solid rgba(148, 163, 184, 0.35)",
          background: "#0b1020",
          color: "#e2e8f0",
          padding: 24,
          boxShadow: "0 18px 40px rgba(15, 23, 42, 0.08)",
        }}
      >
        {component}
      </div>

      <EditorPanel
        editor={editor}
        selected={selected}
        onTextChange={applyText}
        onColorChange={applyColor}
        onBorderRadiusChange={applyBorderRadius}
      />
    </div>
  );
}
