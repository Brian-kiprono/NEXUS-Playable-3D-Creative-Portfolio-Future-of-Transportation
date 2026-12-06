import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { StudioEnvironment } from '@/src/scene/Lighting/StudioEnvironment';
import { ZoneInstallations } from '@/src/scene/Objects/ZoneInstallations';
import { PlayerController } from '@/src/scene/Player/PlayerController';
import { WorldTerrain } from '@/src/scene/World/WorldTerrain';
import { useNexusStore } from '@/src/stores/useNexusStore';
import { detectSoftwareWebGL, getRenderingProfile } from '@/src/utils/performance';

export function NexusWorldScene() {
  const quality = useNexusStore((s) => s.quality);
  const isSoftwareGl = detectSoftwareWebGL();
  const profile = getRenderingProfile(quality, isSoftwareGl);

  return (
    <Canvas
      shadows={profile.shadows}
      dpr={profile.dpr}
      camera={{ position: [0, 7, 18], fov: 48, near: 0.2, far: 180 }}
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
      <color attach="background" args={['#0A0D12']} />
      <fog attach="fog" args={['#0A0D12', 36, 95]} />

      <StudioEnvironment intensity={0.85} />

      {/* 3-Point Warm/Cool Architectural Lighting Rig */}
      <hemisphereLight args={['#93C5FD', '#1E293B', 0.65]} />
      <directionalLight
        position={[24, 34, 18]}
        intensity={1.9}
        color="#FFF4E0"
        castShadow={profile.shadows}
        shadow-mapSize={[profile.shadowMapSize, profile.shadowMapSize]}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-camera-near={2}
        shadow-camera-far={100}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-26, 16, -24]} intensity={0.75} color="#BAE6FD" />

      <Suspense fallback={null}>
        <Physics gravity={[0, -18, 0]} timeStep="vary">
          <WorldTerrain />
          <ZoneInstallations />
          <PlayerController />
        </Physics>
      </Suspense>
    </Canvas>
  );
}
