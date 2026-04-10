"use client";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Editor, { EditorProps, Monaco } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const ACTION_ANIMATION = {
  whileHover: { opacity: 0.85 },
  whileTap: { scale: 0.98 },
  transition: { duration: 0.15 },
};

export const SPINNER_ANIMATION = {
  animate: { rotate: 360 },
  transition: { duration: 1.5, repeat: Infinity, ease: "linear" as const },
};

export const PULSE_ANIMATION = {
  animate: { opacity: [1, 0.5, 1] },
  transition: { duration: 2, repeat: Infinity },
};

const GITHUB_DARK_THEME = "github-dark";
let githubDarkThemeRegistered = false;

const registerGithubDarkTheme = (monaco: Monaco) => {
  if (githubDarkThemeRegistered) return;

  monaco.editor.defineTheme(GITHUB_DARK_THEME, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "8b949e", fontStyle: "italic" },
      { token: "keyword", foreground: "ff7b72" },
      { token: "string", foreground: "a5d6ff" },
      { token: "number", foreground: "d2a8ff" },
      { token: "type.identifier", foreground: "7ee787" },
      { token: "identifier", foreground: "c9d1d9" },
    ],
    colors: {
      "editor.background": "#0d1117",
      "editor.foreground": "#c9d1d9",
      "editorLineNumber.foreground": "#30363d",
      "editorLineNumber.activeForeground": "#8b949e",
      "editorCursor.foreground": "#c9d1d9",
      "editor.selectionBackground": "#264f78",
      "editor.inactiveSelectionBackground": "#1f2a3a",
      "editor.lineHighlightBackground": "#161b22",
      "editorIndentGuide.background": "#21262d",
      "editorIndentGuide.activeBackground": "#30363d",
    },
  });

  githubDarkThemeRegistered = true;
};

export type Language = { value: string; label: string; icon?: string };

const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";
export const DEFAULT_LANGUAGES: Language[] = [
  {
    value: "python",
    label: "Python",
    icon: `${DEVICON}/python/python-original.svg`,
  },
  {
    value: "javascript",
    label: "JavaScript",
    icon: `${DEVICON}/javascript/javascript-original.svg`,
  },
  {
    value: "typescript",
    label: "TypeScript",
    icon: `${DEVICON}/typescript/typescript-original.svg`,
  },
  { value: "java", label: "Java", icon: `${DEVICON}/java/java-original.svg` },
  {
    value: "cpp",
    label: "C++",
    icon: `${DEVICON}/cplusplus/cplusplus-original.svg`,
  },
  { value: "c", label: "C", icon: `${DEVICON}/c/c-original.svg` },
  { value: "go", label: "Go", icon: `${DEVICON}/go/go-original.svg` },
  { value: "rust", label: "Rust", icon: `${DEVICON}/rust/rust-original.svg` },
  {
    value: "swift",
    label: "Swift",
    icon: `${DEVICON}/swift/swift-original.svg`,
  },
  {
    value: "kotlin",
    label: "Kotlin",
    icon: `${DEVICON}/kotlin/kotlin-original.svg`,
  },
];

type CodeEditorContextType = {
  value: string;
  language: string;
  theme: string;
  languages: Language[];
  cursorLine: number;
  cursorColumn: number;
  disabled?: boolean;
  setValue: (v: string) => void;
  setLanguage: (l: string) => void;
  setCursorPosition: (line: number, col: number) => void;
  editorRef: React.RefObject<editor.IStandaloneCodeEditor | null>;
};

const CodeEditorContext = createContext<CodeEditorContextType | null>(null);

export function useCodeEditor() {
  const ctx = useContext(CodeEditorContext);
  if (!ctx) throw Error("Must be used within CodeEditor");
  return ctx;
}

export type CodeEditorHeaderProps = {
  children?: React.ReactNode;
  className?: string;
  showLanguageSelector?: boolean;
};

