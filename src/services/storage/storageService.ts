import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getFirebaseClient } from '@/src/services/firebase/firebaseClient';
import type { UploadedAssetRecord } from '@/src/types';
import { sanitizeStorageSegment, validateUploadFile } from '@/src/utils/security';

export interface StorageService {
  readonly isConfigured: boolean;
  uploadAsset(
    folder: 'vehicles' | 'projects' | 'media',
    file: File,
  ): Promise<UploadedAssetRecord>;
}

class FirebaseStorageAdapter implements StorageService {
  readonly isConfigured = true;

  async uploadAsset(
    folder: 'vehicles' | 'projects' | 'media',
    file: File,
  ): Promise<UploadedAssetRecord> {
    const fb = getFirebaseClient();
    if (!fb) {
      throw new Error('Firebase Storage is not configured.');
    }
    if (!fb.auth.currentUser) {
      throw new Error('Authenticated admin session required before uploading assets.');
    }
    const validation = validateUploadFile(file);
    if (!validation.valid) {
      throw new Error(validation.error ?? 'Invalid file.');
    }

    const safeName = sanitizeStorageSegment(file.name);
    const objectPath = `nexus/${folder}/${Date.now()}_${safeName}`;
    const storageRef = ref(fb.storage, objectPath);

    await uploadBytes(storageRef, file, {
      contentType: file.type || 'application/octet-stream',
    });
    const url = await getDownloadURL(storageRef);

    return {
      id: objectPath,
      name: safeName,
      path: objectPath,
      url,
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
    };
  }
}

class DisabledStorageAdapter implements StorageService {
  readonly isConfigured = false;

  async uploadAsset(
    _folder: 'vehicles' | 'projects' | 'media',
    file: File,
  ): Promise<UploadedAssetRecord> {
    const validation = validateUploadFile(file);
    if (!validation.valid) {
      throw new Error(validation.error ?? 'Invalid file.');
    }
    throw new Error(
      'Cloud storage is disabled because Firebase Storage environment variables are not configured.',
    );
  }
}

export function createStorageService(): StorageService {
  return getFirebaseClient() ? new FirebaseStorageAdapter() : new DisabledStorageAdapter();
}
