import { describe, expect, it } from 'vitest';
import {
  sanitizeExternalUrl,
  sanitizePlainText,
  sanitizeStorageSegment,
  validateUploadFile,
} from '@/src/utils/security';

describe('Security Utilities', () => {
  it('allows safe https, http, and mailto URLs and blocks javascript/data schemes', () => {
    expect(sanitizeExternalUrl('https://github.com/nexus')).toBe('https://github.com/nexus');
    expect(sanitizeExternalUrl('mailto:hello@example.com')).toBe('mailto:hello@example.com');
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeExternalUrl('')).toBeNull();
  });

  it('strips angle brackets and control chars in plain text sanitization', () => {
    expect(sanitizePlainText('  <script>Hello</script>  ')).toBe('scriptHello/script');
    expect(sanitizePlainText('A'.repeat(20), 5)).toBe('AAAAA');
  });

  it('validates allowed image and GLB upload types and enforces size caps', () => {
    const validPng = new File(['png-bytes'], 'render.png', { type: 'image/png' });
    expect(validateUploadFile(validPng)).toEqual({ valid: true });

    const validGlb = new File(['glb-bytes'], 'vehicle.glb', { type: '' });
    expect(validateUploadFile(validGlb)).toEqual({ valid: true });

    const invalidExe = new File(['mz'], 'malware.exe', { type: 'application/x-msdownload' });
    expect(validateUploadFile(invalidExe).valid).toBe(false);

    const oversizedImg = new File([new Uint8Array(6 * 1024 * 1024)], 'huge.png', {
      type: 'image/png',
    });
    expect(validateUploadFile(oversizedImg).valid).toBe(false);
  });

  it('sanitizes storage path segments', () => {
    const cleaned = sanitizeStorageSegment('../../Aether GT-R!.glb');
    expect(cleaned).not.toContain('..');
    expect(cleaned).not.toContain('/');
    expect(sanitizeStorageSegment('My Car Model (Final).glb')).toBe('my-car-model-final-.glb');
  });
});
