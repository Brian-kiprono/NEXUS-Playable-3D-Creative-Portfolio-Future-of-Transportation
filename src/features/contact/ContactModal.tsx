import { useState, type FormEvent } from 'react';
import { ExternalLink, Mail, Send, ShieldCheck, X } from 'lucide-react';
import { DEVELOPER_PROFILE } from '@/src/data/portfolio';
import {
  submitContactMessage,
  type ContactValidationErrors,
} from '@/src/services/api/contactService';
import {
  isContactEndpointConfigured,
  isFirebaseConfigured,
} from '@/src/services/config/env';
import { useNexusStore } from '@/src/stores/useNexusStore';
import { sanitizeExternalUrl } from '@/src/utils/security';

export function ContactModal() {
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);

  if (overlayMode !== 'contact') return null;

  const backendChannel = isContactEndpointConfigured()
    ? 'Configured REST Contact Endpoint'
    : isFirebaseConfigured()
      ? 'Firebase Firestore (contact_messages)'
      : 'Local Validation & Mailto Fallback (No cloud endpoint configured)';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setStatusMessage(null);
    setSubmittedOk(false);

    const result = await submitContactMessage({
      name,
      email,
      subject,
      message,
      honeypot,
    });

    setSubmitting(false);

    if (!result.ok) {
      setErrors(result.errors ?? {});
      return;
    }

    setSubmittedOk(true);
    setStatusMessage(result.modeDescription);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  const mailtoHref = sanitizeExternalUrl(
    `mailto:${DEVELOPER_PROFILE.email}?subject=${encodeURIComponent(subject || 'NEXUS Portfolio Inquiry')}`,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nexus-scroll max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0F141C] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="text-xs text-amber-400">Contact Sanctuary</div>
            <h2 id="contact-dialog-title" className="font-display mt-1 text-2xl font-bold text-white">
              Start a Conversation
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {DEVELOPER_PROFILE.availability}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOverlayMode('none')}
            aria-label="Close Contact dialog"
            className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Direct Channels */}
          <div className="space-y-4 md:col-span-5">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
              <div className="font-semibold text-white">Direct Email</div>
              {mailtoHref && (
                <a
                  href={mailtoHref}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-amber-400 hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span className="break-all">{DEVELOPER_PROFILE.email}</span>
                </a>
              )}
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
              <div className="font-semibold text-white">Profiles</div>
              <ul className="mt-2 space-y-2">
                {DEVELOPER_PROFILE.socials.map((s) => {
                  const safeUrl = sanitizeExternalUrl(s.url);
                  return safeUrl ? (
                    <li key={s.label}>
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-400"
                      >
                        <span>{s.label}: {s.handle}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
              <div className="font-semibold text-white">Delivery Mode</div>
              <p className="mt-1 text-slate-400">{backendChannel}</p>
              <button
                type="button"
                onClick={() => setOverlayMode('admin')}
                className="mt-3 inline-flex items-center gap-1.5 text-amber-400 hover:underline"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Open Admin &amp; Backend Status</span>
              </button>
            </div>
          </div>

          {/* Validated Inquiry Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-3.5 md:col-span-7">
            {/* Hidden anti-spam honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
            />

            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#151B24] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                placeholder="Your name"
              />
              {errors.name && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#151B24] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                placeholder="you@example.com"
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-300">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#151B24] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                placeholder="Project collaboration or engineering role"
              />
              {errors.subject && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.subject}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#151B24] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                placeholder="Tell me about your timeline, goals, or technical requirements..."
              />
              {errors.message && (
                <p role="alert" className="mt-1 text-xs text-rose-400">
                  {errors.message}
                </p>
              )}
            </div>

            {errors.general && (
              <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                {errors.general}
              </div>
            )}

            {submittedOk && statusMessage && (
              <div role="status" className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <p>{statusMessage}</p>
                {mailtoHref && (
                  <a
                    href={mailtoHref}
                    className="mt-2 inline-flex items-center gap-1 font-semibold text-amber-400 underline"
                  >
                    Open in Default Email Client
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? 'Validating...' : 'Send Inquiry'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
