/**
 * Face photos stay in the buyer's browser in v1 (design decision pending).
 * If share links should show the face, implement this with object storage
 * (Cloudflare R2, S3, Supabase Storage) with auto-delete after 30 days.
 */
export interface PhotoStorage {
  readonly enabled: boolean;
  save(shareId: string, image: Buffer, contentType: string): Promise<string>;
  remove(shareId: string): Promise<void>;
}

export class DisabledPhotoStorage implements PhotoStorage {
  readonly enabled = false;
  async save(): Promise<string> {
    throw new Error("Photo storage is disabled: photos stay on the buyer's device.");
  }
  async remove() {}
}
