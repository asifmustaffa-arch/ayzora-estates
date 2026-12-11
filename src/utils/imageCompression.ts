import {
  MEDIA_VALIDATION_RULES,
  validateCompressedImageBlob,
  validateRawImageFile,
} from '../services/api/mediaValidation';

export interface CompressedImageResult {
  blob: Blob;
  previewUrl: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  originalSizeBytes: number;
}

function encodeWebP(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type !== 'image/webp') {
          reject(new Error('WebP image encoding failed.'));
          return;
        }

        resolve(blob);
      },
      'image/webp',
      quality,
    );
  });
}

export async function compressImageToWebP(
  file: File,
  options?: {
    maxDimension?: number;
    quality?: number;
  },
): Promise<CompressedImageResult> {
  const rawError = validateRawImageFile(file);

  if (rawError) {
    throw new Error(rawError);
  }

  const maxDimension = Math.min(
    4096,
    Math.max(1, options?.maxDimension ?? 3200),
  );

  const initialQuality = Math.min(
    1,
    Math.max(0.65, options?.quality ?? 0.95),
  );

  const maxBytes =
    MEDIA_VALIDATION_RULES.maxCompressedFileSizeBytes;

  const bitmap = await createImageBitmap(file);

  const canvas = document.createElement('canvas');

  try {
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Canvas is unavailable.');
    }

    const originalDimension = Math.max(
      bitmap.width,
      bitmap.height,
    );

    const dimensions = [1, 0.9, 0.8, 0.7];

    const qualities = [
      initialQuality,
      0.90,
      0.85,
      0.80,
      0.75,
      0.70,
      0.65,
    ].filter((quality) => quality <= initialQuality);

    for (const factor of dimensions) {
      const scale = Math.min(
        1,
        (maxDimension * factor) / originalDimension,
      );

      const width = Math.max(
        1,
        Math.round(bitmap.width * scale),
      );

      const height = Math.max(
        1,
        Math.round(bitmap.height * scale),
      );

      canvas.width = width;
      canvas.height = height;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      ctx.drawImage(bitmap, 0, 0, width, height);

      for (const quality of qualities) {
        const blob = await encodeWebP(canvas, quality);

        if (blob.size > maxBytes) {
          continue;
        }

        const error = validateCompressedImageBlob(blob);

        if (error) {
          throw new Error(error);
        }

        return {
          blob,
          previewUrl: URL.createObjectURL(blob),
          mimeType: blob.type,
          sizeBytes: blob.size,
          width,
          height,
          originalSizeBytes: file.size,
        };
      }
    }

    throw new Error(
      'Unable to compress this image below 1 MB within the quality limits. Please use a clearer or smaller source image.',
    );
  } finally {
    bitmap.close();

    canvas.width = 0;
    canvas.height = 0;
  }
}
