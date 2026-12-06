import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getEnvironmentConfig } from '@/src/services/config/env';
import { getFirebaseClient } from '@/src/services/firebase/firebaseClient';
import type { ContactSubmission } from '@/src/types';
import { sanitizeExternalUrl, sanitizePlainText } from '@/src/utils/security';

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  general?: string;
}

export interface ContactSubmitResult {
  ok: boolean;
  errors?: ContactValidationErrors;
  submission?: ContactSubmission;
  modeDescription: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
let lastSubmitTimestamp = 0;
const SUBMIT_COOLDOWN_MS = 8000;

export function resetContactRateLimitForTesting(): void {
  lastSubmitTimestamp = 0;
}

export function validateContactInput(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}): ContactValidationErrors {
  const errors: ContactValidationErrors = {};

  if (input.honeypot && input.honeypot.trim().length > 0) {
    errors.general = 'Submission blocked by spam verification.';
    return errors;
  }

  const name = sanitizePlainText(input.name, 100);
  const email = input.email.trim();
  const subject = sanitizePlainText(input.subject, 160);
  const message = sanitizePlainText(input.message, 2500);

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (subject.length < 3) {
    errors.subject = 'Please add a concise subject (at least 3 characters).';
  }
  if (message.length < 15) {
    errors.message = 'Please write a message of at least 15 characters.';
  }

  return errors;
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}): Promise<ContactSubmitResult> {
  const errors = validateContactInput(input);
  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
      modeDescription: 'Validation failed',
    };
  }

  const now = Date.now();
  if (now - lastSubmitTimestamp < SUBMIT_COOLDOWN_MS) {
    return {
      ok: false,
      errors: {
        general: 'Please wait a few seconds before sending another inquiry.',
      },
      modeDescription: 'Rate limit active',
    };
  }

  const sanitized: ContactSubmission = {
    name: sanitizePlainText(input.name, 100),
    email: input.email.trim().slice(0, 180),
    subject: sanitizePlainText(input.subject, 160),
    message: sanitizePlainText(input.message, 2500),
    createdAt: new Date().toISOString(),
    source: 'local-preview',
  };

  const env = getEnvironmentConfig();
  const safeEndpoint = sanitizeExternalUrl(env.contactEndpoint);

  if (safeEndpoint) {
    try {
      const response = await fetch(safeEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(sanitized),
      });

      if (!response.ok) {
        return {
          ok: false,
          errors: {
            general: `Contact service responded with status ${response.status}. Please use direct email instead.`,
          },
          modeDescription: 'Endpoint error',
        };
      }

      lastSubmitTimestamp = now;
      return {
        ok: true,
        submission: { ...sanitized, source: 'endpoint' },
        modeDescription: 'Delivered to configured contact endpoint.',
      };
    } catch {
      return {
        ok: false,
        errors: {
          general: 'Unable to reach the configured contact endpoint. Check your network or email directly.',
        },
        modeDescription: 'Network error',
      };
    }
  }

  const fb = getFirebaseClient();
  if (fb) {
    try {
      const docRef = await addDoc(collection(fb.db, 'contact_messages'), {
        name: sanitized.name,
        email: sanitized.email,
        subject: sanitized.subject,
        message: sanitized.message,
        createdAt: serverTimestamp(),
      });
      lastSubmitTimestamp = now;
      return {
        ok: true,
        submission: { ...sanitized, id: docRef.id, source: 'firestore' },
        modeDescription: 'Saved to Firestore contact_messages collection.',
      };
    } catch {
      return {
        ok: false,
        errors: {
          general: 'Firestore rejected the submission. Verify firestore.rules permissions or send via email.',
        },
        modeDescription: 'Firestore error',
      };
    }
  }

  // Honest local-first fallback: never pretend an email was delivered to a remote server
  lastSubmitTimestamp = now;
  return {
    ok: true,
    submission: sanitized,
    modeDescription:
      'Local preview mode: validated locally without a cloud backend. Use the mailto action below to open your email client, or configure VITE_CONTACT_ENDPOINT / Firebase.',
  };
}
