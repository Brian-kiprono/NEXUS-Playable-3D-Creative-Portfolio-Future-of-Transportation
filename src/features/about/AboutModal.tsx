import { ShieldCheck, X } from 'lucide-react';
import { DEVELOPER_PROFILE } from '@/src/data/portfolio';
import { useNexusStore } from '@/src/stores/useNexusStore';
import { sanitizeExternalUrl } from '@/src/utils/security';

export function AboutModal() {
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);

  if (overlayMode !== 'about') return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nexus-scroll max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0F141C] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="text-xs text-amber-400">
              {DEVELOPER_PROFILE.location}
            </div>
            <h2 id="about-dialog-title" className="font-display mt-1 text-2xl font-bold text-white">
              {DEVELOPER_PROFILE.name} — {DEVELOPER_PROFILE.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOverlayMode('none')}
            aria-label="Close About dialog"
            className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-5 text-base leading-relaxed text-slate-200">
          {DEVELOPER_PROFILE.tagline}
        </p>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
          {DEVELOPER_PROFILE.bio.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-8 border-t border-white/10 pt-6">
          <h3 className="font-display text-sm font-semibold text-white">
            Engineering Philosophy
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {DEVELOPER_PROFILE.philosophy.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="text-sm font-semibold text-white">{item.title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-300">
            {DEVELOPER_PROFILE.socials.map((soc) => {
              const safeUrl = sanitizeExternalUrl(soc.url);
              return safeUrl ? (
                <a
                  key={soc.label}
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 hover:underline"
                >
                  {soc.label}
                </a>
              ) : null;
            })}
          </div>

          <button
            type="button"
            onClick={() => setOverlayMode('admin')}
            className="flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
            <span>Backend &amp; Admin Status</span>
          </button>
        </div>
      </div>
    </div>
  );
}
