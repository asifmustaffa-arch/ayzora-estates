import { validateCompressedImageBlob } from './mediaValidation';

export interface StoredMediaUploadResult {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
}

/**
 * Modular storage interface so permanent storage (e.g. Cloudflare R2 via
 * Worker upload endpoint) can be plugged in without modifying UI components.
 */
export interface MediaStorageAdapter {
  readonly mode: 'in-memory-preview' | 'worker-object-storage';
  uploadCompressedImage(
    blob: Blob,
    filename: string,
    authorizedAdminToken?: string,
  ): Promise<StoredMediaUploadResult>;
  deleteStoredImage(mediaId: string, authorizedAdminToken?: string): Promise<void>;
}

/**
 * Development-only in-memory object URL adapter.
 * Does NOT persist across full browser reloads or provide permanent storage.
 */
export const devPreviewStorageAdapter: MediaStorageAdapter = {
  mode: 'in-memory-preview',
  async uploadCompressedImage(blob: Blob): Promise<StoredMediaUploadResult> {
    const error = validateCompressedImageBlob(blob);
    if (error) throw new Error(error);

    const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    return {
      id,
      url: URL.createObjectURL(blob),
      mimeType: blob.type || 'image/webp',
      sizeBytes: blob.size,
    };
  },
  async deleteStoredImage(): Promise<void> {
    // No remote object to delete in in-memory preview mode
  },
};
