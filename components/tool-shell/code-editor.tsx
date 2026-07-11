"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef } from "react";
import type { editor } from "monaco-editor";
import { useTheme } from "@/components/theme/theme-provider";
import {
  TOOLSLY_MONACO_THEME_DARK,
  TOOLSLY_MONACO_THEME_LIGHT,
  toolslyMonacoThemeDark,
  toolslyMonacoThemeLight,
} from "@/lib/editor/monaco-theme";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

export type CursorPosition = {
  line: number;
  column: number;
};

type CodeEditorProps = {
  value: string;
  onChange?: (value: string) => void;
  language?: string;
  readOnly?: boolean;
  wordWrap?: boolean;
  className?: string;
  onCursorChange?: (position: CursorPosition) => void;
  onMount?: (editorInstance: editor.IStandaloneCodeEditor) => void;
  minimap?: boolean;
  /** Fixed pixel height — use when the parent does not constrain height (avoids infinite page growth). */
  height?: number | string;
  /** Tint the editor chrome — dev tools get more personality */
  accent?: "default" | "cyan" | "violet" | "emerald" | "amber";
};

let themesRegistered = false;

function registerThemes(monaco: typeof import("monaco-editor")) {
  if (themesRegistered) return;
  monaco.editor.defineTheme(TOOLSLY_MONACO_THEME_DARK, toolslyMonacoThemeDark);
  monaco.editor.defineTheme(TOOLSLY_MONACO_THEME_LIGHT, toolslyMonacoThemeLight);
  themesRegistered = true;
}

const accentBorder: Record<NonNullable<CodeEditorProps["accent"]>, string> = {
  default: "border-border",
  cyan: "border-cyan-500/30",
  violet: "border-violet-500/30",
  emerald: "border-emerald-500/30",
  amber: "border-amber-500/30",
};

export function CodeEditor({
  value,
  onChange,
  language = "json",
  readOnly = false,
  wordWrap = false,
  className,
  onCursorChange,
  onMount,
  minimap = false,
  height,
  accent = "default",
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoTheme = resolvedTheme === "dark" ? TOOLSLY_MONACO_THEME_DARK : TOOLSLY_MONACO_THEME_LIGHT;

  const handleMount = useCallback(
    (editorInstance: editor.IStandaloneCodeEditor, monaco: typeof import("monaco-editor")) => {
      editorRef.current = editorInstance;
      registerThemes(monaco);
      monaco.editor.setTheme(monacoTheme);

      editorInstance.updateOptions({
        minimap: { enabled: minimap, scale: 1, maxColumn: 80 },
        scrollBeyondLastLine: false,
        fontFamily: "var(--font-jetbrains-mono), ui-monospace, monospace",
        fontSize: 13,
        lineHeight: 20,
        padding: { top: 12, bottom: 12 },
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: true, indentation: true },
        renderLineHighlight: "line",
        smoothScrolling: true,
        cursorBlinking: "smooth",
        wordWrap: wordWrap ? "on" : "off",
        readOnly,
        automaticLayout: true,
        colorDecorators: true,
      });

      editorInstance.onDidChangeCursorPosition((event) => {
        onCursorChange?.({
          line: event.position.lineNumber,
          column: event.position.column,
        });
      });

      onMount?.(editorInstance);
    },
    [minimap, monacoTheme, onCursorChange, onMount, readOnly, wordWrap],
  );

  useEffect(() => {
    if (!editorRef.current) return;
    import("monaco-editor").then((monaco) => {
      registerThemes(monaco);
      monaco.editor.setTheme(monacoTheme);
    });
  }, [monacoTheme]);

  const resolvedHeight = height ?? "100%";
  const fixedHeight =
    typeof height === "number" ? `${height}px` : typeof height === "string" ? height : undefined;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-card shadow-sm",
        fixedHeight ? "shrink-0" : "h-full min-h-[320px]",
        accentBorder[accent],
        className,
      )}
      style={fixedHeight ? { height: fixedHeight } : undefined}
    >
      <MonacoEditor
        height={resolvedHeight}
        language={language}
        value={value}
        theme={monacoTheme}
        onChange={(next) => onChange?.(next ?? "")}
        onMount={handleMount}
        loading={
          <div
            className="flex items-center justify-center text-sm text-muted-foreground"
            style={{ height: fixedHeight ?? 320 }}
          >
            Loading editor…
          </div>
        }
        options={{
          readOnly,
          wordWrap: wordWrap ? "on" : "off",
          minimap: { enabled: minimap },
          scrollBeyondLastLine: false,
        }}
      />
    </div>
  );
}
