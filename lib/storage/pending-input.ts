import { getStorageKey, isBrowser } from "@/lib/storage/keys";

const PENDING_KEY = getStorageKey("pending-session");

export type PendingToolSession = {
  slug: string;
  input: string;
  mode?: "encode" | "decode";
  auto?: boolean;
  createdAt: number;
};

let activePending: PendingToolSession | null = null;
const appliedInputs = new Map<string, string>();

function readFromStorage(): PendingToolSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as PendingToolSession;
    if (!session.createdAt) session.createdAt = Date.now();
    return session;
  } catch {
    return null;
  }
}

function writeToStorage(session: PendingToolSession) {
  if (!isBrowser()) return;
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(session));
}

export function setPendingSession(
  session: Omit<PendingToolSession, "createdAt"> & { createdAt?: number },
) {
  appliedInputs.delete(session.slug);
  activePending = {
    ...session,
    createdAt: session.createdAt ?? Date.now(),
  };
  writeToStorage(activePending);
}

/** Read pending input for a tool slug (survives React Strict Mode remounts). */
export function readPendingSession(slug: string): PendingToolSession | null {
  if (activePending?.slug === slug) {
    return activePending;
  }

  const stored = readFromStorage();
  if (stored?.slug === slug) {
    activePending = stored;
    return stored;
  }

  return null;
}

/** Fallback after pending session is cleared (e.g. React Strict Mode remount). */
export function getAppliedInput(slug: string): string | undefined {
  return appliedInputs.get(slug);
}

export function markInputApplied(slug: string, input: string) {
  appliedInputs.set(slug, input);
}

export function clearPendingSession() {
  activePending = null;
  if (!isBrowser()) return;
  sessionStorage.removeItem(PENDING_KEY);
}

/** @deprecated Use readPendingSession — kept for callers that expect consume semantics */
export function consumePendingSession(slug: string): PendingToolSession | null {
  const session = readPendingSession(slug);
  if (session) clearPendingSession();
  return session;
}

export function peekPendingSession(): PendingToolSession | null {
  return activePending ?? readFromStorage();
}

/** Resets in-memory pending cache (for tests). */
export function resetPendingInputCache() {
  activePending = null;
  appliedInputs.clear();
}
