export type ImageCompressOptions = {
  quality?: number;
  maxWidth?: number;
  mimeType?: "image/jpeg" | "image/webp" | "image/png";
};

export type ImageCompressResult = {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
  mimeType: string;
};

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image."));
    };
    img.src = url;
  });
}

function scaleDimensions(
  width: number,
  height: number,
  maxWidth: number,
): { width: number; height: number } {
  if (width <= maxWidth) return { width, height };
  const ratio = maxWidth / width;
  return { width: maxWidth, height: Math.round(height * ratio) };
}

export async function compressImageFile(
  file: File,
  options: ImageCompressOptions = {},
): Promise<ImageCompressResult> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File must be an image.");
  }

  const quality = options.quality ?? 0.82;
  const maxWidth = options.maxWidth ?? 1920;
  const outputType =
    options.mimeType ??
    (file.type === "image/png" ? "image/png" : file.type === "image/webp" ? "image/webp" : "image/jpeg");

  const image = await loadImageFromFile(file);
  const { width, height } = scaleDimensions(image.naturalWidth, image.naturalHeight, maxWidth);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");

  ctx.drawImage(image, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("Compression failed."));
      },
      outputType,
      outputType === "image/png" ? undefined : quality,
    );
  });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read compressed image."));
    reader.readAsDataURL(blob);
  });

  return {
    blob,
    dataUrl,
    width,
    height,
    originalSize: file.size,
    compressedSize: blob.size,
    mimeType: outputType,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function compressionSummary(result: ImageCompressResult): string {
  const saved = result.originalSize - result.compressedSize;
  const ratio = result.originalSize > 0 ? ((saved / result.originalSize) * 100).toFixed(1) : "0.0";
  return [
    `Dimensions: ${result.width} × ${result.height}`,
    `Original: ${formatBytes(result.originalSize)}`,
    `Compressed: ${formatBytes(result.compressedSize)}`,
    `Saved: ${formatBytes(Math.max(saved, 0))} (${ratio}%)`,
    `Format: ${result.mimeType}`,
  ].join("\n");
}
