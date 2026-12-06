import { useNexusStore } from '@/src/stores/useNexusStore';

/**
 * Follows the strict 3-zone Top Bar Contract:
 * [Brand Title] — [5 single-line nav links] — [1 primary action]
 */
export function TopNavBar() {
  const experienceMode = useNexusStore((s) => s.experienceMode);
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);

  const isWorld = experienceMode === 'world' && overlayMode === 'none';
  const isMobility = experienceMode === 'transportation' && overlayMode === 'none';

  return (
    <header className="pointer-events-auto relative z-30 flex h-14 w-full items-center justify-between gap-8 border-b border-white/10 bg-[#0A0D12]/90 px-4 sm:px-6">
      {/* Zone 1: Single-element Brand Wordmark */}
      <button
        type="button"
        onClick={() => {
          setOverlayMode('none');
          if (experienceMode !== 'fallback-2d') {
            setExperienceMode('world');
          }
        }}
        className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-white transition-colors hover:text-amber-400"
      >
        NEXUS
      </button>

      {/* Zone 2: 5 concise single-line navigation links */}
      <nav
        aria-label="Primary Navigation"
        className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex"
      >
        <button
          type="button"
          onClick={() => {
            setOverlayMode('none');
            setExperienceMode('world');
          }}
          className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
            isWorld
              ? 'border-amber-400 text-white'
              : 'border-transparent hover:border-white/30 hover:text-white'
          }`}
        >
          World
        </button>
        <button
          type="button"
          onClick={() => setOverlayMode('projects')}
          className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
            overlayMode === 'projects'
              ? 'border-amber-400 text-white'
              : 'border-transparent hover:border-white/30 hover:text-white'
          }`}
        >
          Projects
        </button>
        <button
          type="button"
          onClick={() => {
            setOverlayMode('none');
            setExperienceMode('transportation');
          }}
          className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
            isMobility
              ? 'border-amber-400 text-white'
              : 'border-transparent hover:border-white/30 hover:text-white'
          }`}
        >
          Mobility
        </button>
        <button
          type="button"
          onClick={() => setOverlayMode('skills')}
          className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
            overlayMode === 'skills'
              ? 'border-amber-400 text-white'
              : 'border-transparent hover:border-white/30 hover:text-white'
          }`}
        >
          Skills
        </button>
        <button
          type="button"
          onClick={() => setOverlayMode('contact')}
          className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
            overlayMode === 'contact'
              ? 'border-amber-400 text-white'
              : 'border-transparent hover:border-white/30 hover:text-white'
          }`}
        >
          Contact
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={() =>
            setOverlayMode(overlayMode === 'controls' ? 'none' : 'controls')
          }
          className="shrink-0 whitespace-nowrap rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
        >
          Controls
        </button>
      </div>
    </header>
  );
}
