import type { editor } from "monaco-editor";

export const TOOLSLY_MONACO_THEME_DARK = "toolsly-dark";
export const TOOLSLY_MONACO_THEME_LIGHT = "toolsly-light";

/** @deprecated use TOOLSLY_MONACO_THEME_DARK */
export const TOOLSLY_MONACO_THEME = TOOLSLY_MONACO_THEME_DARK;

const sharedRules: editor.ITokenThemeRule[] = [
  { token: "comment", foreground: "64748b", fontStyle: "italic" },
  { token: "string.key.json", foreground: "22d3ee" },
  { token: "string.value.json", foreground: "4ade80" },
  { token: "string", foreground: "4ade80" },
  { token: "number", foreground: "fbbf24" },
  { token: "number.json", foreground: "fbbf24" },
  { token: "keyword.json", foreground: "c4b5fd" },
  { token: "keyword", foreground: "c4b5fd" },
  { token: "type", foreground: "67e8f9" },
  { token: "delimiter", foreground: "94a3b8" },
  { token: "delimiter.bracket", foreground: "94a3b8" },
  { token: "tag", foreground: "f472b6" },
  { token: "attribute.name", foreground: "22d3ee" },
  { token: "attribute.value", foreground: "4ade80" },
  { token: "regexp", foreground: "fb923c" },
  { token: "operator", foreground: "a78bfa" },
  { token: "variable", foreground: "e2e8f0" },
  { token: "identifier", foreground: "e2e8f0" },
];

export const toolslyMonacoThemeDark: editor.IStandaloneThemeData = {
  base: "vs-dark",
  inherit: true,
  rules: sharedRules,
  colors: {
    "editor.background": "#0d1117",
    "editor.foreground": "#e2e8f0",
    "editorLineNumber.foreground": "#475569",
    "editorLineNumber.activeForeground": "#94a3b8",
    "editor.lineHighlightBackground": "#1e293b66",
    "editor.selectionBackground": "#06b6d444",
    "editor.inactiveSelectionBackground": "#06b6d422",
    "editorCursor.foreground": "#22d3ee",
    "editorBracketMatch.background": "#06b6d433",
    "editorBracketMatch.border": "#22d3ee",
    "editorGutter.background": "#0d1117",
    "editorWidget.background": "#161b22",
    "editorIndentGuide.background": "#1e293b",
    "editorIndentGuide.activeBackground": "#334155",
    "scrollbarSlider.background": "#334155aa",
    "scrollbarSlider.hoverBackground": "#475569cc",
    "minimap.background": "#0a0f1a",
  },
};

export const toolslyMonacoThemeLight: editor.IStandaloneThemeData = {
  base: "vs",
  inherit: true,
  rules: [
    { token: "comment", foreground: "64748b", fontStyle: "italic" },
    { token: "string.key.json", foreground: "0369a1" },
    { token: "string.value.json", foreground: "15803d" },
    { token: "string", foreground: "15803d" },
    { token: "number", foreground: "b45309" },
    { token: "keyword", foreground: "7c3aed" },
    { token: "delimiter", foreground: "64748b" },
    { token: "tag", foreground: "be185d" },
    { token: "attribute.name", foreground: "0369a1" },
    { token: "attribute.value", foreground: "15803d" },
    { token: "regexp", foreground: "c2410c" },
    { token: "operator", foreground: "6d28d9" },
  ],
  colors: {
    "editor.background": "#f8fafc",
    "editor.foreground": "#0f172a",
    "editorLineNumber.foreground": "#94a3b8",
    "editorLineNumber.activeForeground": "#475569",
    "editor.lineHighlightBackground": "#e2e8f066",
    "editor.selectionBackground": "#6366f133",
    "editorCursor.foreground": "#4f46e5",
    "editorGutter.background": "#f8fafc",
    "editorIndentGuide.background": "#e2e8f0",
    "editorIndentGuide.activeBackground": "#cbd5e1",
  },
};

/** @deprecated use toolslyMonacoThemeDark */
export const toolslyMonacoTheme = toolslyMonacoThemeDark;
