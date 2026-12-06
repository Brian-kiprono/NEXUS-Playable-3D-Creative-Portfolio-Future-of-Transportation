import { Accessibility, Volume2, VolumeX, X } from 'lucide-react';
import { useNexusStore } from '@/src/stores/useNexusStore';
import type { QualityMode } from '@/src/types';

export function ControlsGuideModal() {
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const experienceMode = useNexusStore((s) => s.experienceMode);
  const quality = useNexusStore((s) => s.quality);
  const audioEnabled = useNexusStore((s) => s.audioEnabled);
  const audioVolume = useNexusStore((s) => s.audioVolume);
  const reducedMotion = useNexusStore((s) => s.reducedMotion);

  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);
  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);
  const setQuality = useNexusStore((s) => s.setQuality);
  const toggleAudio = useNexusStore((s) => s.toggleAudio);
  const setAudioVolume = useNexusStore((s) => s.setAudioVolume);
  const setReducedMotion = useNexusStore((s) => s.setReducedMotion);

  if (overlayMode !== 'controls') return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="controls-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nexus-scroll max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0F141C] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="text-xs text-amber-400">Navigation, Audio &amp; Accessibility</div>
            <h2 id="controls-dialog-title" className="font-display mt-1 text-2xl font-bold text-white">
              Controls &amp; Experience Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOverlayMode('none')}
            aria-label="Close Controls dialog"
            className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Keyboard & Touch Guide */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
            <div className="font-semibold text-white">Desktop Controls</div>
            <dl className="mt-3 space-y-2 text-slate-300">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Move Explorer</dt>
                <dd className="font-mono-tabular text-white">WASD / Arrows</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Sprint / Jump</dt>
                <dd className="font-mono-tabular text-white">Shift / Space</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Orbit Camera</dt>
                <dd className="font-mono-tabular text-white">Drag + Scroll</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Interact / Close</dt>
                <dd className="font-mono-tabular text-white">E / Escape</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Toggle Dock</dt>
                <dd className="font-mono-tabular text-white">H</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs">
            <div className="font-semibold text-white">Touch &amp; Direct Navigation</div>
            <p className="mt-2 leading-relaxed text-slate-300">
              Use the bottom-left virtual thumbstick to steer, drag anywhere on the canvas to orbit the camera, and tap the top navigation links or bottom dock to teleport directly to any exhibition without walking.
            </p>
          </div>
        </div>

        {/* Rendering Quality, Audio & 2D Mode */}
        <div className="mt-5 space-y-4 border-t border-white/10 pt-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-white">3D Rendering Quality</div>
              <div className="text-slate-400">Adjusts pixel ratio and shadow map resolution.</div>
            </div>
            <div className="flex gap-1 rounded-lg bg-white/5 p-1">
              {(['HIGH', 'BALANCED', 'LOW'] as QualityMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setQuality(mode)}
                  className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                    quality === mode
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-white">Procedural Web Audio</div>
              <div className="text-slate-400">Optional ambient pad and subtle UI/vehicle feedback.</div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                aria-label="Master audio volume"
                min={0}
                max={1}
                step={0.05}
                value={audioVolume}
                onChange={(e) => setAudioVolume(Number(e.target.value))}
                className="w-24 accent-amber-500"
              />
              <button
                type="button"
                onClick={toggleAudio}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-medium text-white hover:bg-white/10"
              >
                {audioEnabled ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                    <span>Mute</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                    <span>Enable Audio</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-white">Reduced Motion &amp; 2D Mode</div>
              <div className="text-slate-400">
                Disable continuous camera rotation or switch to the accessible 2D portfolio overview.
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setReducedMotion(!reducedMotion)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium ${
                  reducedMotion
                    ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                    : 'border-white/15 bg-white/5 text-slate-300'
                }`}
              >
                <Accessibility className="h-3.5 w-3.5" />
                <span>{reducedMotion ? 'Reduced Motion: On' : 'Reduced Motion: Off'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setExperienceMode(
                    experienceMode === 'fallback-2d' ? 'world' : 'fallback-2d',
                  )
                }
                className="rounded-lg bg-slate-200 px-3 py-1.5 font-semibold text-slate-950 hover:bg-white"
              >
                {experienceMode === 'fallback-2d' ? 'Return to 3D World' : 'Switch to 2D Overview'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
