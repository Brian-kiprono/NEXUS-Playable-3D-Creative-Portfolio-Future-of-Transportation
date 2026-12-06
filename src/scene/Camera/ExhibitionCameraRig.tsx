import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useNexusStore } from '@/src/stores/useNexusStore';
import type { CameraViewPreset } from '@/src/types';

const CAMERA_PRESET_COORDS: Record<
  CameraViewPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  'three-quarter': { pos: [5.4, 2.35, 5.8], target: [0, 0.85, 0] },
  front: { pos: [0, 1.45, 7.2], target: [0, 0.8, 0] },
  side: { pos: [7.4, 1.55, 0], target: [0, 0.85, 0] },
  rear: { pos: [0, 1.65, -7.2], target: [0, 0.85, 0] },
  top: { pos: [0.1, 8.6, 2.2], target: [0, 0.6, 0] },
  cockpit: { pos: [1.55, 1.65, 1.25], target: [0, 0.95, 0.15] },
};

export function ExhibitionCameraRig({ autoRotate }: { autoRotate: boolean }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const { camera } = useThree();

  const cameraPreset = useNexusStore((s) => s.cameraPreset);
  const cameraPresetNonce = useNexusStore((s) => s.cameraPresetNonce);
  const reducedMotion = useNexusStore((s) => s.reducedMotion);

  useEffect(() => {
    const preset = CAMERA_PRESET_COORDS[cameraPreset];
    const controls = controlsRef.current;
    if (!preset || !controls) return;

    tweenRef.current?.kill();

    if (reducedMotion) {
      camera.position.set(...preset.pos);
      controls.target.set(...preset.target);
      controls.update();
      return;
    }

    const proxy = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: controls.target.x,
      ty: controls.target.y,
      tz: controls.target.z,
    };

    tweenRef.current = gsap.to(proxy, {
      px: preset.pos[0],
      py: preset.pos[1],
      pz: preset.pos[2],
      tx: preset.target[0],
      ty: preset.target[1],
      tz: preset.target[2],
      duration: 0.95,
      ease: 'power3.out',
      onUpdate: () => {
        camera.position.set(proxy.px, proxy.py, proxy.pz);
        controls.target.set(proxy.tx, proxy.ty, proxy.tz);
        controls.update();
      },
    });

    return () => {
      tweenRef.current?.kill();
    };
  }, [cameraPreset, cameraPresetNonce, camera, reducedMotion]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.6}
      maxDistance={15}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI * 0.48}
      autoRotate={autoRotate && !reducedMotion}
      autoRotateSpeed={0.8}
      onStart={() => {
        tweenRef.current?.kill();
      }}
    />
  );
}
