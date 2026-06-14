export type FileRoute = {
  slug: string;
  label: string;
  confidence: number;
  reason: string;
};

const IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  "image/svg+xml",
]);

export function detectFile(file: File): FileRoute | null {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  if (IMAGE_TYPES.has(type) || /\.(png|jpe?g|gif|webp|svg)$/i.test(name)) {
    return {
      slug: "image-compressor",
      label: "Image",
      confidence: 0.95,
      reason: `Image file: ${file.name}`,
    };
  }

  if (type === "application/json" || name.endsWith(".json")) {
    return {
      slug: "json-formatter",
      label: "JSON",
      confidence: 0.95,
      reason: `JSON file: ${file.name}`,
    };
  }

  if (type === "text/csv" || name.endsWith(".csv")) {
    return {
      slug: "csv-viewer",
      label: "CSV",
      confidence: 0.95,
      reason: `CSV file: ${file.name}`,
    };
  }

  if (name.endsWith(".txt") || type === "text/plain") {
    return {
      slug: "word-counter",
      label: "Text",
      confidence: 0.6,
      reason: `Text file: ${file.name}`,
    };
  }

  return null;
}

export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

export async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
