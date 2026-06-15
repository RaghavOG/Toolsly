"use client";

import { useCallback, useEffect, useState } from "react";
import { Lock, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ToolDefinition } from "@/features/tools/types";
import { decryptAes, encryptAes } from "@/features/tools/logic/aes-crypto";
import { toolCategoryMap } from "@/features/tools/registry";
import { CodeEditor } from "@/components/tool-shell/code-editor";
import { StatusBar } from "@/components/tool-shell/status-bar";
import { ToolLayout } from "@/components/tool-shell/tool-layout";
import { ToolToolbar } from "@/components/tool-shell/tool-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const STORAGE_KEY = "toolsly-secure-notes";

type Note = { id: string; title: string; content: string; updatedAt: number };

function loadNotes(): Note[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Note[]) : [];
  } catch {
    return [];
  }
}

function saveNotes(notes: Note[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function SecureNotesWorkspace({ tool }: { tool: ToolDefinition }) {
  const category = toolCategoryMap[tool.category];
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [locked, setLocked] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setNotes(loadNotes());
    setMounted(true);
  }, []);

  const active = notes.find((n) => n.id === activeId) ?? null;

  const unlock = useCallback(async () => {
    if (!password) {
      toast.error("Enter a password to encrypt notes");
      return;
    }
    setLocked(false);
    toast.success("Notes unlocked for this session");
  }, [password]);

  const addNote = useCallback(() => {
    const note: Note = { id: crypto.randomUUID(), title: "New note", content: "", updatedAt: Date.now() };
    const next = [note, ...notes];
    setNotes(next);
    saveNotes(next);
    setActiveId(note.id);
  }, [notes]);

  const updateNote = useCallback(
    (patch: Partial<Note>) => {
      if (!activeId) return;
      const next = notes.map((n) => (n.id === activeId ? { ...n, ...patch, updatedAt: Date.now() } : n));
      setNotes(next);
      saveNotes(next);
    },
    [activeId, notes],
  );

  const deleteNote = useCallback(() => {
    if (!activeId) return;
    const next = notes.filter((n) => n.id !== activeId);
    setNotes(next);
    saveNotes(next);
    setActiveId(next[0]?.id ?? null);
  }, [activeId, notes]);

  const exportEncrypted = useCallback(async () => {
    if (!password) {
      toast.error("Password required");
      return;
    }
    const payload = JSON.stringify(notes);
    const result = await encryptAes(payload, password);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    void navigator.clipboard.writeText(result.output);
    toast.success("Encrypted backup copied to clipboard");
  }, [notes, password]);

  const importEncrypted = useCallback(
    async (ciphertext: string) => {
      if (!password) {
        toast.error("Password required");
        return;
      }
      const result = await decryptAes(ciphertext, password);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      try {
        const imported = JSON.parse(result.output) as Note[];
        setNotes(imported);
        saveNotes(imported);
        setActiveId(imported[0]?.id ?? null);
        toast.success("Notes restored");
      } catch {
        toast.error("Invalid backup format");
      }
    },
    [password],
  );

  if (!mounted) return null;

  return (
    <ToolLayout
      toolbar={
        <ToolToolbar
          slug={tool.slug}
          title={tool.name}
          description={tool.description}
          icon={<Lock className="size-5" />}
          breadcrumb={[{ label: category.name, href: "/tools" }, { label: tool.name }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={addNote} disabled={locked}>
                <Plus className="size-3.5" />
                New
              </Button>
              <Button variant="outline" size="sm" onClick={() => void exportEncrypted()} disabled={locked || !notes.length}>
                <Save className="size-3.5" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={deleteNote} disabled={!activeId || locked}>
                <Trash2 className="size-3.5" />
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          left={[{ label: "Notes", value: String(notes.length), tone: "muted" }]}
          right={[{ label: "Lock", value: locked ? "Locked" : "Unlocked", tone: locked ? "error" : "success" }]}
        />
      }
    >
      {locked ? (
        <div className="mx-auto max-w-md space-y-4 rounded-lg border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">Notes are stored locally in your browser. Set a password to unlock editing and export encrypted backups.</p>
          <div className="space-y-2">
            <Label htmlFor="note-pw">Password</Label>
            <Input id="note-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button className="w-full" onClick={() => void unlock()}>
            Unlock notes
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
          <div className="space-y-1 rounded-lg border border-border bg-card p-2">
            {notes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => setActiveId(note.id)}
                className={`w-full rounded-md px-3 py-2 text-left text-sm ${activeId === note.id ? "bg-primary/10 text-primary" : "hover:bg-muted"}`}
              >
                {note.title || "Untitled"}
              </button>
            ))}
            {!notes.length ? <p className="p-3 text-xs text-muted-foreground">No notes yet</p> : null}
          </div>
          <div className="space-y-3 rounded-lg border border-border bg-card p-4">
            {active ? (
              <>
                <Input value={active.title} onChange={(e) => updateNote({ title: e.target.value })} placeholder="Title" />
                <CodeEditor value={active.content} onChange={(v) => updateNote({ content: v })} language="markdown" minimap={false} wordWrap />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Select or create a note</p>
            )}
            <div className="space-y-2 border-t border-border pt-3">
              <Label className="text-xs">Import encrypted backup</Label>
              <textarea
                className="min-h-[80px] w-full rounded-md border border-border bg-background p-2 font-mono text-xs"
                placeholder="Paste encrypted JSON backup..."
                onBlur={(e) => {
                  if (e.target.value.trim()) void importEncrypted(e.target.value.trim());
                }}
              />
            </div>
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
