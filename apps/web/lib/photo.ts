/** Shrink a chosen photo in the browser to a JPEG data URL (max 1000px side), so uploads stay small. */
export async function shrinkPhoto(file: File, max = 1000): Promise<string> {
  if (!/^image\//.test(file.type)) throw new Error("Pick a photo (JPEG, PNG or HEIC from your gallery).");
  if (file.size > 25 * 1024 * 1024) throw new Error("That photo is over 25 MB. Pick a smaller one.");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => fail(new Error("Couldn't read that photo. Try a JPEG or PNG."));
      i.src = url;
    });
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * s);
    c.height = Math.round(img.naturalHeight * s);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
