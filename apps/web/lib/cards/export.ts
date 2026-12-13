import { renderCard, type Fonts } from "./render";
import { H, W, type CardDef, type RenderOptions } from "./types";

export const VIDEO_W = 1080;
export const VIDEO_H = 1920;
export const VIDEO_SECONDS = 6;

/** 4:5 image, 1080 x 1350: Instagram feed size. */
export function renderPng(card: CardDef, o: RenderOptions, f: Fonts): Promise<Blob> {
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  renderCard(cv.getContext("2d")!, card, 1.8, { ...o, envelope: null, sparks: [] }, f);
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("PNG export failed"))), "image/png"));
}

export function videoSupport(): { type: string; ext: "mp4" | "webm" } | null {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return null;
  const types = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  const type = types.find((t) => MediaRecorder.isTypeSupported(t));
  return type ? { type, ext: type.startsWith("video/mp4") ? "mp4" : "webm" } : null;
}

/**
 * 9:16 video, 1080 x 1920, 6 seconds: envelope opens, then the card plays.
 * For Reels, Stories and WhatsApp Status. Records in real time.
 */
export function recordVideo(card: CardDef, o: RenderOptions, f: Fonts, onProgress?: (p: number) => void): Promise<{ blob: Blob; ext: string }> {
  const sup = videoSupport();
  if (!sup) return Promise.reject(new Error("Video export isn't supported in this browser. Try Chrome, or download the image."));
  const out = document.createElement("canvas");
  out.width = VIDEO_W; out.height = VIDEO_H;
  const c = out.getContext("2d")!;
  const cardCv = document.createElement("canvas");
  cardCv.width = W; cardCv.height = H;
  const cc = cardCv.getContext("2d")!;
  const rec = new MediaRecorder(out.captureStream(30), { mimeType: sup.type, videoBitsPerSecond: 6_000_000 });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);

  return new Promise((resolve, reject) => {
    rec.onstop = () => resolve({ blob: new Blob(parts, { type: sup.type }), ext: sup.ext });
    rec.onerror = () => reject(new Error("Recording failed"));
    const start = performance.now();
    rec.start();
    const step = () => {
      const t = (performance.now() - start) / 1000;
      renderCard(cc, card, t, { ...o, sparks: [], envelope: Math.max(0, Math.min(1, (t - 1) / 0.9)), envelopeLabel: "For you" }, f);
      // Blurred copy fills the 9:16 frame, sharp card sits in the middle.
      c.save();
      c.filter = "blur(36px) brightness(.75)";
      c.drawImage(cardCv, -420, -90, VIDEO_H * (W / H), VIDEO_H + 180);
      c.restore();
      c.drawImage(cardCv, 0, (VIDEO_H - H) / 2, W, H);
      onProgress?.(Math.min(1, t / VIDEO_SECONDS));
      if (t < VIDEO_SECONDS) requestAnimationFrame(step);
      else rec.stop();
    };
    step();
  });
}

export function saveBlob(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** Opens the phone's share sheet with the file (WhatsApp, Instagram...). Returns false if not supported. */
export async function shareFile(blob: Blob, filename: string, text: string): Promise<boolean> {
  const file = new File([blob], filename, { type: blob.type });
  if (!navigator.canShare?.({ files: [file] })) return false;
  try {
    await navigator.share({ files: [file], text });
  } catch (e) {
    if ((e as Error).name !== "AbortError") throw e;
  }
  return true;
}
