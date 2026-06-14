"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { CommandPalette } from "@/components/command-palette/command-palette";
import { toolMap, tools } from "@/features/tools/registry";
import { useFavorites, useRecents } from "@/features/tools/hooks/use-tool-preferences";
import { addRecent } from "@/lib/storage/tool-preferences";

type CommandPaletteContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { slugs: recentSlugs } = useRecents();
  const { slugs: favoriteSlugs } = useFavorites();

  const toggle = useCallback(() => setOpen((value) => !value), []);

  const openTool = useCallback(
    (slug: string) => {
      const tool = toolMap[slug];
      if (!tool || tool.status !== "available") return;
      addRecent(slug);
      setOpen(false);
      router.push(`/tools/${slug}`);
    },
    [router],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const modKey = event.metaKey || event.ctrlKey;

      if (modKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
        return;
      }

      if (
        event.key === "/" &&
        !modKey &&
        !event.altKey &&
        !event.shiftKey &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        setOpen(true);
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((slug) => toolMap[slug])
        .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool)),
    [recentSlugs],
  );

  const favoriteTools = useMemo(
    () =>
      favoriteSlugs
        .map((slug) => toolMap[slug])
        .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool)),
    [favoriteSlugs],
  );

  const value = useMemo(
    () => ({ open, setOpen, toggle }),
    [open, toggle],
  );

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        tools={tools}
        recentTools={recentTools}
        favoriteTools={favoriteTools}
        onSelect={openTool}
      />
    </CommandPaletteContext.Provider>
  );
}

export function useCommandPalette() {
  const context = useContext(CommandPaletteContext);
  if (!context) {
    throw new Error("useCommandPalette must be used within CommandPaletteProvider");
  }
  return context;
}
