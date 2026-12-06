import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TRANSPORTATION_ENVIRONMENTS } from '@/src/data/vehicles';
import {
  getBasaltFloorTexture,
  getContactShadowTexture,
} from '@/src/scene/Materials/proceduralTextures';
import { useNexusStore } from '@/src/stores/useNexusStore';
import type { TransportationEnvironmentId } from '@/src/types';

interface ExhibitionEnvironmentStageProps {
  environmentId: TransportationEnvironmentId;
}

export function ExhibitionEnvironmentStage({
  environmentId,
}: ExhibitionEnvironmentStageProps) {
  const envMeta =
    TRANSPORTATION_ENVIRONMENTS.find((e) => e.id === environmentId) ??
    TRANSPORTATION_ENVIRONMENTS[0];

  const basaltTex = useMemo(() => getBasaltFloorTexture(), []);
  const shadowTex = useMemo(() => getContactShadowTexture(), []);
  const reducedMotion = useNexusStore((s) => s.reducedMotion);
  const waterUniforms = useRef({ uTime: { value: 0 } });

  const waterMat = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: '#0D2940',
      metalness: 0.25,
      roughness: 0.14,
      clearcoat: 0.9,
    });
    mat.customProgramCacheKey = () => 'nexus-coastal-water-v1';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = waterUniforms.current.uTime;
      shader.vertexShader =
        `uniform float uTime;\n` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
            #include <begin_vertex>
            float swell = sin(transformed.x * 0.45 + uTime * 1.4) * 0.08 + cos(transformed.y * 0.55 - uTime * 1.1) * 0.06;
            transformed.z += swell;
          `,
        );
    };
    return mat;
  }, []);

  useEffect(() => {
    return () => {
      waterMat.dispose();
    };
  }, [waterMat]);

  useFrame((_, rawDelta) => {
    if (!reducedMotion && environmentId === 'coastal-pier') {
      waterUniforms.current.uTime.value += Math.min(rawDelta, 0.05);
    }
  });

  return (
    <group>
      <color attach="background" args={[envMeta.skyHex]} />
      <fog attach="fog" args={[envMeta.skyHex, 18, 62]} />

      {/* Grounding floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial
          map={basaltTex}
          color={envMeta.floorHex}
          roughness={environmentId === 'showroom' ? 0.35 : 0.72}
          metalness={environmentId === 'showroom' ? 0.45 : 0.22}
        />
      </mesh>

      {/* Turntable exhibition plinth */}
      <mesh position={[0, -0.01, 0]} receiveShadow>
        <cylinderGeometry args={[4.8, 5.1, 0.04, 64]} />
        <meshStandardMaterial color="#11161F" metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.75, 4.82, 64]} />
        <meshStandardMaterial
          color={envMeta.accentHex}
          emissive={envMeta.accentHex}
          emissiveIntensity={1.1}
        />
      </mesh>

      {/* Soft grounding contact shadow beneath vehicle */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.5, 4.8]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.75} />
      </mesh>

      {/* Environment-specific architectural staging */}
      {environmentId === 'showroom' && (
        <group>
          {/* Overhead architectural studio light blades */}
          {[-2.2, 0, 2.2].map((x, idx) => (
            <mesh key={idx} position={[x, 4.8, 0]}>
              <boxGeometry args={[0.42, 0.08, 7.2]} />
              <meshStandardMaterial color="#F8FAFC" emissive="#F8FAFC" emissiveIntensity={1.6} />
            </mesh>
          ))}
          {/* Curved backdrop wall */}
          <mesh position={[0, 3.8, -11]}>
            <cylinderGeometry args={[14, 14, 7.6, 48, 1, true, Math.PI * 0.7, Math.PI * 0.6]} />
            <meshStandardMaterial
              color="#121824"
              roughness={0.8}
              metalness={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {environmentId === 'hangar' && (
        <group>
          {[-7, 0, 7].map((z, idx) => (
            <mesh key={idx} position={[0, 0, z]}>
              <torusGeometry args={[10.5, 0.16, 12, 48, Math.PI]} />
              <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 0.01, 7.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.6, 6]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.45} />
          </mesh>
        </group>
      )}

      {environmentId === 'rail-terminal' && (
        <group>
          <mesh position={[4.2, 0.45, 0]} receiveShadow>
            <boxGeometry args={[3.4, 0.9, 22]} />
            <meshStandardMaterial color="#1E293B" roughness={0.65} metalness={0.2} />
          </mesh>
          <mesh position={[2.55, 0.91, 0]}>
            <boxGeometry args={[0.12, 0.04, 22]} />
            <meshStandardMaterial color="#60A5FA" emissive="#60A5FA" emissiveIntensity={1.2} />
          </mesh>
          {[-6, 0, 6].map((z, idx) => (
            <mesh key={idx} position={[4.5, 3.2, z]}>
              <boxGeometry args={[4.8, 0.18, 0.35]} />
              <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
        </group>
      )}

      {environmentId === 'coastal-pier' && (
        <group>
          {/* Pier deck */}
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <boxGeometry args={[11, 0.14, 12]} />
            <meshStandardMaterial color="#1D2B3A" roughness={0.7} metalness={0.2} />
          </mesh>
          {/* Animated ocean plane beyond pier */}
          <mesh position={[0, -0.35, -18]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat}>
            <planeGeometry args={[70, 32, 32, 20]} />
          </mesh>
        </group>
      )}

      {environmentId === 'city-dusk' && (
        <group>
          {[-5.5, 5.5].map((x, idx) => (
            <group key={idx} position={[x, 0, -4.5]}>
              <mesh position={[0, 1.4, 0]}>
                <cylinderGeometry args={[0.08, 0.1, 2.8, 12]} />
                <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0, 2.8, 0]}>
                <sphereGeometry args={[0.16, 16, 16]} />
                <meshStandardMaterial color="#FB923C" emissive="#FB923C" emissiveIntensity={1.8} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {environmentId === 'propulsion-lab' && (
        <group>
          <gridHelper args={[24, 24, '#A78BFA', '#1E293B']} position={[0, 0.01, 0]} />
          {[-4.2, 4.2].map((x, idx) => (
            <mesh key={idx} position={[x, 2.2, -3.5]}>
              <boxGeometry args={[0.18, 4.4, 0.18]} />
              <meshStandardMaterial color="#A78BFA" emissive="#A78BFA" emissiveIntensity={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
