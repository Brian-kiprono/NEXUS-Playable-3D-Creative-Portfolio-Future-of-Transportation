import {
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { getFirebaseClient } from '@/src/services/firebase/firebaseClient';
import type { AuthUserProfile } from '@/src/types';

export interface AuthService {
  readonly isConfigured: boolean;
  subscribe(listener: (user: AuthUserProfile | null) => void): () => void;
  signInWithEmail(email: string, password: string): Promise<AuthUserProfile>;
  signInWithGoogle(): Promise<AuthUserProfile>;
  requestPasswordReset(email: string): Promise<void>;
  logout(): Promise<void>;
}

async function resolveUserRole(uid: string): Promise<'admin' | 'viewer'> {
  const fb = getFirebaseClient();
  if (!fb) {
    return 'viewer';
  }
  try {
    const tokenResult = await fb.auth.currentUser?.getIdTokenResult();
    if (tokenResult?.claims?.role === 'admin' || tokenResult?.claims?.admin === true) {
      return 'admin';
    }
    const roleDoc = await getDoc(doc(fb.db, 'users', uid));
    if (roleDoc.exists() && roleDoc.data()?.role === 'admin') {
      return 'admin';
    }
  } catch {
    return 'viewer';
  }
  return 'viewer';
}

async function mapFirebaseUser(user: User | null): Promise<AuthUserProfile | null> {
  if (!user) {
    return null;
  }
  const role = await resolveUserRole(user.uid);
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    role,
  };
}

class FirebaseAuthAdapter implements AuthService {
  readonly isConfigured = true;

  subscribe(listener: (user: AuthUserProfile | null) => void): () => void {
    const fb = getFirebaseClient();
    if (!fb) {
      listener(null);
      return () => undefined;
    }
    return onAuthStateChanged(fb.auth, (user) => {
      void mapFirebaseUser(user).then(listener);
    });
  }

  async signInWithEmail(email: string, password: string): Promise<AuthUserProfile> {
    const fb = getFirebaseClient();
    if (!fb) {
      throw new Error('Firebase authentication is not configured.');
    }
    const cred = await signInWithEmailAndPassword(fb.auth, email, password);
    const mapped = await mapFirebaseUser(cred.user);
    if (!mapped) {
      throw new Error('Unable to resolve authenticated user profile.');
    }
    return mapped;
  }

  async signInWithGoogle(): Promise<AuthUserProfile> {
    const fb = getFirebaseClient();
    if (!fb) {
      throw new Error('Firebase authentication is not configured.');
    }
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(fb.auth, provider);
    const mapped = await mapFirebaseUser(cred.user);
    if (!mapped) {
      throw new Error('Unable to resolve authenticated user profile.');
    }
    return mapped;
  }

  async requestPasswordReset(email: string): Promise<void> {
    const fb = getFirebaseClient();
    if (!fb) {
      throw new Error('Firebase authentication is not configured.');
    }
    await sendPasswordResetEmail(fb.auth, email);
  }

  async logout(): Promise<void> {
    const fb = getFirebaseClient();
    if (!fb) {
      return;
    }
    await signOut(fb.auth);
  }
}

class UnconfiguredAuthAdapter implements AuthService {
  readonly isConfigured = false;

  subscribe(listener: (user: AuthUserProfile | null) => void): () => void {
    listener(null);
    return () => undefined;
  }

  async signInWithEmail(): Promise<AuthUserProfile> {
    throw new Error(
      'Authentication requires Firebase credentials in .env.local. Fake login is intentionally disabled.',
    );
  }

  async signInWithGoogle(): Promise<AuthUserProfile> {
    throw new Error(
      'Google authentication requires Firebase credentials in .env.local.',
    );
  }

  async requestPasswordReset(): Promise<void> {
    throw new Error('Password reset requires Firebase authentication configuration.');
  }

  async logout(): Promise<void> {
    return;
  }
}

export function createAuthService(): AuthService {
  return getFirebaseClient() ? new FirebaseAuthAdapter() : new UnconfiguredAuthAdapter();
}
