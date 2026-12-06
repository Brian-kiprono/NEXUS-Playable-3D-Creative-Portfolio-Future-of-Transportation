import { Sparkles, X, Zap } from 'lucide-react';
import { useNexusStore } from '@/src/stores/useNexusStore';

export function LaboratoryModal() {
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);
  const labWaveIntensity = useNexusStore((s) => s.labWaveIntensity);
  const setLabWaveIntensity = useNexusStore((s) => s.setLabWaveIntensity);
  const triggerLabPhysicsPulse = useNexusStore((s) => s.triggerLabPhysicsPulse);
  const audioEnabled = useNexusStore((s) => s.audioEnabled);
  const toggleAudio = useNexusStore((s) => s.toggleAudio);
  const teleportToZone = useNexusStore((s) => s.teleportToZone);

  if (overlayMode !== 'laboratory') return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lab-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0F141C] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="text-xs text-rose-400">Experimental Laboratory</div>
            <h2 id="lab-dialog-title" className="font-display mt-1 text-2xl font-bold text-white">
              Real-Time Shaders, Physics &amp; Procedural Audio
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOverlayMode('none')}
            aria-label="Close Laboratory dialog"
            className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {/* Experiment 1: GLSL Vertex Wave Shader */}
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-white">
                  01. GLSL Torus-Knot Vertex Displacement
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Adjusts real-time vertex displacement amplitude and Fresnel color interpolation on the 3D lab sculpture.
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-medium text-amber-400">
                {Math.round(labWaveIntensity * 100)}%
              </span>
            </div>
            <input
              type="range"
              aria-label="Shader displacement intensity"
              min={0}
              max={1.4}
              step={0.05}
              value={labWaveIntensity}
              onChange={(e) => setLabWaveIntensity(Number(e.target.value))}
              className="mt-3 w-full accent-amber-500"
            />
          </div>

          {/* Experiment 2: Rapier Rigid-Body Impulse */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div>
              <div className="text-sm font-semibold text-white">
                02. Rapier Rigid-Body Kinetic Stack
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Applies upward physics impulses to the 3D icosahedron stack or drive your rover directly into them.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerLabPhysicsPulse();
                teleportToZone('laboratory');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Trigger Impulse</span>
            </button>
          </div>

          {/* Experiment 3: Procedural Web Audio Synthesizer */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div>
              <div className="text-sm font-semibold text-white">
                03. Web Audio Harmonic Resonator
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Zero-asset dual-oscillator ambient synthesizer with interactive UI and EV propulsion sweep tones.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleAudio}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>{audioEnabled ? 'Mute Synthesizer' : 'Activate Synthesizer'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
