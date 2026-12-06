import { useRef, useState } from 'react';
import { ArrowUp, Hand } from 'lucide-react';
import { useNexusStore } from '@/src/stores/useNexusStore';

export function MobileTouchControls() {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const setMobileInput = useNexusStore((s) => s.setMobileInput);
  const nearbyZone = useNexusStore((s) => s.nearbyZone);
  const nearbyProjectId = useNexusStore((s) => s.nearbyProjectId);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);
  const openProjectDetail = useNexusStore((s) => s.openProjectDetail);
  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);

  const handleTouchMove = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.4;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobOffset({ x: dx, y: dy });
    setMobileInput({ x: dx / maxR, y: dy / maxR });
  };

  const resetStick = () => {
    setKnobOffset({ x: 0, y: 0 });
    setMobileInput({ x: 0, y: 0 });
  };

  const canInteract = Boolean(
    nearbyProjectId || (nearbyZone && nearbyZone !== 'arrival'),
  );

  const handleInteract = () => {
    if (nearbyProjectId) {
      openProjectDetail(nearbyProjectId);
    } else if (nearbyZone === 'transportation') {
      setExperienceMode('transportation');
    } else if (nearbyZone && nearbyZone !== 'arrival') {
      setOverlayMode(nearbyZone);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-20 flex items-end justify-between px-4 md:hidden">
      {/* Virtual Thumbstick */}
      <div
        ref={padRef}
        role="application"
        aria-label="Virtual movement joystick"
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) handleTouchMove(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) handleTouchMove(t.clientX, t.clientY);
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
        className="pointer-events-auto relative flex h-24 w-24 touch-none items-center justify-center rounded-full border border-white/15 bg-[#10151D]/80"
      >
        <div
          className="h-10 w-10 rounded-full bg-amber-500/85 shadow-md"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Action Buttons (>=44px touch targets) */}
      <div className="pointer-events-auto flex items-center gap-3">
        {canInteract && (
          <button
            type="button"
            onClick={handleInteract}
            aria-label="Interact with nearby station"
            className="flex h-12 min-w-[48px] items-center gap-1.5 rounded-full bg-amber-500 px-4 text-xs font-semibold text-slate-950 shadow-lg"
          >
            <Hand className="h-4 w-4" />
            <span>Open</span>
          </button>
        )}
        <button
          type="button"
          onTouchStart={() => setMobileInput({ jump: true })}
          onClick={() => setMobileInput({ jump: true })}
          aria-label="Jump"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#151B24]/90 text-white shadow-lg active:bg-amber-500 active:text-slate-950"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
