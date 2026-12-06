import { useEffect, useMemo, useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getBasaltFloorTexture } from '@/src/scene/Materials/proceduralTextures';
import { WORLD_ZONES } from '@/src/data/portfolio';

export function WorldTerrain() {
  const monolithInstancedRef = useRef<THREE.InstancedMesh | null>(null);
  const basaltTex = useMemo(() => getBasaltFloorTexture(), []);

  // Perimeter architectural pillars placed beyond walkable campus to blend smoothly into horizon fog
  const perimeterCount = 36;

  useEffect(() => {
    const inst = monolithInstancedRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < perimeterCount; i++) {
      const angle = (i / perimeterCount) * Math.PI * 2;
      const radius = 58 + (i % 3) * 8;
      const height = 6 + (i % 5) * 3.5;
      dummy.position.set(Math.cos(angle) * radius, height * 0.5 - 0.5, Math.sin(angle) * radius);
      dummy.rotation.set(0, -angle, 0);
      dummy.scale.set(2.2 + (i % 2) * 0.8, height, 1.6);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  }, []);

  return (
    <group>
      {/* Solid ground physics plane */}
      <RigidBody type="fixed" colliders={false} friction={1.1}>
        <CuboidCollider args={[75, 0.5, 75]} position={[0, -0.5, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[180, 180]} />
          <meshStandardMaterial
            map={basaltTex}
            color="#1B2230"
            roughness={0.78}
            metalness={0.22}
          />
        </mesh>
      </RigidBody>

      {/*Invisible perimeter containment walls so player stays on campus */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[52, 6, 1]} position={[0, 3, -49]} />
        <CuboidCollider args={[52, 6, 1]} position={[0, 3, 46]} />
        <CuboidCollider args={[1, 6, 52]} position={[-49, 3, 0]} />
        <CuboidCollider args={[1, 6, 52]} position={[49, 3, 0]} />
      </RigidBody>

      {/* Architectural axial walkways connecting Arrival to all 6 destinations */}
      {WORLD_ZONES.filter((z) => z.id !== 'arrival').map((zone) => {
        const dx = zone.position[0];
        const dz = zone.position[2];
        const length = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);
        return (
          <group
            key={zone.id}
            position={[dx * 0.5, 0.025, dz * 0.5]}
            rotation={[0, angle, 0]}
          >
            <mesh receiveShadow>
              <boxGeometry args={[2.4, 0.04, Math.max(2, length - 7)]} />
              <meshStandardMaterial color="#111621" roughness={0.55} metalness={0.4} />
            </mesh>
            {/* Subtle recessed amber/zone guide seam */}
            <mesh position={[0, 0.026, 0]}>
              <boxGeometry args={[0.08, 0.01, Math.max(2, length - 8)]} />
              <meshStandardMaterial
                color={zone.accentHex}
                emissive={zone.accentHex}
                emissiveIntensity={0.6}
                roughness={0.3}
              />
            </mesh>
          </group>
        );
      })}

      {/* Instanced distant horizon monoliths */}
      <instancedMesh ref={monolithInstancedRef} args={[undefined, undefined, perimeterCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#121722" roughness={0.68} metalness={0.35} />
      </instancedMesh>
    </group>
  );
}
