import { describe, expect, it } from "vitest";
import {
  clearPendingSession,
  getAppliedInput,
  markInputApplied,
  peekPendingSession,
  readPendingSession,
  setPendingSession,
} from "@/lib/storage/pending-input";

describe("pending-input session", () => {
  it("stores and reads pending session by slug", () => {
    setPendingSession({ slug: "json-formatter", input: '{"a":1}', auto: true });
    const session = readPendingSession("json-formatter");
    expect(session?.input).toBe('{"a":1}');
    expect(session?.auto).toBe(true);
  });

  it("returns null for mismatched slug", () => {
    setPendingSession({ slug: "json-formatter", input: "x" });
    expect(readPendingSession("base64")).toBeNull();
  });

  it("clears pending session from storage", () => {
    setPendingSession({ slug: "base64", input: "aGVsbG8=" });
    clearPendingSession();
    expect(peekPendingSession()).toBeNull();
  });

  it("tracks applied input fallback for strict mode remounts", () => {
    markInputApplied("json-formatter", '{"cached":true}');
    expect(getAppliedInput("json-formatter")).toBe('{"cached":true}');
  });

  it("overwrites applied cache when setting new pending session", () => {
    markInputApplied("json-formatter", "old");
    setPendingSession({ slug: "json-formatter", input: "new" });
    expect(getAppliedInput("json-formatter")).toBeUndefined();
    expect(readPendingSession("json-formatter")?.input).toBe("new");
  });
});
