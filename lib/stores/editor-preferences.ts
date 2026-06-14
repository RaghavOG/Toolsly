import { create } from "zustand";
import { persist } from "zustand/middleware";

type EditorPreferences = {
  wrapLines: boolean;
  autoFormatOnPaste: boolean;
  indentSize: 2 | 4 | 8;
  sortKeys: boolean;
  removeComments: boolean;
  setWrapLines: (value: boolean) => void;
  setAutoFormatOnPaste: (value: boolean) => void;
  setIndentSize: (value: 2 | 4 | 8) => void;
  setSortKeys: (value: boolean) => void;
  setRemoveComments: (value: boolean) => void;
};

export const useEditorPreferences = create<EditorPreferences>()(
  persist(
    (set) => ({
      wrapLines: true,
      autoFormatOnPaste: true,
      indentSize: 2,
      sortKeys: false,
      removeComments: false,
      setWrapLines: (wrapLines) => set({ wrapLines }),
      setAutoFormatOnPaste: (autoFormatOnPaste) => set({ autoFormatOnPaste }),
      setIndentSize: (indentSize) => set({ indentSize }),
      setSortKeys: (sortKeys) => set({ sortKeys }),
      setRemoveComments: (removeComments) => set({ removeComments }),
    }),
    { name: "toolsly-editor-prefs" },
  ),
);
