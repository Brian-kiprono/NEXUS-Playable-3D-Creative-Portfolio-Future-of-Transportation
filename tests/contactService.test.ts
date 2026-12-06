import { beforeEach, describe, expect, it } from 'vitest';
import {
  resetContactRateLimitForTesting,
  submitContactMessage,
  validateContactInput,
} from '@/src/services/api/contactService';

describe('Contact Service', () => {
  beforeEach(() => {
    resetContactRateLimitForTesting();
  });

  it('rejects invalid name, email, subject, and short message', () => {
    const errors = validateContactInput({
      name: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'Too short',
    });

    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.subject).toBeDefined();
    expect(errors.message).toBeDefined();
  });

  it('blocks submissions that trigger the spam honeypot', () => {
    const errors = validateContactInput({
      name: 'Alex Mercer',
      email: 'alex@example.com',
      subject: 'Project Inquiry',
      message: 'This is a valid inquiry message with sufficient length.',
      honeypot: 'http://spam.example.com',
    });
    expect(errors.general).toContain('spam');
  });

  it('accepts valid input in local preview mode and enforces cooldown rate limit', async () => {
    const first = await submitContactMessage({
      name: 'Jordan Lee',
      email: 'jordan@example.com',
      subject: '3D Collaboration',
      message: 'Interested in collaborating on an interactive 3D mobility configurator.',
    });

    expect(first.ok).toBe(true);
    expect(first.submission?.source).toBe('local-preview');
    expect(first.modeDescription).toContain('Local preview mode');

    const secondImmediate = await submitContactMessage({
      name: 'Jordan Lee',
      email: 'jordan@example.com',
      subject: 'Follow-up',
      message: 'Sending another message immediately should hit the client cooldown.',
    });
    expect(secondImmediate.ok).toBe(false);
    expect(secondImmediate.errors?.general).toContain('wait');
  });
});
