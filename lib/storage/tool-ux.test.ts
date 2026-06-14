import { describe, expect, it } from "vitest";
import { clearToolState, getAutoCopy, getToolState, setAutoCopy, setToolState } from "@/lib/storage/tool-ux";

describe("tool-ux storage", () => {
  it("persists and reads tool state", () => {
    setToolState("json-formatter", { input: '{"a":1}', mode: "encode" });
    expect(getToolState("json-formatter")).toEqual({ input: '{"a":1}', mode: "encode" });
  });

  it("removes tool state when empty", () => {
    setToolState("base64", { input: "x" });
    setToolState("base64", {});
    expect(getToolState("base64")).toBeNull();
  });

  it("clears tool state explicitly", () => {
    setToolState("url-encode", { input: "hello" });
    clearToolState("url-encode");
    expect(getToolState("url-encode")).toBeNull();
  });

  it("persists auto-copy preference", () => {
    setAutoCopy(true);
    expect(getAutoCopy()).toBe(true);
    setAutoCopy(false);
    expect(getAutoCopy()).toBe(false);
  });
});
