import { afterEach, describe, expect, it, vi } from "vitest";
import { PRODUCTION_SITE_URL, resolveSiteUrl } from "./site";

describe("resolveSiteUrl", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["https://toolsly-sage.vercel.app", PRODUCTION_SITE_URL],
    ["toolsly-sage.vercel.app/", PRODUCTION_SITE_URL],
    ["", PRODUCTION_SITE_URL],
    ["http://localhost:3000/", "http://localhost:3000"],
    ["https://tools.example.com", "https://tools.example.com"],
  ])("turns %j into %s", (value, expected) => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", value);
    expect(resolveSiteUrl()).toBe(expected);
  });
});