export function CodeEditorHeader({
  children,
  className,
  showLanguageSelector = true,
}: CodeEditorHeaderProps) {
  const { language, setLanguage, languages } = useCodeEditor();
  const lang = languages.find((l) => l.value === language);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-secondary/50 border-b border-border",
        className,
      )}
    >
      {showLanguageSelector && (
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-30 sm:w-40 h-8 text-xs sm:text-sm font-medium bg-background border-border hover:bg-accent transition-colors">
            <span className="flex items-center gap-2">
              {lang?.icon && <img src={lang.icon} alt="" className="w-4 h-4" />}
              <span>{lang?.label || language}</span>
            </span>
          </SelectTrigger>
          <SelectContent>
            {languages.map((l) => (
              <SelectItem key={l.value} value={l.value} className="text-sm">
                <span className="flex items-center gap-2">
                  {l.icon && <img src={l.icon} alt="" className="w-4 h-4" />}
                  {l.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <div className="flex flex-wrap items-center gap-1">{children}</div>
    </div>
  );
}

export type CodeEditorActionsProps = React.HTMLAttributes<HTMLDivElement>;

export function CodeEditorActions({
  children,
  className,
  ...props
}: CodeEditorActionsProps) {
  return (
    <div className={cn("flex items-center gap-1", className)} {...props}>
      {children}
    </div>
  );
}

export type CodeEditorActionProps = {
  tooltip: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  side?: "top" | "bottom" | "left" | "right";
  animate?: boolean;
} & React.ComponentProps<typeof Tooltip>;

export function CodeEditorAction({
  tooltip,
  children,
  className,
  side = "top",
  animate = true,
  ...props
}: CodeEditorActionProps) {
  const { disabled } = useCodeEditor();
  return (
    <TooltipProvider>
      <Tooltip {...props}>
        <TooltipTrigger
          asChild
          disabled={disabled}
          onClick={(e) => e.stopPropagation()}
        >
          {animate ? (
            <motion.div {...ACTION_ANIMATION}>{children}</motion.div>
          ) : (
            children
          )}
        </TooltipTrigger>
        <TooltipContent side={side} className={className}>
          {tooltip}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function CodeEditorDivider() {
  return <div className="w-px h-5 bg-border mx-1" />;
}

export type CodeEditorAreaProps = {
  loader?: React.ReactNode;
  className?: string;
  height?: string | number;
  width?: string | number;
} & Omit<EditorProps, "value" | "onChange" | "language" | "theme">;

export function CodeEditorArea({
  loader,
  className,
  height = "400px",
  width = "100%",
  ...props
}: CodeEditorAreaProps) {
  const {
    disabled,
    value,
    setValue,
    language,
    theme,
    editorRef,
    setCursorPosition,
  } = useCodeEditor();
  const monacoRef = useRef<Monaco | null>(null);

  const handleMount = (
    editor: editor.IStandaloneCodeEditor,
    monaco: Monaco,
  ) => {
    monacoRef.current = monaco;
    registerGithubDarkTheme(monaco);
    monaco.editor.setTheme(theme);
    editorRef.current = editor;
    editor.onDidChangeCursorPosition((e) =>
      setCursorPosition(e.position.lineNumber, e.position.column),
    );
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: true,
    });
    monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: true,
    });
    props.onMount?.(editor, monaco);
  };

  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(theme);
    }
  }, [theme]);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Editor
        loading={
          loader || (
            <div className="flex items-center justify-center h-full bg-card">
              <motion.div
                {...SPINNER_ANIMATION}
                className="w-8 h-8 border-2 border-border border-t-transparent rounded-full"
              />
            </div>
          )
        }
        height={height}
        width={width}
        language={language}
        theme={theme}
        value={value}
        onChange={(v) => setValue(v || "")}
        onMount={handleMount}
        options={{
          readOnly: disabled,
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          lineNumbers: "on",
          folding: true,
          lineHeight: 22,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 16, bottom: 16 },
          cursorBlinking: "smooth",
          smoothScrolling: true,
          renderLineHighlight: "line",
          bracketPairColorization: { enabled: true },
          scrollbar: { alwaysConsumeMouseWheel: false },
          ...props.options,
        }}
        {...props}
      />
    </div>
  );
}

export type CodeEditorFooterProps = {
  children?: React.ReactNode;
  className?: string;
  showStatus?: boolean;
  showLanguage?: boolean;
  showLineNumber?: boolean;
  showCharCount?: boolean;
  statusText?: string;
};

export function CodeEditorFooter({
  children,
  className,
  showStatus = true,
  showLanguage = true,
  showLineNumber = true,
  showCharCount = true,
  statusText = "Ready",
}: CodeEditorFooterProps) {
  const { language, value, cursorLine, cursorColumn, languages } =
    useCodeEditor();
  const charCount = value.replace(/\s/g, "").length;
  const lang = languages.find((l) => l.value === language);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-secondary/50 border-t border-border text-xs font-medium",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {showStatus && (
          <>
            <span className="flex items-center gap-1.5">
              <motion.span
                className="w-1.5 h-1.5 rounded-full bg-foreground/60"
                {...PULSE_ANIMATION}
              />
              <span className="text-muted-foreground">{statusText}</span>
            </span>
            {showLanguage && (
              <span className="text-muted-foreground/50">•</span>
            )}
          </>
        )}
        {showLanguage && (
          <span className="flex items-center gap-1.5">
            {lang?.icon && (
              <img src={lang.icon} alt="" className="w-3 h-3 opacity-70" />
            )}
            <span className="text-muted-foreground">
              {lang?.label || language}
            </span>
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {children}
        {showLineNumber && (
          <>
            <span className="text-muted-foreground">
              Ln {cursorLine}, Col {cursorColumn}
            </span>
            {showCharCount && (
              <span className="text-muted-foreground/50">•</span>
            )}
          </>
        )}
        {showCharCount && (
          <span className="text-muted-foreground">{charCount} chars</span>
        )}
      </div>
    </div>
  );
}

export type CodeEditorProps = {
  value?: string;
  onValueChange?: (v: string) => void;
  language?: string;
  onLanguageChange?: (l: string) => void;
  languages?: Language[];
  theme?: string;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

export function CodeEditor({
  value,
  onValueChange,
  language = "python",
  onLanguageChange,
  languages = DEFAULT_LANGUAGES,
  theme = GITHUB_DARK_THEME,
  disabled = false,
  children,
  className,
}: CodeEditorProps) {
  const [internalValue, setInternalValue] = useState(value ?? "");
  const [internalLanguage, setInternalLanguage] = useState(language);
  const [cursorLine, setCursorLine] = useState(1);
  const [cursorColumn, setCursorColumn] = useState(1);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const handleValue = (v: string) => {
    setInternalValue(v);
    onValueChange?.(v);
  };
  const handleLang = (l: string) => {
    setInternalLanguage(l);
    onLanguageChange?.(l);
  };
  const setCursorPosition = (line: number, col: number) => {
    setCursorLine(line);
    setCursorColumn(col);
  };

  return (
    <CodeEditorContext.Provider
      value={{
        disabled,
        value: internalValue,
        setValue: handleValue,
        language: internalLanguage,
        setLanguage: handleLang,
        languages,
        theme,
        cursorLine,
        cursorColumn,
        setCursorPosition,
        editorRef,
      }}
    >
      <div
        className={cn(
          "rounded-md overflow-hidden border border-border bg-card",
          className,
        )}
      >
        {children}
      </div>
    </CodeEditorContext.Provider>
  );
}
