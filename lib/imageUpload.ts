import { ProblemPhoto } from "./types";

export const MAX_PROBLEM_PHOTOS = 5;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image file."));
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

function compressRasterImage(dataUrl: string, maxDim = 1280): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      if (!w || !h) {
        resolve(dataUrl);
        return;
      }
      const scale = Math.min(1, maxDim / Math.max(w, h));
      const targetW = Math.round(w * scale);
      const targetH = Math.round(h * scale);

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      try {
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Processes up to `maxCount - existingCount` selected image files into compressed
 * client-persisted `ProblemPhoto` items safe for localStorage storage.
 */
export async function processProblemPhotos(
  files: FileList | File[],
  existingCount: number,
  maxCount = MAX_PROBLEM_PHOTOS
): Promise<{ photos: ProblemPhoto[]; warning?: string }> {
  const remainingSlots = Math.max(0, maxCount - existingCount);
  if (remainingSlots === 0) {
    return {
      photos: [],
      warning: `Maximum of ${maxCount} pictures already attached.`,
    };
  }

  const allFiles = Array.from(files);
  const imageFiles = allFiles.filter((f) => f.type.startsWith("image/"));
  if (imageFiles.length === 0) {
    return {
      photos: [],
      warning: "Please select valid image files (PNG, JPG, WEBP, SVG).",
    };
  }

  const selected = imageFiles.slice(0, remainingSlots);
  const skippedDueToLimit = imageFiles.length > remainingSlots;
  const nowStr = new Date().toISOString().slice(0, 10);

  const photos: ProblemPhoto[] = [];
  for (let i = 0; i < selected.length; i += 1) {
    const file = selected[i];
    const rawUrl = await readFileAsDataUrl(file);
    const finalUrl =
      file.type === "image/svg+xml"
        ? rawUrl
        : await compressRasterImage(rawUrl);

    photos.push({
      id: `photo-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      url: finalUrl,
      addedAt: nowStr,
    });
  }

  return {
    photos,
    warning: skippedDueToLimit
      ? `Only ${maxCount} pictures can be attached per problem; extra files were skipped.`
      : undefined,
  };
}
