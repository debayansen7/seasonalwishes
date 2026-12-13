import type { FaceImage } from "./cards/types";

/** Loads a picked file, scaled down to at most `max` px, as a canvas (keeps memory low on phones). */
export async function loadPhoto(file: File, max = 900): Promise<FaceImage> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo.");
  if (file.size > 15 * 1024 * 1024) throw new Error("That photo is over 15 MB. Try a smaller one.");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return fromImage(img, img.naturalWidth, img.naturalHeight, max);
  } catch {
    throw new Error("We couldn't read that photo. Try a JPG or PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function photoFromDataUrl(dataUrl: string): Promise<FaceImage> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  return fromImage(img, img.naturalWidth, img.naturalHeight, 900);
}

function fromImage(img: CanvasImageSource, w: number, h: number, max: number): FaceImage {
  const s = Math.min(1, max / Math.max(w, h));
  const cv = document.createElement("canvas");
  cv.width = Math.round(w * s);
  cv.height = Math.round(h * s);
  cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
  return { image: cv, width: cv.width, height: cv.height };
}

/** Small JPEG for keeping on this device with the order. */
export function toDataUrl(face: FaceImage, max = 500): string {
  const s = Math.min(1, max / Math.max(face.width, face.height));
  const cv = document.createElement("canvas");
  cv.width = Math.round(face.width * s);
  cv.height = Math.round(face.height * s);
  cv.getContext("2d")!.drawImage(face.image, 0, 0, cv.width, cv.height);
  return cv.toDataURL("image/jpeg", 0.85);
}
