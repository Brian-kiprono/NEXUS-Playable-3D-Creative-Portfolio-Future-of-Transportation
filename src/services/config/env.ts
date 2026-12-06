export interface AppEnvironmentConfig {
  appUrl: string;
  contactEndpoint: string | null;
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  } | null;
}

function cleanEnvValue(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('MY_')) {
    return '';
  }
  return trimmed;
}

export function getEnvironmentConfig(): AppEnvironmentConfig {
  const env = import.meta.env ?? {};

  const apiKey = cleanEnvValue(env.VITE_FIREBASE_API_KEY);
  const authDomain = cleanEnvValue(env.VITE_FIREBASE_AUTH_DOMAIN);
  const projectId = cleanEnvValue(env.VITE_FIREBASE_PROJECT_ID);
  const storageBucket = cleanEnvValue(env.VITE_FIREBASE_STORAGE_BUCKET);
  const messagingSenderId = cleanEnvValue(env.VITE_FIREBASE_MESSAGING_SENDER_ID);
  const appId = cleanEnvValue(env.VITE_FIREBASE_APP_ID);

  const hasFirebase = Boolean(apiKey && authDomain && projectId && appId);

  return {
    appUrl: cleanEnvValue(env.VITE_APP_URL) || 'http://localhost:3000',
    contactEndpoint: cleanEnvValue(env.VITE_CONTACT_ENDPOINT) || null,
    firebase: hasFirebase
      ? {
          apiKey,
          authDomain,
          projectId,
          storageBucket,
          messagingSenderId,
          appId,
        }
      : null,
  };
}

export function isFirebaseConfigured(): boolean {
  return getEnvironmentConfig().firebase !== null;
}

export function isContactEndpointConfigured(): boolean {
  return getEnvironmentConfig().contactEndpoint !== null;
}
