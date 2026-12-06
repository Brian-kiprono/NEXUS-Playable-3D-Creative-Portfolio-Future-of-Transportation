import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { WheelDesignId } from '@/src/types';

interface VehicleWheelAssemblyProps {
  wheelId: WheelDesignId;
  radius?: number;
  width?: number;
  side?: 'left' | 'right';
  caliperColor?: string;
}

export function VehicleWheelAssembly({
  wheelId,
  radius = 0.36,
  width = 0.26,
  side = 'left',
  caliperColor = '#D97706',
}: VehicleWheelAssemblyProps) {
  const mirrorSign = side === 'left' ? 1 : -1;

  const tireGeometry = useMemo(() => {
    const halfW = width * 0.5;
    const rimR = radius * 0.68;
    const pts = [
      new THREE.Vector2(rimR, -halfW * 0.88),
      new THREE.Vector2(radius * 0.96, -halfW),
      new THREE.Vector2(radius, -halfW * 0.72),
      new THREE.Vector2(radius, halfW * 0.72),
      new THREE.Vector2(radius * 0.96, halfW),
      new THREE.Vector2(rimR, halfW * 0.88),
    ];
    const geo = new THREE.LatheGeometry(pts, 36);
    geo.rotateZ(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, [radius, width]);

  const barrelGeometry = useMemo(() => {
    const rimR = radius * 0.69;
    const geo = new THREE.CylinderGeometry(rimR, rimR, width * 0.84, 32, 1, true);
    geo.rotateZ(Math.PI / 2);
    return geo;
  }, [radius, width]);

  const tireMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17191E',
        roughness: 0.84,
        metalness: 0.06,
      }),
    [],
  );

  const alloyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: wheelId === 'carbon-monoblock' ? '#1E242E' : '#CBD5E1',
        metalness: wheelId === 'carbon-monoblock' ? 0.55 : 0.92,
        roughness: wheelId === 'carbon-monoblock' ? 0.28 : 0.16,
        clearcoat: 0.6,
      }),
    [wheelId],
  );

  const rotorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#64748B',
        metalness: 0.88,
        roughness: 0.34,
      }),
    [],
  );

  const caliperMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: caliperColor,
        metalness: 0.65,
        roughness: 0.25,
        clearcoat: 0.9,
      }),
    [caliperColor],
  );

  useEffect(() => {
    return () => {
      tireGeometry.dispose();
      barrelGeometry.dispose();
      tireMat.dispose();
      alloyMat.dispose();
      rotorMat.dispose();
      caliperMat.dispose();
    };
  }, [tireGeometry, barrelGeometry, tireMat, alloyMat, rotorMat, caliperMat]);

  const rimR = radius * 0.68;
  const spokeFaceX = mirrorSign * (width * 0.34);

  return (
    <group>
      {/* Profiled rubber tire */}
      <mesh geometry={tireGeometry} material={tireMat} castShadow receiveShadow />

      {/* Inner wheel barrel */}
      <mesh geometry={barrelGeometry} material={alloyMat} />

      {/* Outer rim lip */}
      <mesh position={[spokeFaceX, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={alloyMat}>
        <torusGeometry args={[rimR * 0.97, radius * 0.035, 12, 36]} />
      </mesh>

      {/* Ventilated brake rotor & caliper */}
      <mesh
        position={[mirrorSign * width * 0.05, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={rotorMat}
      >
        <cylinderGeometry args={[rimR * 0.78, rimR * 0.78, 0.035, 28]} />
      </mesh>
      <mesh
        position={[mirrorSign * width * 0.08, rimR * 0.35, -rimR * 0.42]}
        material={caliperMat}
      >
        <boxGeometry args={[0.08, rimR * 0.38, rimR * 0.22]} />
      </mesh>

      {/* Center hub & titanium center-lock nut */}
      <mesh position={[spokeFaceX * 0.92, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={alloyMat}>
        <cylinderGeometry args={[rimR * 0.24, rimR * 0.28, width * 0.24, 20]} />
      </mesh>
      <mesh position={[spokeFaceX * 1.12, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={caliperMat}>
        <cylinderGeometry args={[rimR * 0.11, rimR * 0.13, 0.05, 6]} />
      </mesh>

      {/* Wheel-design specific spokes */}
      {wheelId === 'aero-turbine' &&
        Array.from({ length: 10 }).map((_, idx) => {
          const angle = (idx / 10) * Math.PI * 2;
          return (
            <group key={idx} rotation={[angle, 0, 0]}>
              <mesh
                position={[spokeFaceX * 0.96, rimR * 0.56, 0]}
                rotation={[0, mirrorSign * 0.28, 0]}
                material={alloyMat}
              >
                <boxGeometry args={[0.028, rimR * 0.72, rimR * 0.14]} />
              </mesh>
            </group>
          );
        })}

      {wheelId === 'forged-yspoke' &&
        Array.from({ length: 5 }).map((_, idx) => {
          const angle = (idx / 5) * Math.PI * 2;
          return (
            <group key={idx} rotation={[angle, 0, 0]}>
              <mesh
                position={[spokeFaceX * 0.94, rimR * 0.48, 0.032]}
                rotation={[0.24, 0, 0]}
                material={alloyMat}
              >
                <boxGeometry args={[0.034, rimR * 0.76, 0.032]} />
              </mesh>
              <mesh
                position={[spokeFaceX * 0.94, rimR * 0.48, -0.032]}
                rotation={[-0.24, 0, 0]}
                material={alloyMat}
              >
                <boxGeometry args={[0.034, rimR * 0.76, 0.032]} />
              </mesh>
            </group>
          );
        })}

      {wheelId === 'carbon-monoblock' && (
        <group>
          <mesh
            position={[spokeFaceX * 0.94, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={alloyMat}
          >
            <cylinderGeometry args={[rimR * 0.93, rimR * 0.93, 0.025, 32]} />
          </mesh>
          {Array.from({ length: 6 }).map((_, idx) => {
            const angle = (idx / 6) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[
                  spokeFaceX * 1.0,
                  Math.cos(angle) * rimR * 0.62,
                  Math.sin(angle) * rimR * 0.62,
                ]}
                rotation={[angle, 0, 0]}
                material={rotorMat}
              >
                <boxGeometry args={[0.022, rimR * 0.24, rimR * 0.08]} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}
