import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Lock, LogOut, ShieldCheck, Upload, X } from 'lucide-react';
import { createAuthService } from '@/src/services/auth/authService';
import { isContactEndpointConfigured, isFirebaseConfigured } from '@/src/services/config/env';
import { createPortfolioRepository } from '@/src/services/database/repository';
import { createStorageService } from '@/src/services/storage/storageService';
import { useNexusStore } from '@/src/stores/useNexusStore';
import type { AuthUserProfile, ContactSubmission } from '@/src/types';
import { validateUploadFile } from '@/src/utils/security';

export function AdminPanelModal() {
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);

  const authService = useMemo(() => createAuthService(), []);
  const storageService = useMemo(() => createStorageService(), []);
  const repository = useMemo(() => createPortfolioRepository(), []);

  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [messages, setMessages] = useState<ContactSubmission[]>([]);

  useEffect(() => {
    if (overlayMode !== 'admin') return;
    const unsub = authService.subscribe((profile) => {
      setUser(profile);
    });
    return unsub;
  }, [overlayMode, authService]);

  useEffect(() => {
    if (overlayMode === 'admin' && user?.role === 'admin') {
      void repository.getRecentContactMessages().then(setMessages);
    }
  }, [overlayMode, user, repository]);

  if (overlayMode !== 'admin') return null;

  const firebaseReady = isFirebaseConfigured();

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      await authService.signInWithEmail(email, password);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      await authService.signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  const handleFileCheck = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUploadFile(file);
    if (!check.valid) {
      setUploadStatus(`Blocked: ${check.error}`);
      return;
    }
    if (!storageService.isConfigured || user?.role !== 'admin') {
      setUploadStatus(
        'Validation passed locally (MIME & size verified), but upload is locked until Firebase Admin authentication is active.',
      );
      return;
    }
    try {
      const uploaded = await storageService.uploadAsset('vehicles', file);
      setUploadStatus(`Uploaded securely to ${uploaded.path}`);
    } catch (err) {
      setUploadStatus(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nexus-scroll max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0F141C] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="text-xs text-amber-400">Backend &amp; Administration Architecture</div>
            <h2 id="admin-dialog-title" className="font-display mt-1 text-2xl font-bold text-white">
              Security, Storage &amp; Admin Readiness
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOverlayMode('none')}
            aria-label="Close Admin dialog"
            className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Honest Status Overview */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
            <div className="font-semibold text-white">Firebase Auth, Firestore &amp; Storage</div>
            <div className="mt-1 text-slate-300">
              {firebaseReady ? 'Configured via VITE_FIREBASE_*' : 'Not configured (Local-First Mode)'}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
            <div className="font-semibold text-white">Contact Endpoint</div>
            <div className="mt-1 text-slate-300">
              {isContactEndpointConfigured() ? 'Configured via VITE_CONTACT_ENDPOINT' : 'Not configured'}
            </div>
          </div>
        </div>

        {!firebaseReady ? (
          <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 text-xs text-slate-200">
            <div className="flex items-center gap-2 font-semibold text-amber-300">
              <Lock className="h-4 w-4" />
              <span>Administrative Operations Intentionally Disabled</span>
            </div>
            <p className="mt-2 leading-relaxed text-slate-300">
              Because Firebase credentials are not configured in <code className="text-amber-200">.env.local</code>,
              NEXUS operates in local-first public mode and refuses fake client-side login or unauthenticated admin writes.
            </p>
            <p className="mt-2 leading-relaxed text-slate-300">
              To activate real authentication, contact inbox reads, and protected vehicle/project uploads, add{' '}
              <code className="text-amber-200">VITE_FIREBASE_API_KEY</code>,{' '}
              <code className="text-amber-200">VITE_FIREBASE_AUTH_DOMAIN</code>,{' '}
              <code className="text-amber-200">VITE_FIREBASE_PROJECT_ID</code>,{' '}
              <code className="text-amber-200">VITE_FIREBASE_STORAGE_BUCKET</code>, and{' '}
              <code className="text-amber-200">VITE_FIREBASE_APP_ID</code>, then deploy the included{' '}
              <code className="text-amber-200">firestore.rules</code> and <code className="text-amber-200">storage.rules</code>.
            </p>
          </div>
        ) : !user ? (
          <div className="mt-5 space-y-4 rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-amber-400" />
              <span>Administrator Sign-In</span>
            </div>
            <form onSubmit={handleEmailLogin} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin email"
                className="w-full rounded-lg border border-white/15 bg-[#151B24] px-3 py-2 text-sm text-white"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-white/15 bg-[#151B24] px-3 py-2 text-sm text-white"
              />
              {authError && <p className="text-xs text-rose-400">{authError}</p>}
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Sign In with Email
                </button>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                >
                  Sign In with Google
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
              <div>
                <div className="font-semibold text-white">
                  Signed in as {user.email ?? user.uid}
                </div>
                <div className="text-slate-400">Verified Role: {user.role}</div>
              </div>
              <button
                type="button"
                onClick={() => authService.logout()}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-slate-300 hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {user.role === 'admin' ? (
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
                <div className="font-semibold text-white">Recent Firestore Inquiries</div>
                {messages.length === 0 ? (
                  <p className="mt-2 text-slate-400">No contact submissions recorded yet.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {messages.map((m) => (
                      <li key={m.id} className="border-b border-white/10 pb-2">
                        <div className="font-medium text-white">
                          {m.subject} — {m.name} ({m.email})
                        </div>
                        <p className="mt-0.5 text-slate-400">{m.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <p className="text-xs text-amber-300">
                Your account has viewer permissions. Admin role claims are required to inspect submissions or upload models.
              </p>
            )}
          </div>
        )}

        {/* Client-side Upload Security Validator Test */}
        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
          <div className="font-semibold text-white">Asset Upload Validation Guard</div>
          <p className="mt-1 text-slate-400">
            Validates MIME type (WebP, PNG, JPEG up to 5 MB; GLB up to 25 MB) before any cloud transfer is attempted.
          </p>
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 font-medium text-slate-200 hover:bg-white/10">
            <Upload className="h-3.5 w-3.5 text-amber-400" />
            <span>Test File Validation</span>
            <input type="file" onChange={handleFileCheck} className="sr-only" />
          </label>
          {uploadStatus && <p className="mt-2 text-amber-300">{uploadStatus}</p>}
        </div>
      </div>
    </div>
  );
}
