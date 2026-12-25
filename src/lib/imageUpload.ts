import { supabase } from './supabase';

export const MAX_ORIGINAL_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_COMPRESSED_IMAGE_BYTES = 4.5 * 1024 * 1024; // 4.5 MB safety cap after compression
export const DEFAULT_MAX_DIMENSION = 1600;
export const DEFAULT_JPEG_QUALITY = 0.82;

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i;

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  // Android Chrome occasionally omits MIME type for gallery/camera selections
  if ((!file.type || file.type === 'application/octet-stream') && IMAGE_EXT_REGEX.test(file.name)) {
    return true;
  }
  return false;
}

function getSafeFilenameBase(raw: string): string {
  return (
    raw
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'image'
  );
}

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function decodeImageForCanvas(file: File): Promise<DecodedImage> {
  // Prefer createImageBitmap with EXIF orientation support so Android/iPhone photos stay upright
  if (typeof window.createImageBitmap === 'function') {
    try {
      const bitmap = await window.createImageBitmap(file, {
        imageOrientation: 'from-image',
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback below for browsers/formats where createImageBitmap fails
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('This image format could not be read by your browser.'));
      el.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function encodeCanvasToBlob(
  decoded: DecodedImage,
  maxDimension: number,
  quality: number
): Promise<Blob> {
  const longestSide = Math.max(decoded.width, decoded.height);
  const scale = longestSide > maxDimension ? maxDimension / longestSide : 1;
  const targetWidth = Math.max(1, Math.round(decoded.width * scale));
  const targetHeight = Math.max(1, Math.round(decoded.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image compression.');
  }

  // Paint white backdrop so transparent PNGs convert cleanly to JPEG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(decoded.source, 0, 0, targetWidth, targetHeight);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error('Failed to compress image in browser.'));
        }
      },
      'image/jpeg',
      quality
    );
  });

  // Free backing memory immediately (important for Android Chrome batch uploads)
  canvas.width = 0;
  canvas.height = 0;

  return blob;
}

export interface CompressedImageResult {
  blob: Blob;
  contentType: string;
  extension: string;
  originalBytes: number;
  compressedBytes: number;
}

/**
 * Compresses and resizes a camera/gallery photo client-side before upload.
 * Accepts original files up to 25 MB, caps longest side at 1600px, and encodes JPEG @ 0.82.
 */
export async function compressImageFile(
  file: File,
  maxDimension = DEFAULT_MAX_DIMENSION,
  quality = DEFAULT_JPEG_QUALITY
): Promise<CompressedImageResult> {
  if (!isImageFile(file)) {
    throw new Error(`"${file.name}" is not a valid image file.`);
  }

  if (file.size > MAX_ORIGINAL_IMAGE_BYTES) {
    throw new Error(
      `"${file.name}" is ${formatFileSize(file.size)}. Please choose an image under 25 MB.`
    );
  }

  const decoded = await decodeImageForCanvas(file);
  try {
    let blob = await encodeCanvasToBlob(decoded, maxDimension, quality);

    // Extra pass if the first compression result is still unexpectedly large
    if (blob.size > MAX_COMPRESSED_IMAGE_BYTES) {
      blob = await encodeCanvasToBlob(decoded, 1280, 0.65);
    }

    if (blob.size > MAX_COMPRESSED_IMAGE_BYTES) {
      throw new Error(
        `"${file.name}" is still too large (${formatFileSize(blob.size)}) after compression. Please choose a smaller picture.`
      );
    }

    return {
      blob,
      contentType: 'image/jpeg',
      extension: 'jpg',
      originalBytes: file.size,
      compressedBytes: blob.size,
    };
  } finally {
    decoded.cleanup();
  }
}

export type UploadStage = 'compressing' | 'uploading' | 'done' | 'error';

export interface UploadedImageResult {
  publicUrl: string;
  originalBytes: number;
  compressedBytes: number;
  bucketUsed: string;
}

/**
 * Compresses an image file and uploads it to Supabase Storage with stage callbacks.
 */
export async function compressAndUploadImage(
  file: File,
  bucket: string,
  baseName: string,
  options?: {
    folder?: string;
    fallbackBuckets?: string[];
    onStage?: (stage: UploadStage, progressPct: number) => void;
  }
): Promise<UploadedImageResult> {
  const onStage = options?.onStage;
  onStage?.('compressing', 15);

  const compressed = await compressImageFile(file);
  onStage?.('uploading', 55);

  const safeBase = getSafeFilenameBase(baseName);
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const folderPrefix = options?.folder ? `${options.folder.replace(/\/+$/, '')}/` : '';
  const filePath = `${folderPrefix}${safeBase}-${uniqueSuffix}.${compressed.extension}`;

  const bucketsToTry = [bucket, ...(options?.fallbackBuckets ?? [])];
  let lastError: unknown = null;

  for (const targetBucket of bucketsToTry) {
    const { error: uploadError } = await supabase.storage
      .from(targetBucket)
      .upload(filePath, compressed.blob, {
        upsert: true,
        contentType: compressed.contentType,
        cacheControl: '3600',
      });

    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from(targetBucket)
        .getPublicUrl(filePath);
      onStage?.('done', 100);
      return {
        publicUrl: urlData.publicUrl,
        originalBytes: compressed.originalBytes,
        compressedBytes: compressed.compressedBytes,
        bucketUsed: targetBucket,
      };
    }

    lastError = uploadError;
    const msg = String(uploadError.message || '').toLowerCase();
    // Only try fallback bucket if the primary bucket itself does not exist
    if (!msg.includes('bucket') && !msg.includes('not found')) {
      break;
    }
  }

  onStage?.('error', 0);
  throw lastError instanceof Error
    ? lastError
    : new Error('Unable to upload picture to storage.');
}
