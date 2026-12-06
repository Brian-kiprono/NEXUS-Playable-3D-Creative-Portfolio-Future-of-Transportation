import type { UploadValidationResult } from '@/src/types';

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

/**
 * Validates and normalizes external URLs so dangerous protocols like
 * javascript: or data: can never be bound to links.
 */
export function sanitizeExternalUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Strips angle brackets and control characters from plain-text inputs.
 */
export function sanitizePlainText(input: string, maxLength = 2000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

const ALLOWED_UPLOAD_MIME_TYPES: Record<string, number> = {
  'image/webp': 5 * 1024 * 1024,
  'image/png': 5 * 1024 * 1024,
  'image/jpeg': 5 * 1024 * 1024,
  'model/gltf-binary': 25 * 1024 * 1024,
  'model/gltf+json': 10 * 1024 * 1024,
};

export function validateUploadFile(file: File): UploadValidationResult {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  // Fallback extension check when browsers omit GLB MIME type
  let effectiveType = file.type;
  const lowerName = file.name.toLowerCase();
  if (!effectiveType && lowerName.endsWith('.glb')) {
    effectiveType = 'model/gltf-binary';
  } else if (!effectiveType && lowerName.endsWith('.gltf')) {
    effectiveType = 'model/gltf+json';
  }

  const maxSize = ALLOWED_UPLOAD_MIME_TYPES[effectiveType];
  if (!maxSize) {
    return {
      valid: false,
      error: 'Unsupported file type. Allowed formats: WebP, PNG, JPEG, GLB, glTF.',
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'File appears to be empty.' };
  }

  if (file.size > maxSize) {
    const mb = Math.round(maxSize / (1024 * 1024));
    return {
      valid: false,
      error: `File exceeds the ${mb} MB limit for ${effectiveType}.`,
    };
  }

  return { valid: true };
}

export function sanitizeStorageSegment(name: string): string {
  return name
    .toLowerCase()
    .replace(/\.\.+/g, '.')
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}
