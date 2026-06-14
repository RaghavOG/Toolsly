import { describe, expect, it } from "vitest";
import { formatTimestampReport, parseTimestampInput } from "@/features/tools/logic/timestamp";

describe("parseTimestampInput", () => {
  it("parses unix seconds", () => {
    const result = parseTimestampInput("1700000000");
    expect(result?.unixSeconds).toBe(1700000000);
    expect(result?.unixMillis).toBe(1700000000000);
  });

  it("parses unix milliseconds", () => {
    const result = parseTimestampInput("1700000000000");
    expect(result?.unixMillis).toBe(1700000000000);
  });

  it("parses ISO dates", () => {
    const result = parseTimestampInput("2024-01-01T00:00:00.000Z");
    expect(result?.iso).toBe("2024-01-01T00:00:00.000Z");
  });
});

describe("formatTimestampReport", () => {
  it("returns formatted report for valid input", () => {
    const result = formatTimestampReport("1700000000");
    expect(result.output).toContain("Unix (sec):   1700000000");
    expect(result.error).toBeUndefined();
  });

  it("returns error for invalid input", () => {
    const result = formatTimestampReport("not-a-date");
    expect(result.error).toBeTruthy();
    expect(result.output).toBe("");
  });
});
