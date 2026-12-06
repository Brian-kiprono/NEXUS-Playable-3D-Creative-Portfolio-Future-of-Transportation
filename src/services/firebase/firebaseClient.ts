import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getEnvironmentConfig } from '@/src/services/config/env';

export interface FirebaseBundle {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
}

let cachedBundle: FirebaseBundle | null = null;

/**
 * Initializes Firebase lazily ONLY when valid VITE_FIREBASE_* variables are provided.
 * Returns null in local-first mode so the portfolio operates without cloud credentials.
 */
export function getFirebaseClient(): FirebaseBundle | null {
  if (cachedBundle) {
    return cachedBundle;
  }
  const config = getEnvironmentConfig();
  if (!config.firebase) {
    return null;
  }
  const existingApps = getApps();
  const app = existingApps.length > 0 ? existingApps[0] : initializeApp(config.firebase);
  cachedBundle = {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
    storage: getStorage(app),
  };
  return cachedBundle;
}
