import type { editor } from "monaco-editor";

export const TOOLSLY_MONACO_THEME = "toolsly-dark";

export const toolslyMonacoTheme: editor.IStandaloneThemeData = {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "string.key.json", foreground: "93c5fd" },
    { token: "string.value.json", foreground: "a3e635" },
    { token: "string", foreground: "a3e635" },
    { token: "number", foreground: "fda4af" },
    { token: "keyword.json", foreground: "d4d4d8" },
    { token: "keyword", foreground: "d4d4d8" },
    { token: "delimiter", foreground: "71717a" },
  ],
  colors: {
    "editor.background": "#0f1115",
    "editor.foreground": "#fafafa",
    "editorLineNumber.foreground": "#52525b",
    "editorLineNumber.activeForeground": "#a1a1aa",
    "editor.lineHighlightBackground": "#18181b80",
    "editor.selectionBackground": "#ffffff18",
    "editor.inactiveSelectionBackground": "#ffffff0d",
    "editorCursor.foreground": "#fafafa",
    "editorBracketMatch.background": "#ffffff12",
    "editorBracketMatch.border": "#71717a",
    "editorGutter.background": "#0f1115",
    "editorWidget.background": "#0f1115",
    "editorIndentGuide.background": "#27272a",
    "editorIndentGuide.activeBackground": "#3f3f46",
    "scrollbarSlider.background": "#3f3f4680",
    "scrollbarSlider.hoverBackground": "#52525b80",
    "minimap.background": "#09090b",
  },
};
