import { useState } from 'react';
import { X } from 'lucide-react';
import { SKILL_CATEGORIES } from '@/src/data/portfolio';
import { useNexusStore } from '@/src/stores/useNexusStore';
import type { SkillCategoryId } from '@/src/types';

export function SkillsModal() {
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);
  const [filterId, setFilterId] = useState<'all' | SkillCategoryId>('all');

  if (overlayMode !== 'skills') return null;

  const visibleSkills =
    filterId === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((c) => c.id === filterId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skills-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nexus-scroll max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0F141C] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="text-xs text-amber-400">
              Capabilities Observatory · Editable Capability Registry
            </div>
            <h2 id="skills-dialog-title" className="font-display mt-1 text-2xl font-bold text-white">
              Technical Disciplines &amp; Stack
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOverlayMode('none')}
            aria-label="Close Skills dialog"
            className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilterId('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              filterId === 'all'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            All Categories (9)
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterId(cat.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filterId === cat.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {visibleSkills.map((cat) => (
            <section
              key={cat.id}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <div
                className="text-xs font-semibold"
                style={{ color: cat.accentHex }}
              >
                {cat.title}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {cat.summary}
              </p>
              <ul className="mt-3 space-y-1 border-t border-white/10 pt-3 text-xs text-slate-200">
                {cat.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
