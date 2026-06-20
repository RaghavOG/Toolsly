import { toast } from "sonner";

export function copyText(content: string, message = "Copied to clipboard") {
  if (!content) return;
  void navigator.clipboard.writeText(content);
  toast.success(message);
}

export function downloadText(content: string, filename: string) {
  if (!content) return;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
  toast.success("Download started");
}
