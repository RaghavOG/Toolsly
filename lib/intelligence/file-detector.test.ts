import { describe, expect, it } from "vitest";
import { detectFile } from "@/lib/intelligence/file-detector";

function mockFile(name: string, type: string): File {
  return new File(["content"], name, { type });
}

describe("detectFile", () => {
  it("routes image files to image-compressor", () => {
    const route = detectFile(mockFile("photo.png", "image/png"));
    expect(route?.slug).toBe("image-compressor");
  });

  it("routes JSON files to json-formatter", () => {
    const route = detectFile(mockFile("data.json", "application/json"));
    expect(route?.slug).toBe("json-formatter");
  });

  it("routes CSV files to csv-viewer", () => {
    const route = detectFile(mockFile("report.csv", "text/csv"));
    expect(route?.slug).toBe("csv-viewer");
  });

  it("routes plain text files to word-counter", () => {
    const route = detectFile(mockFile("notes.txt", "text/plain"));
    expect(route?.slug).toBe("word-counter");
  });

  it("returns null for unknown file types", () => {
    expect(detectFile(mockFile("archive.zip", "application/zip"))).toBeNull();
  });
});
