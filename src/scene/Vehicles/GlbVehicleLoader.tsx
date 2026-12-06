import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VEHICLE_PAINTS } from '@/src/data/vehicles';
import { SculptedVehicleStudy } from '@/src/scene/Vehicles/SculptedVehicles';
import type { TransportationVehicle, VehicleConfigurationState } from '@/src/types';

interface ManifestShape {
  available?: string[];
}

interface GlbVehicleLoaderProps {
  vehicle: TransportationVehicle;
  config: VehicleConfigurationState;
  onAssetStatusChange?: (loadedFromGlb: boolean) => void;
}

let cachedManifest: string[] | null = null;

async function getAvailableGlbFiles(): Promise<string[]> {
  if (cachedManifest !== null) {
    return cachedManifest;
  }
  try {
    const res = await fetch('/assets/models/manifest.json');
    if (!res.ok) {
      cachedManifest = [];
      return [];
    }
    const data = (await res.json()) as ManifestShape;
    cachedManifest = Array.isArray(data.available) ? data.available : [];
    return cachedManifest;
  } catch {
    cachedManifest = [];
    return [];
  }
}

/**
 * Drop-in GLB/glTF vehicle loader with Draco support.
 * Consults /assets/models/manifest.json first so missing optional binary models never trigger 404 console errors,
 * and seamlessly activates real PBR node overrides when licensed GLB files are added.
 */
export function GlbVehicleLoader({
  vehicle,
  config,
  onAssetStatusChange,
}: GlbVehicleLoaderProps) {
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadedScene(null);

    const filename = vehicle.modelAsset.expectedGlbPath.split('/').pop() ?? '';

    void (async () => {
      const available = await getAvailableGlbFiles();
      if (cancelled || !available.includes(filename)) {
        onAssetStatusChange?.(false);
        return;
      }

      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('/assets/draco/');

      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);

      loader.load(
        vehicle.modelAsset.expectedGlbPath,
        (gltf) => {
          if (cancelled) {
            dracoLoader.dispose();
            return;
          }
          const root = gltf.scene;
          root.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
          setLoadedScene(root);
          onAssetStatusChange?.(true);
          dracoLoader.dispose();
        },
        undefined,
        () => {
          if (!cancelled) {
            onAssetStatusChange?.(false);
          }
          dracoLoader.dispose();
        },
      );
    })();

    return () => {
      cancelled = true;
    };
  }, [vehicle.modelAsset.expectedGlbPath, onAssetStatusChange]);

  useEffect(() => {
    if (!loadedScene) return;
    const paint =
      VEHICLE_PAINTS.find((p) => p.id === config.paintId) ?? VEHICLE_PAINTS[0];

    loadedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (
        vehicle.modelAsset.meshNodes.bodyPaint.includes(obj.name) &&
        obj.material instanceof THREE.MeshStandardMaterial
      ) {
        obj.material.color.set(paint.hex);
        obj.material.metalness = paint.metalness;
        obj.material.roughness =
          config.finishType === 'matte' ? 0.52 : paint.roughness;
        obj.material.needsUpdate = true;
      }
      if (
        vehicle.modelAsset.meshNodes.headlights.includes(obj.name) &&
        obj.material instanceof THREE.MeshStandardMaterial
      ) {
        obj.material.emissiveIntensity = config.headlightsOn ? 3 : 0.1;
      }
      if (
        vehicle.modelAsset.meshNodes.taillights.includes(obj.name) &&
        obj.material instanceof THREE.MeshStandardMaterial
      ) {
        obj.material.emissiveIntensity = config.taillightsOn ? 2.5 : 0.1;
      }
    });
  }, [
    loadedScene,
    vehicle.modelAsset.meshNodes,
    config.paintId,
    config.finishType,
    config.headlightsOn,
    config.taillightsOn,
  ]);

  if (loadedScene) {
    return <primitive object={loadedScene} />;
  }

  return <SculptedVehicleStudy vehicle={vehicle} config={config} />;
}
