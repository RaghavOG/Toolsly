import { describe, expect, it, vi } from "vitest";
import { parseJwt, decodeJwtStructured } from "@/features/tools/logic/jwt-decode";
import { describeTimeClaim, formatFriendlyDate } from "@/lib/editor/time-format";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

describe("parseJwt", () => {
  it("parses header and payload", () => {
    const result = parseJwt(SAMPLE_JWT);
    expect(result.error).toBeUndefined();
    expect(result.data?.header.alg).toBe("HS256");
    expect(result.data?.payload.name).toBe("John Doe");
    expect(result.data?.parts).toHaveLength(3);
  });

  it("rejects malformed tokens", () => {
    expect(parseJwt("a.b").error).toMatch(/Invalid JWT/);
  });
});

describe("describeTimeClaim", () => {
  it("formats expiry relative to now", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2020-01-01T00:00:00Z"));
    const exp = Math.floor(new Date("2019-06-01T00:00:00Z").getTime() / 1000);
    const info = describeTimeClaim("exp", exp);
    expect(info.relative).toMatch(/Expired/);
    expect(info.friendly).toBeTruthy();
    vi.useRealTimers();
  });
});

describe("decodeJwtStructured", () => {
  it("includes claims section", () => {
    const result = decodeJwtStructured(SAMPLE_JWT);
    expect(result.output).toContain("=== HEADER ===");
    expect(result.output).toContain("John Doe");
    expect(result.output).toContain("=== CLAIMS ===");
  });
});

describe("formatFriendlyDate", () => {
  it("returns a readable string", () => {
    const text = formatFriendlyDate(new Date("2024-06-14T19:00:00"));
    expect(text).toMatch(/Friday|Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday/);
  });
});
