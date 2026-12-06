import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface StudioEnvironmentProps {
  intensity?: number;
}

/**
 * Populates scene.environment using Three.js RoomEnvironment and PMREMGenerator.
 * Guarantees crisp metallic, glass, and clearcoat reflections on all devices without external HDR downloads.
 */
export function StudioEnvironment({ intensity = 0.85 }: StudioEnvironmentProps) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);

    scene.environment = envTarget.texture;
    scene.environmentIntensity = intensity;

    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      if (scene.environment === envTarget.texture) {
        scene.environment = null;
      }
      envTarget.dispose();
    };
  }, [gl, scene, intensity]);

  return null;
}
