let pendingImageFile: File | null = null;

export function setPendingImageFile(file: File) {
  pendingImageFile = file;
}

export function consumePendingImageFile(): File | null {
  const file = pendingImageFile;
  pendingImageFile = null;
  return file;
}
