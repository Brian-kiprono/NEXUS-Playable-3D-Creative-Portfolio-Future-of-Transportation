import { Suspense, lazy, useEffect, useState } from 'react';
import { TopNavBar } from '@/src/components/layout/TopNavBar';
import { ControlsGuideModal } from '@/src/components/overlays/ControlsGuideModal';
import { WorldBottomDock } from '@/src/components/overlays/WorldBottomDock';
import { ErrorBoundary } from '@/src/components/ui/ErrorBoundary';
import { MobileTouchControls } from '@/src/components/ui/MobileTouchControls';
import { DEVELOPER_PROFILE } from '@/src/data/portfolio';
import { AboutModal } from '@/src/features/about/AboutModal';
import { AdminPanelModal } from '@/src/features/admin/AdminPanelModal';
import { ContactModal } from '@/src/features/contact/ContactModal';
import { Portfolio2DFallback } from '@/src/features/fallback/Portfolio2DFallback';
import { LaboratoryModal } from '@/src/features/laboratory/LaboratoryModal';
import { ProjectsModal } from '@/src/features/projects/ProjectsModal';
import { SkillsModal } from '@/src/features/skills/SkillsModal';
import { TransportationConfiguratorHud } from '@/src/features/transportation/TransportationConfiguratorHud';
import { VehicleComparisonModal } from '@/src/features/transportation/VehicleComparisonModal';
import { audioEngine } from '@/src/services/audio/audioEngine';
import { useNexusStore } from '@/src/stores/useNexusStore';
import { isWebGLAvailable } from '@/src/utils/performance';

const NexusWorldScene = lazy(() =>
  import('@/src/scene/World/NexusWorldScene').then((m) => ({
    default: m.NexusWorldScene,
  })),
);

const TransportationExhibitionScene = lazy(() =>
  import('@/src/scene/Vehicles/TransportationExhibitionScene').then((m) => ({
    default: m.TransportationExhibitionScene,
  })),
);

function SceneLoadingBackdrop({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#0A0D12] text-center">
      <div className="font-display text-lg font-semibold tracking-tight text-white">
        NEXUS
      </div>
      <div className="mt-2 text-xs text-slate-400">{label}</div>
    </div>
  );
}

export default function App() {
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [glbLoaded, setGlbLoaded] = useState(false);

  const experienceMode = useNexusStore((s) => s.experienceMode);
  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);

  useEffect(() => {
    if (!webglSupported && experienceMode !== 'fallback-2d') {
      setExperienceMode('fallback-2d');
    }
  }, [webglSupported, experienceMode, setExperienceMode]);

  useEffect(() => {
    return () => {
      audioEngine.dispose();
    };
  }, []);

  const show3DWorld = webglSupported && experienceMode === 'world';
  const showTransportation = webglSupported && experienceMode === 'transportation';
  const showFallback = !webglSupported || experienceMode === 'fallback-2d';

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#0A0D12] text-slate-100">
      {/* Screen-reader accessible portfolio summary */}
      <span className="sr-only">
        {DEVELOPER_PROFILE.brand} — {DEVELOPER_PROFILE.name}, {DEVELOPER_PROFILE.title}.{' '}
        {DEVELOPER_PROFILE.tagline}
      </span>

      <TopNavBar />

      <div className="relative flex-1 overflow-hidden">
        {show3DWorld && (
          <ErrorBoundary
            key="world-boundary"
            fallbackTitle="3D World Viewport Encountered an Issue"
            fallbackActionLabel="Switch to 2D Overview"
            onFallbackAction={() => setExperienceMode('fallback-2d')}
          >
            <div className="h-full w-full">
              <Suspense fallback={<SceneLoadingBackdrop label="Loading 3D World & Physics..." />}>
                <NexusWorldScene />
              </Suspense>
            </div>
            <WorldBottomDock />
            <MobileTouchControls />
          </ErrorBoundary>
        )}

        {showTransportation && (
          <ErrorBoundary
            key="transport-boundary"
            fallbackTitle="Transportation Exhibition Viewport Encountered an Issue"
            fallbackActionLabel="Switch to 2D Overview"
            onFallbackAction={() => setExperienceMode('fallback-2d')}
          >
            <div className="h-full w-full">
              <Suspense
                fallback={
                  <SceneLoadingBackdrop label="Loading Future of Transportation Studio..." />
                }
              >
                <TransportationExhibitionScene onGlbLoadedChange={setGlbLoaded} />
              </Suspense>
            </div>
            <TransportationConfiguratorHud glbLoaded={glbLoaded} />
          </ErrorBoundary>
        )}

        {showFallback && <Portfolio2DFallback webglSupported={webglSupported} />}
      </div>

      {/* Interactive Modals & Drawers */}
      <AboutModal />
      <SkillsModal />
      <ProjectsModal />
      <LaboratoryModal />
      <ContactModal />
      <ControlsGuideModal />
      <AdminPanelModal />
      <VehicleComparisonModal />
    </div>
  );
}
