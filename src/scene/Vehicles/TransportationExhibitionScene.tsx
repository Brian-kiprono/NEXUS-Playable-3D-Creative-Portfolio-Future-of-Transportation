import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { TRANSPORTATION_VEHICLES } from '@/src/data/vehicles';
import { ExhibitionCameraRig } from '@/src/scene/Camera/ExhibitionCameraRig';
import { ExhibitionEnvironmentStage } from '@/src/scene/Environments/ExhibitionEnvironmentStage';
import { StudioEnvironment } from '@/src/scene/Lighting/StudioEnvironment';
import { GlbVehicleLoader } from '@/src/scene/Vehicles/GlbVehicleLoader';
import { buildDefaultVehicleConfig, useNexusStore } from '@/src/stores/useNexusStore';
import { detectSoftwareWebGL, getRenderingProfile } from '@/src/utils/performance';

interface TransportationExhibitionSceneProps {
  onGlbLoadedChange?: (loaded: boolean) => void;
}

export function TransportationExhibitionScene({
  onGlbLoadedChange,
}: TransportationExhibitionSceneProps) {
  const quality = useNexusStore((s) => s.quality);
  const selectedVehicleId = useNexusStore((s) => s.selectedVehicleId);
  const activeEnvironmentId = useNexusStore((s) => s.activeEnvironmentId);
  const vehicleConfigs = useNexusStore((s) => s.vehicleConfigs);

  const vehicle =
    TRANSPORTATION_VEHICLES.find((v) => v.id === selectedVehicleId) ??
    TRANSPORTATION_VEHICLES[0];
  const config = vehicleConfigs[vehicle.id] ?? buildDefaultVehicleConfig(vehicle.id);

  const isSoftwareGl = detectSoftwareWebGL();
  const profile = getRenderingProfile(quality, isSoftwareGl);

  return (
    <Canvas
      shadows={profile.shadows}
      dpr={profile.dpr}
      camera={{ position: [5.4, 2.35, 5.8], fov: 42, near: 0.15, far: 140 }}
      gl={{
        antialias: profile.antialias,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
        });
      }}
    >
      <StudioEnvironment intensity={1.05} />

      <hemisphereLight args={['#CBE2FF', '#18202C', 0.55]} />
      <directionalLight
        position={[7, 10, 6]}
        intensity={2.2}
        color="#FFF5E6"
        castShadow={profile.shadows}
        shadow-mapSize={[profile.shadowMapSize, profile.shadowMapSize]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-8, 5, -6]} intensity={0.95} color="#A5D8FF" />

      <Suspense fallback={null}>
        <ExhibitionEnvironmentStage environmentId={activeEnvironmentId} />
        <GlbVehicleLoader
          vehicle={vehicle}
          config={config}
          onAssetStatusChange={onGlbLoadedChange}
        />
      </Suspense>

      <ExhibitionCameraRig autoRotate={config.autoRotate} />
    </Canvas>
  );
}
