import { getStorageKey, isBrowser } from "@/lib/storage/keys";

const PENDING_KEY = getStorageKey("pending-session");

export type PendingToolSession = {
  slug: string;
  input: string;
  mode?: "encode" | "decode";
  auto?: boolean;
};

export function setPendingSession(session: PendingToolSession) {
  if (!isBrowser()) return;
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(session));
}

export function consumePendingSession(slug: string): PendingToolSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as PendingToolSession;
    if (session.slug !== slug) return null;
    sessionStorage.removeItem(PENDING_KEY);
    return session;
  } catch {
    return null;
  }
}

export function peekPendingSession(): PendingToolSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as PendingToolSession) : null;
  } catch {
    return null;
  }
}
