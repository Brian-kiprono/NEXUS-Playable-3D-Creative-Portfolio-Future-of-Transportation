import {
  ChevronDown,
  ChevronUp,
  Compass,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEVELOPER_PROFILE, PORTFOLIO_PROJECTS, WORLD_ZONES } from '@/src/data/portfolio';
import { useNexusStore } from '@/src/stores/useNexusStore';
import type { QualityMode } from '@/src/types';

export function WorldBottomDock() {
  const activeZone = useNexusStore((s) => s.activeZone);
  const nearbyZone = useNexusStore((s) => s.nearbyZone);
  const nearbyProjectId = useNexusStore((s) => s.nearbyProjectId);
  const hudCollapsed = useNexusStore((s) => s.hudCollapsed);
  const quality = useNexusStore((s) => s.quality);
  const audioEnabled = useNexusStore((s) => s.audioEnabled);

  const teleportToZone = useNexusStore((s) => s.teleportToZone);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);
  const openProjectDetail = useNexusStore((s) => s.openProjectDetail);
  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);
  const setHudCollapsed = useNexusStore((s) => s.setHudCollapsed);
  const setQuality = useNexusStore((s) => s.setQuality);
  const toggleAudio = useNexusStore((s) => s.toggleAudio);

  const nearbyProject = PORTFOLIO_PROJECTS.find((p) => p.id === nearbyProjectId);
  const nearbyZoneMeta = WORLD_ZONES.find((z) => z.id === nearbyZone);
  const activeZoneMeta = WORLD_ZONES.find((z) => z.id === activeZone) ?? WORLD_ZONES[0];

  const handleOpenNearby = () => {
    if (nearbyProject) {
      openProjectDetail(nearbyProject.id);
    } else if (nearbyZone === 'transportation') {
      setExperienceMode('transportation');
    } else if (nearbyZone && nearbyZone !== 'arrival') {
      setOverlayMode(nearbyZone);
    }
  };

  return (
    <>
      {/* Minimal top-left orientation plaque (never blocks center viewport) */}
      <div className="pointer-events-none fixed left-4 top-18 z-20 max-w-xs sm:left-6">
        <div className="pointer-events-auto rounded-lg border border-white/10 bg-[#0F141C]/90 px-4 py-3">
          <div className="text-xs font-medium text-amber-400">
            {activeZoneMeta.title}
          </div>
          {activeZone === 'arrival' ? (
            <div className="mt-1">
              <h1 className="font-display text-base font-semibold text-white">
                {DEVELOPER_PROFILE.name}
              </h1>
              <p className="mt-0.5 text-xs text-slate-300">
                {DEVELOPER_PROFILE.title}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setExperienceMode('transportation')}
                  className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  Enter Mobility Hall
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayMode('projects')}
                  className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/10"
                >
                  View Projects
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-0.5 text-xs text-slate-300">{activeZoneMeta.subtitle}</p>
          )}
        </div>
      </div>

      {/* Contextual interaction prompt when rover approaches a station */}
      {(nearbyProject || (nearbyZoneMeta && nearbyZoneMeta.id !== 'arrival')) && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4">
          <button
            type="button"
            onClick={handleOpenNearby}
            className="pointer-events-auto flex items-center gap-3 rounded-lg border border-amber-400/50 bg-[#10151E]/95 px-4 py-2.5 text-xs font-medium text-white shadow-xl transition-transform hover:scale-[1.02]"
          >
            <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-slate-950">
              E
            </span>
            <span>
              {nearbyProject
                ? `Inspect ${nearbyProject.title}`
                : nearbyZoneMeta?.id === 'transportation'
                  ? 'Enter Future of Transportation Exhibition'
                  : `Open ${nearbyZoneMeta?.title}`}
            </span>
          </button>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setHudCollapsed(!hudCollapsed)}
          aria-expanded={!hudCollapsed}
          className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-md border border-white/12 bg-[#111620]/95 px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-white"
        >
          {hudCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show Dock</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Dock (H)</span>
            </>
          )}
        </button>

        {!hudCollapsed && (
          <div className="pointer-events-auto flex max-w-[96vw] flex-wrap items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#0F141C]/95 px-3 py-2 shadow-2xl">
            {/* Fast-Travel Destination Selector */}
            <div className="flex items-center gap-1 overflow-x-auto">
              <Compass className="mr-1 hidden h-4 w-4 shrink-0 text-amber-400 sm:block" />
              {WORLD_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() =>
                    zone.id === 'transportation'
                      ? setExperienceMode('transportation')
                      : teleportToZone(zone.id)
                  }
                  className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    activeZone === zone.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {zone.label}
                </button>
              ))}
            </div>

            <div className="hidden h-5 w-px bg-white/10 sm:block" />

            {/* Adaptive Quality Selector */}
            <div className="flex items-center gap-1 rounded-lg bg-white/5 p-0.5">
              {(['HIGH', 'BALANCED', 'LOW'] as QualityMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setQuality(mode)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                    quality === mode
                      ? 'bg-slate-200 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Audio & 2D Mode Actions */}
            <button
              type="button"
              onClick={toggleAudio}
              aria-label={audioEnabled ? 'Mute audio' : 'Enable ambient audio'}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-white/12 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
            >
              {audioEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span className="hidden sm:inline">{audioEnabled ? 'Audio On' : 'Audio Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setExperienceMode('fallback-2d')}
              className="shrink-0 whitespace-nowrap rounded-md border border-white/12 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              2D View
            </button>
          </div>
        )}
      </div>
    </>
  );
}
