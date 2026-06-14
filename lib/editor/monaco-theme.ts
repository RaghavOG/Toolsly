import type { editor } from "monaco-editor";

export const TOOLSLY_MONACO_THEME = "toolsly-dark";

export const toolslyMonacoTheme: editor.IStandaloneThemeData = {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "string.key.json", foreground: "60a5fa" },
    { token: "string.value.json", foreground: "86efac" },
    { token: "string", foreground: "86efac" },
    { token: "number", foreground: "fca5a5" },
    { token: "keyword.json", foreground: "c084fc" },
    { token: "keyword", foreground: "c084fc" },
    { token: "delimiter", foreground: "9ca3af" },
  ],
  colors: {
    "editor.background": "#111827",
    "editor.foreground": "#e5e7eb",
    "editorLineNumber.foreground": "#6b7280",
    "editorLineNumber.activeForeground": "#9ca3af",
    "editor.lineHighlightBackground": "#1f293740",
    "editor.selectionBackground": "#6366f133",
    "editor.inactiveSelectionBackground": "#6366f122",
    "editorCursor.foreground": "#6366f1",
    "editorBracketMatch.background": "#6366f126",
    "editorBracketMatch.border": "#6366f1",
    "editorGutter.background": "#111827",
    "editorWidget.background": "#111827",
    "editorIndentGuide.background": "#1f2937",
    "editorIndentGuide.activeBackground": "#374151",
    "scrollbarSlider.background": "#37415180",
    "scrollbarSlider.hoverBackground": "#4b556380",
    "minimap.background": "#0b0f14",
  },
};
