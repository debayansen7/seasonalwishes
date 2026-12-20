import fs from "node:fs/promises";
import path from "node:path";

/** Photos on the server's disk (DATA_DIR/photos). Fine for one server; swap for R2/S3 if we scale out. */
export class DiskPhotoStorage {
  constructor(private dir: string) {}
  async save(name: string, dataUrl: string): Promise<string> {
    const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(dataUrl);
    if (!m) throw new Error("bad photo");
    const ext = m[1] === "jpeg" ? "jpg" : m[1];
    const file = `${name}.${ext}`;
    await fs.mkdir(this.dir, { recursive: true });
    await fs.writeFile(path.join(this.dir, file), Buffer.from(m[2], "base64"));
    return file;
  }
  path(file: string) {
    return path.join(this.dir, path.basename(file));
  }
}
