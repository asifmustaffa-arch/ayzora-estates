export const MEDIA_VALIDATION_RULES = {
  maxImagesPerProperty: 10,
  maxRawFileSizeBytes: 10 * 1024 * 1024,
  maxCompressedFileSizeBytes: 1024 * 1024,
  allowedInputMimeTypes: [
    'image/jpeg',
    'image/png',
    'image/webp',
  ] as const,
  allowedStoredMimeTypes: ['image/webp'] as const,
} as const;

export function validateRawImageFile(file: File): string | null {
  if (file.size === 0) {
    return 'The selected file is empty.';
  }

  if (
    !MEDIA_VALIDATION_RULES.allowedInputMimeTypes.includes(
      file.type as (typeof MEDIA_VALIDATION_RULES.allowedInputMimeTypes)[number],
    )
  ) {
    return 'Unsupported file type. Allowed formats: JPEG, PNG, WebP.';
  }

  if (file.size > MEDIA_VALIDATION_RULES.maxRawFileSizeBytes) {
    return 'The selected file exceeds the 10 MB upload limit.';
  }

  return null;
}

export function validateCompressedImageBlob(
  blob: Blob,
): string | null {
  if (blob.size === 0) {
    return 'Compressed image is empty.';
  }

  if (blob.type !== 'image/webp') {
    return 'Compressed image must be in WebP format.';
  }

  if (blob.size > MEDIA_VALIDATION_RULES.maxCompressedFileSizeBytes) {
    return 'Compressed image exceeds the 1 MB storage limit.';
  }

  return null;
}

export function validatePropertyImageCount(
  currentCount: number,
  incomingCount: number,
): string | null {
  if (
    currentCount + incomingCount >
    MEDIA_VALIDATION_RULES.maxImagesPerProperty
  ) {
    return `Maximum ${MEDIA_VALIDATION_RULES.maxImagesPerProperty} images allowed per property.`;
  }

  return null;
}
