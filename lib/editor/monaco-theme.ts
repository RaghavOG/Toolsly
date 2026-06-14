import type { editor } from "monaco-editor";

export const TOOLSLY_MONACO_THEME = "toolsly-dark";

export const toolslyMonacoTheme: editor.IStandaloneThemeData = {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "string.key.json", foreground: "67e8f9" },
    { token: "string.value.json", foreground: "6ee7b7" },
    { token: "string", foreground: "6ee7b7" },
    { token: "number", foreground: "fca5a5" },
    { token: "keyword.json", foreground: "c4b5fd" },
    { token: "keyword", foreground: "c4b5fd" },
    { token: "delimiter", foreground: "64748b" },
  ],
  colors: {
    "editor.background": "#111827",
    "editor.foreground": "#f1f5f9",
    "editorLineNumber.foreground": "#475569",
    "editorLineNumber.activeForeground": "#94a3b8",
    "editor.lineHighlightBackground": "#1a223480",
    "editor.selectionBackground": "#06b6d433",
    "editor.inactiveSelectionBackground": "#06b6d422",
    "editorCursor.foreground": "#06b6d4",
    "editorBracketMatch.background": "#06b6d426",
    "editorBracketMatch.border": "#06b6d4",
    "editorGutter.background": "#111827",
    "editorWidget.background": "#111827",
    "editorIndentGuide.background": "#1a2234",
    "editorIndentGuide.activeBackground": "#334155",
    "scrollbarSlider.background": "#33415580",
    "scrollbarSlider.hoverBackground": "#47556980",
    "minimap.background": "#0a0f1a",
  },
};
