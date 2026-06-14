"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef } from "react";
import type { editor } from "monaco-editor";
import { TOOLSLY_MONACO_THEME, toolslyMonacoTheme } from "@/lib/editor/monaco-theme";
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
};

let themeRegistered = false;

function registerTheme(monaco: typeof import("monaco-editor")) {
  if (themeRegistered) return;
  monaco.editor.defineTheme(TOOLSLY_MONACO_THEME, toolslyMonacoTheme);
  themeRegistered = true;
}

export function CodeEditor({
  value,
  onChange,
  language = "json",
  readOnly = false,
  wordWrap = false,
  className,
  onCursorChange,
  onMount,
  minimap = true,
}: CodeEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const handleMount = useCallback(
    (editorInstance: editor.IStandaloneCodeEditor, monaco: typeof import("monaco-editor")) => {
      editorRef.current = editorInstance;
      registerTheme(monaco);
      monaco.editor.setTheme(TOOLSLY_MONACO_THEME);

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
      });

      editorInstance.onDidChangeCursorPosition((event) => {
        onCursorChange?.({
          line: event.position.lineNumber,
          column: event.position.column,
        });
      });

      onMount?.(editorInstance);
    },
    [minimap, onCursorChange, onMount, readOnly, wordWrap],
  );

  return (
    <div className={cn("h-full min-h-[320px] overflow-hidden rounded-lg border border-border bg-[#111827]", className)}>
      <MonacoEditor
        height="100%"
        language={language}
        value={value}
        theme={TOOLSLY_MONACO_THEME}
        onChange={(next) => onChange?.(next ?? "")}
        onMount={handleMount}
        loading={
          <div className="flex h-full min-h-[320px] items-center justify-center text-sm text-muted-foreground">
            Loading editor…
          </div>
        }
        options={{
          readOnly,
          wordWrap: wordWrap ? "on" : "off",
          minimap: { enabled: minimap },
        }}
      />
    </div>
  );
}
