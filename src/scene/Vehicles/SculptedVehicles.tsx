import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VEHICLE_PAINTS } from '@/src/data/vehicles';
import {
  getBrushedMetalTexture,
  getCarbonWeaveTexture,
} from '@/src/scene/Materials/proceduralTextures';
import { VehicleWheelAssembly } from '@/src/scene/Vehicles/VehicleWheelAssembly';
import type { TransportationVehicle, VehicleConfigurationState } from '@/src/types';

interface SculptedVehiclesProps {
  vehicle: TransportationVehicle;
  config: VehicleConfigurationState;
}

function buildExtrudedSideProfile(
  points: Array<[number, number]>,
  width: number,
  bevelSize = 0.08,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 16,
  });
  // Center along Z then rotate so X=width, Y=height, Z=length (+Z forward)
  geo.translate(0, 0, -width * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function SculptedVehicleStudy({ vehicle, config }: SculptedVehiclesProps) {
  const doorLeftRef = useRef<THREE.Group | null>(null);
  const doorRightRef = useRef<THREE.Group | null>(null);
  const spoilerRef = useRef<THREE.Group | null>(null);
  const batteryPackRef = useRef<THREE.Group | null>(null);
  const canopyGroupRef = useRef<THREE.Group | null>(null);
  const rotorRefs = useRef<Array<THREE.Group | null>>([]);
  const lidarRef = useRef<THREE.Mesh | null>(null);
  const doorProgressRef = useRef(0);
  const spoilerProgressRef = useRef(0);
  const explodeProgressRef = useRef(0);

  const paintSpec = useMemo(
    () => VEHICLE_PAINTS.find((p) => p.id === config.paintId) ?? VEHICLE_PAINTS[0],
    [config.paintId],
  );

  const carbonRoughnessMap = useMemo(() => getCarbonWeaveTexture(), []);
  const brushedMap = useMemo(() => getBrushedMetalTexture(), []);

  const materials = useMemo(() => {
    const finishRoughness =
      config.finishType === 'matte'
        ? 0.52
        : config.finishType === 'satin'
          ? 0.34
          : paintSpec.roughness;
    const finishClearcoat =
      config.finishType === 'matte' ? 0.08 : config.finishType === 'satin' ? 0.45 : paintSpec.clearcoat;

    const paint = new THREE.MeshPhysicalMaterial({
      color: paintSpec.hex,
      metalness: paintSpec.metalness,
      roughness: finishRoughness,
      clearcoat: finishClearcoat,
      clearcoatRoughness: config.finishType === 'matte' ? 0.45 : 0.06,
      envMapIntensity: 1.25,
    });

    const carbon = new THREE.MeshPhysicalMaterial({
      color: '#171A21',
      metalness: 0.38,
      roughness: 0.36,
      roughnessMap: carbonRoughnessMap,
      clearcoat: 0.72,
    });

    const titanium = new THREE.MeshPhysicalMaterial({
      color: '#CBD5E1',
      metalness: 0.92,
      roughness: 0.2,
      roughnessMap: brushedMap,
      anisotropy: 0.7,
    });

    const glass = new THREE.MeshPhysicalMaterial({
      color: '#0D1724',
      metalness: 0.1,
      roughness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.76,
      envMapIntensity: 1.5,
    });

    const headlight = new THREE.MeshStandardMaterial({
      color: '#F8FAFC',
      emissive: '#E0F2FE',
      emissiveIntensity: 3.2,
      roughness: 0.15,
    });

    const taillight = new THREE.MeshStandardMaterial({
      color: '#991B1B',
      emissive: '#EF4444',
      emissiveIntensity: 2.8,
      roughness: 0.2,
    });

    const battery = new THREE.MeshStandardMaterial({
      color: '#D97706',
      metalness: 0.75,
      roughness: 0.3,
    });

    const interior = new THREE.MeshStandardMaterial({
      color: '#1E2430',
      roughness: 0.75,
      metalness: 0.1,
    });

    return { paint, carbon, titanium, glass, headlight, taillight, battery, interior };
  }, [paintSpec, config.finishType, carbonRoughnessMap, brushedMap]);

  useEffect(() => {
    materials.headlight.emissiveIntensity = config.headlightsOn ? 3.2 : 0.1;
    materials.taillight.emissiveIntensity = config.taillightsOn ? 2.8 : 0.15;
  }, [materials, config.headlightsOn, config.taillightsOn]);

  const headlightTarget = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Geometries sculpted once per archetype
  const geos = useMemo(() => {
    const hypercarBody = buildExtrudedSideProfile(
      [
        [-2.25, 0.28],
        [-1.95, 0.52],
        [-1.15, 0.78],
        [-0.35, 1.08],
        [0.65, 1.04],
        [1.45, 0.74],
        [2.22, 0.42],
        [2.26, 0.22],
        [-2.2, 0.22],
      ],
      1.68,
      0.11,
    );

    const hypercarDoor = buildExtrudedSideProfile(
      [
        [-0.55, 0.28],
        [-0.52, 0.78],
        [0.48, 0.74],
        [0.62, 0.28],
      ],
      0.1,
      0.03,
    );

    const gtBody = buildExtrudedSideProfile(
      [
        [-2.4, 0.34],
        [-2.25, 0.68],
        [-1.15, 0.9],
        [-0.35, 1.3],
        [0.85, 1.28],
        [1.75, 0.88],
        [2.42, 0.56],
        [2.42, 0.24],
        [-2.35, 0.24],
      ],
      1.68,
      0.1,
    );

    const roverBody = buildExtrudedSideProfile(
      [
        [-2.3, 0.56],
        [-2.15, 1.15],
        [-1.4, 1.68],
        [0.85, 1.72],
        [1.45, 1.24],
        [2.28, 1.04],
        [2.32, 0.56],
      ],
      1.74,
      0.08,
    );

    const maglevNose = buildExtrudedSideProfile(
      [
        [-4.0, 0.32],
        [-4.0, 2.25],
        [1.4, 2.25],
        [2.75, 1.55],
        [4.1, 0.52],
        [4.1, 0.28],
      ],
      2.15,
      0.14,
    );

    const hullProfile = buildExtrudedSideProfile(
      [
        [-3.4, 0.62],
        [-3.25, 1.25],
        [-0.4, 1.38],
        [2.6, 1.48],
        [3.55, 1.45],
        [3.15, 0.58],
      ],
      1.95,
      0.12,
    );

    const shuttleBody = buildExtrudedSideProfile(
      [
        [-2.05, 0.34],
        [-2.12, 1.35],
        [-1.72, 2.18],
        [1.72, 2.18],
        [2.12, 1.35],
        [2.05, 0.34],
      ],
      1.76,
      0.12,
    );

    const nacellePts = [
      new THREE.Vector2(0.01, -0.58),
      new THREE.Vector2(0.18, -0.45),
      new THREE.Vector2(0.24, 0),
      new THREE.Vector2(0.2, 0.42),
      new THREE.Vector2(0.02, 0.54),
    ];
    const nacelle = new THREE.LatheGeometry(nacellePts, 24);
    nacelle.rotateX(Math.PI / 2);

    return {
      hypercarBody,
      hypercarDoor,
      gtBody,
      roverBody,
      maglevNose,
      hullProfile,
      shuttleBody,
      nacelle,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  // Smooth exponential damping for doors, active spoiler, exploded layers, and rotors
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const doorGoal = config.doorsOpen ? 1 : 0;
    const spoilerGoal = config.spoilerDeployed ? 1 : 0;
    const explodeGoal = config.explodedFactor;

    doorProgressRef.current = THREE.MathUtils.damp(doorProgressRef.current, doorGoal, 6.5, delta);
    spoilerProgressRef.current = THREE.MathUtils.damp(
      spoilerProgressRef.current,
      spoilerGoal,
      7.0,
      delta,
    );
    explodeProgressRef.current = THREE.MathUtils.damp(
      explodeProgressRef.current,
      explodeGoal,
      7.0,
      delta,
    );

    const d = doorProgressRef.current;
    const s = spoilerProgressRef.current;
    const ex = explodeProgressRef.current;

    if (doorLeftRef.current && doorRightRef.current) {
      if (vehicle.bodyArchetype === 'hypercar') {
        // Dihedral upward/outward rotation around A-pillar hinge
        doorLeftRef.current.rotation.z = d * 0.78;
        doorLeftRef.current.rotation.y = -d * 0.32;
        doorRightRef.current.rotation.z = -d * 0.78;
        doorRightRef.current.rotation.y = d * 0.32;
      } else if (
        vehicle.bodyArchetype === 'urban-shuttle' ||
        vehicle.bodyArchetype === 'maglev-train'
      ) {
        // Pocket sliding doors
        doorLeftRef.current.position.z = d * 0.95;
        doorRightRef.current.position.z = -d * 0.95;
      } else {
        // Classic outward swing or gullwing hatch
        doorLeftRef.current.rotation.y = -d * 0.92;
        doorRightRef.current.rotation.y = d * 0.92;
      }
    }

    if (spoilerRef.current) {
      spoilerRef.current.position.y = s * 0.19;
      spoilerRef.current.rotation.x = s * 0.22;
    }

    if (batteryPackRef.current) {
      batteryPackRef.current.position.y = -ex * 0.45;
    }
    if (canopyGroupRef.current) {
      canopyGroupRef.current.position.y = ex * 0.55;
    }

    rotorRefs.current.forEach((rotor, idx) => {
      if (rotor) {
        rotor.rotation.y += delta * (idx % 2 === 0 ? 14 : -14);
      }
    });

    if (lidarRef.current) {
      lidarRef.current.rotation.y += delta * 4.5;
    }
  });

  const ex = config.explodedFactor;

  // 1. HYPERCAR & GT-SEDAN
  if (vehicle.bodyArchetype === 'hypercar' || vehicle.bodyArchetype === 'gt-sedan') {
    const isHyper = vehicle.bodyArchetype === 'hypercar';
    const wheelbaseHalf = isHyper ? 1.42 : 1.54;
    const trackHalf = 0.89;
    const wheelR = isHyper ? 0.36 : 0.37;

    return (
      <group>
        {/* Underfloor carbon splitter + Venturi diffuser */}
        <mesh position={[0, 0.18, 0]} material={materials.carbon} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.08, isHyper ? 4.65 : 4.95]} />
        </mesh>

        {/* Explodable solid-state battery core */}
        <group ref={batteryPackRef}>
          <mesh position={[0, 0.26, 0]} material={materials.battery}>
            <boxGeometry args={[1.28, 0.14, 2.35]} />
          </mesh>
        </group>

        {/* Main sculpted bodywork */}
        <mesh
          geometry={isHyper ? geos.hypercarBody : geos.gtBody}
          material={materials.paint}
          castShadow
          receiveShadow
        />

        {/* Interior tub */}
        <mesh position={[0, 0.56, 0.05]} material={materials.interior}>
          <boxGeometry args={[1.38, 0.34, 1.75]} />
        </mesh>

        {/* Teardrop Glass Canopy */}
        <group ref={canopyGroupRef}>
          <mesh position={[0, isHyper ? 0.92 : 1.12, 0.08]} material={materials.glass} castShadow>
            <boxGeometry args={[1.34, isHyper ? 0.36 : 0.44, isHyper ? 1.85 : 2.15]} />
          </mesh>
          {/* Side mirrors */}
          <mesh position={[0.98, 0.78, 0.62]} material={materials.carbon} castShadow>
            <boxGeometry args={[0.2, 0.08, 0.14]} />
          </mesh>
          <mesh position={[-0.98, 0.78, 0.62]} material={materials.carbon} castShadow>
            <boxGeometry args={[0.2, 0.08, 0.14]} />
          </mesh>
        </group>

        {/* Articulated Doors pivoted cleanly at A-pillar edge */}
        <group ref={doorLeftRef} position={[0.88, 0.42, 0.62]}>
          <mesh
            position={[0, -0.25, -0.58]}
            geometry={geos.hypercarDoor}
            material={materials.paint}
            castShadow
          />
        </group>
        <group ref={doorRightRef} position={[-0.88, 0.42, 0.62]}>
          <mesh
            position={[0, -0.25, -0.58]}
            geometry={geos.hypercarDoor}
            material={materials.paint}
            castShadow
          />
        </group>

        {/* Active Rear Aero Wing */}
        <group ref={spoilerRef} position={[0, isHyper ? 0.95 : 0.96, isHyper ? -2.05 : -2.22]}>
          <mesh position={[0.52, -0.14, 0]} material={materials.carbon}>
            <boxGeometry args={[0.05, 0.28, 0.22]} />
          </mesh>
          <mesh position={[-0.52, -0.14, 0]} material={materials.carbon}>
            <boxGeometry args={[0.05, 0.28, 0.22]} />
          </mesh>
          <mesh material={materials.paint} castShadow>
            <boxGeometry args={[1.76, 0.045, 0.34]} />
          </mesh>
        </group>

        {/* Headlight LED Blades */}
        <mesh position={[0.66, 0.5, isHyper ? 2.18 : 2.38]} material={materials.headlight}>
          <boxGeometry args={[0.38, 0.055, 0.12]} />
        </mesh>
        <mesh position={[-0.66, 0.5, isHyper ? 2.18 : 2.38]} material={materials.headlight}>
          <boxGeometry args={[0.38, 0.055, 0.12]} />
        </mesh>
        <primitive object={headlightTarget} position={[0, 0, 12]} />
        {config.headlightsOn && (
          <spotLight
            position={[0, 0.6, 2.3]}
            target={headlightTarget}
            angle={0.45}
            penumbra={0.6}
            intensity={4.5}
            distance={14}
            color="#E0F2FE"
          />
        )}

        {/* Full-width Taillight Blade */}
        <mesh position={[0, 0.62, isHyper ? -2.28 : -2.44]} material={materials.taillight}>
          <boxGeometry args={[1.56, 0.055, 0.08]} />
        </mesh>

        {/* 4 Swappable Wheel Assemblies */}
        {[
          { pos: [trackHalf + ex * 0.32, wheelR, wheelbaseHalf], side: 'left' as const },
          { pos: [-trackHalf - ex * 0.32, wheelR, wheelbaseHalf], side: 'right' as const },
          { pos: [trackHalf + ex * 0.32, wheelR, -wheelbaseHalf], side: 'left' as const },
          { pos: [-trackHalf - ex * 0.32, wheelR, -wheelbaseHalf], side: 'right' as const },
        ].map((w, idx) => (
          <group key={idx} position={w.pos as [number, number, number]}>
            <VehicleWheelAssembly
              wheelId={config.wheelId}
              radius={wheelR}
              width={0.28}
              side={w.side}
              caliperColor={paintSpec.hex}
            />
          </group>
        ))}
      </group>
    );
  }

  // 2. AUTONOMOUS ROVER
  if (vehicle.bodyArchetype === 'autonomous-rover') {
    const wheelR = 0.48;
    const trackHalf = 0.96;
    const wheelbaseHalf = 1.52;

    return (
      <group>
        <mesh position={[0, 0.44, 0]} material={materials.carbon} castShadow>
          <boxGeometry args={[1.65, 0.18, 4.4]} />
        </mesh>
        <group ref={batteryPackRef}>
          <mesh position={[0, 0.48, 0]} material={materials.battery}>
            <boxGeometry args={[1.3, 0.16, 2.4]} />
          </mesh>
        </group>
        <mesh geometry={geos.roverBody} material={materials.paint} castShadow receiveShadow />
        <group ref={canopyGroupRef}>
          <mesh position={[0, 1.46, 0.25]} material={materials.glass}>
            <boxGeometry args={[1.58, 0.46, 2.25]} />
          </mesh>
          {/* Roof LiDAR array */}
          <mesh position={[0, 1.84, 0.35]} material={materials.carbon}>
            <cylinderGeometry args={[0.26, 0.32, 0.18, 24]} />
          </mesh>
          <mesh ref={lidarRef} position={[0, 1.98, 0.35]} material={materials.headlight}>
            <cylinderGeometry args={[0.16, 0.16, 0.09, 16]} />
          </mesh>
        </group>

        {/* Articulated side hatches */}
        <group ref={doorLeftRef} position={[0.92, 1.05, 0.6]}>
          <mesh position={[0, 0, -0.55]} material={materials.paint} castShadow>
            <boxGeometry args={[0.08, 0.72, 1.15]} />
          </mesh>
        </group>
        <group ref={doorRightRef} position={[-0.92, 1.05, 0.6]}>
          <mesh position={[0, 0, -0.55]} material={materials.paint} castShadow>
            <boxGeometry args={[0.08, 0.72, 1.15]} />
          </mesh>
        </group>

        <mesh position={[0, 1.76, 1.35]} material={materials.headlight}>
          <boxGeometry args={[1.35, 0.07, 0.12]} />
        </mesh>
        <mesh position={[0, 0.94, 2.34]} material={materials.headlight}>
          <boxGeometry args={[1.45, 0.08, 0.08]} />
        </mesh>
        <mesh position={[0, 1.08, -2.32]} material={materials.taillight}>
          <boxGeometry args={[1.5, 0.08, 0.08]} />
        </mesh>

        {[
          { pos: [trackHalf + ex * 0.35, wheelR, wheelbaseHalf], side: 'left' as const },
          { pos: [-trackHalf - ex * 0.35, wheelR, wheelbaseHalf], side: 'right' as const },
          { pos: [trackHalf + ex * 0.35, wheelR, -wheelbaseHalf], side: 'left' as const },
          { pos: [-trackHalf - ex * 0.35, wheelR, -wheelbaseHalf], side: 'right' as const },
        ].map((w, idx) => (
          <group key={idx} position={w.pos as [number, number, number]}>
            <VehicleWheelAssembly
              wheelId={config.wheelId}
              radius={wheelR}
              width={0.34}
              side={w.side}
              caliperColor="#F59E0B"
            />
          </group>
        ))}
      </group>
    );
  }

  // 3. HORIZON eVTOL-X4
  if (vehicle.bodyArchetype === 'evtol') {
    const rotorPositions: Array<[number, number, number]> = [
      [1.85, 1.68, 1.1],
      [-1.85, 1.68, 1.1],
      [2.15, 1.72, -1.2],
      [-2.15, 1.72, -1.2],
    ];
    return (
      <group>
        {/* Landing skids */}
        <mesh position={[0.72, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.titanium}>
          <cylinderGeometry args={[0.05, 0.05, 3.1, 16]} />
        </mesh>
        <mesh position={[-0.72, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.titanium}>
          <cylinderGeometry args={[0.05, 0.05, 3.1, 16]} />
        </mesh>
        <mesh position={[0.65, 0.34, 0.9]} rotation={[0, 0, 0.25]} material={materials.carbon}>
          <boxGeometry args={[0.08, 0.56, 0.14]} />
        </mesh>
        <mesh position={[-0.65, 0.34, 0.9]} rotation={[0, 0, -0.25]} material={materials.carbon}>
          <boxGeometry args={[0.08, 0.56, 0.14]} />
        </mesh>
        <mesh position={[0.65, 0.34, -0.9]} rotation={[0, 0, 0.25]} material={materials.carbon}>
          <boxGeometry args={[0.08, 0.56, 0.14]} />
        </mesh>
        <mesh position={[-0.65, 0.34, -0.9]} rotation={[0, 0, -0.25]} material={materials.carbon}>
          <boxGeometry args={[0.08, 0.56, 0.14]} />
        </mesh>

        {/* Composite fuselage */}
        <mesh position={[0, 0.92, 0.1]} scale={[0.92, 0.72, 2.75]} material={materials.paint} castShadow>
          <sphereGeometry args={[0.82, 32, 24]} />
        </mesh>

        {/* Canopy */}
        <group ref={canopyGroupRef}>
          <mesh position={[0, 1.15, 0.75]} scale={[0.76, 0.52, 1.45]} material={materials.glass}>
            <sphereGeometry args={[0.72, 24, 18]} />
          </mesh>
        </group>

        {/* Gullwing entry doors */}
        <group ref={doorLeftRef} position={[0.68, 1.05, 0.4]}>
          <mesh position={[0, -0.15, 0]} material={materials.paint} castShadow>
            <boxGeometry args={[0.07, 0.52, 1.05]} />
          </mesh>
        </group>
        <group ref={doorRightRef} position={[-0.68, 1.05, 0.4]}>
          <mesh position={[0, -0.15, 0]} material={materials.paint} castShadow>
            <boxGeometry args={[0.07, 0.52, 1.05]} />
          </mesh>
        </group>

        {/* High-aspect swept wing + booms */}
        <mesh position={[0, 1.44 + ex * 0.4, -0.15]} material={materials.paint} castShadow>
          <boxGeometry args={[5.4, 0.1, 0.88]} />
        </mesh>
        <mesh position={[1.85, 1.46 + ex * 0.4, 0]} material={materials.carbon}>
          <boxGeometry args={[0.16, 0.12, 2.55]} />
        </mesh>
        <mesh position={[-1.85, 1.46 + ex * 0.4, 0]} material={materials.carbon}>
          <boxGeometry args={[0.16, 0.12, 2.55]} />
        </mesh>

        {/* V-Tail */}
        <mesh position={[0.55, 1.42, -2.05]} rotation={[0, 0, -0.45]} material={materials.paint}>
          <boxGeometry args={[1.15, 0.08, 0.48]} />
        </mesh>
        <mesh position={[-0.55, 1.42, -2.05]} rotation={[0, 0, 0.45]} material={materials.paint}>
          <boxGeometry args={[1.15, 0.08, 0.48]} />
        </mesh>

        {/* 4 Ducted Proprotors */}
        {rotorPositions.map((rp, idx) => (
          <group key={idx} position={[rp[0], rp[1] + ex * 0.45, rp[2]]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.carbon} castShadow>
              <torusGeometry args={[0.52, 0.055, 12, 32]} />
            </mesh>
            <group
              ref={(el) => {
                rotorRefs.current[idx] = el;
              }}
            >
              <mesh material={materials.titanium}>
                <boxGeometry args={[0.92, 0.025, 0.09]} />
              </mesh>
              <mesh rotation={[0, Math.PI / 2, 0]} material={materials.titanium}>
                <boxGeometry args={[0.92, 0.025, 0.09]} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Taxi & Nav lights */}
        <mesh position={[0, 0.72, 2.32]} material={materials.headlight}>
          <sphereGeometry args={[0.1, 16, 16]} />
        </mesh>
        <mesh position={[0, 1.72, -2.25]} material={materials.taillight}>
          <sphereGeometry args={[0.09, 16, 16]} />
        </mesh>
      </group>
    );
  }

  // 4. STRATOS BLENDED-WING
  if (vehicle.bodyArchetype === 'blended-wing') {
    return (
      <group>
        {/* Nose & main gear struts */}
        <mesh position={[0, 0.38, 1.4]} material={materials.titanium}>
          <cylinderGeometry args={[0.05, 0.05, 0.72, 14]} />
        </mesh>
        <mesh position={[0.95, 0.38, -0.55]} material={materials.titanium}>
          <cylinderGeometry args={[0.06, 0.06, 0.72, 14]} />
        </mesh>
        <mesh position={[-0.95, 0.38, -0.55]} material={materials.titanium}>
          <cylinderGeometry args={[0.06, 0.06, 0.72, 14]} />
        </mesh>

        {/* Lifting fuselage centerbody */}
        <mesh position={[0, 0.92, 0.1]} scale={[1.35, 0.42, 2.65]} material={materials.paint} castShadow>
          <sphereGeometry args={[1.05, 32, 24]} />
        </mesh>

        {/* Swept blended wings */}
        <mesh position={[1.95, 0.9, -0.5]} rotation={[0, 0.46, -0.04]} material={materials.paint} castShadow>
          <boxGeometry args={[3.1, 0.12, 1.35]} />
        </mesh>
        <mesh position={[-1.95, 0.9, -0.5]} rotation={[0, -0.46, 0.04]} material={materials.paint} castShadow>
          <boxGeometry args={[3.1, 0.12, 1.35]} />
        </mesh>

        {/* Winglets */}
        <mesh position={[3.35, 1.24, -1.18]} rotation={[0, 0, -0.22]} material={materials.paint}>
          <boxGeometry args={[0.08, 0.72, 0.55]} />
        </mesh>
        <mesh position={[-3.35, 1.24, -1.18]} rotation={[0, 0, 0.22]} material={materials.paint}>
          <boxGeometry args={[0.08, 0.72, 0.55]} />
        </mesh>

        {/* Twin dorsal electric turbofan nacelles */}
        {[0.55, -0.55].map((nx, idx) => (
          <group key={idx} position={[nx, 1.46 + ex * 0.45, -1.35]}>
            <mesh geometry={geos.nacelle} material={materials.titanium} castShadow />
            <mesh position={[0, 0, 0.42]} material={materials.headlight}>
              <torusGeometry args={[0.17, 0.025, 10, 24]} />
            </mesh>
          </group>
        ))}

        {/* Flight deck glazing */}
        <mesh position={[0, 1.12, 2.15]} material={materials.glass}>
          <boxGeometry args={[0.92, 0.16, 0.45]} />
        </mesh>

        {/* Elevon control flaps */}
        <group ref={spoilerRef} position={[0, 0.88, -2.15]}>
          <mesh material={materials.carbon}>
            <boxGeometry args={[2.3, 0.05, 0.34]} />
          </mesh>
        </group>

        <mesh position={[0, 0.65, 2.75]} material={materials.headlight}>
          <sphereGeometry args={[0.08, 12, 12]} />
        </mesh>
        <mesh position={[0, 1.0, -2.55]} material={materials.taillight}>
          <boxGeometry args={[0.75, 0.06, 0.08]} />
        </mesh>
      </group>
    );
  }

  // 5. MAGLEV ZEPHYR-600
  if (vehicle.bodyArchetype === 'maglev-train') {
    return (
      <group>
        {/* Superconducting electromagnetic guideway */}
        <mesh position={[0, 0.18, 0]} material={materials.carbon} receiveShadow>
          <boxGeometry args={[2.65, 0.36, 9.4]} />
        </mesh>
        <mesh position={[1.18, 0.38, 0]} material={materials.battery}>
          <boxGeometry args={[0.1, 0.06, 9.2]} />
        </mesh>
        <mesh position={[-1.18, 0.38, 0]} material={materials.battery}>
          <boxGeometry args={[0.1, 0.06, 9.2]} />
        </mesh>

        {/* Levitating lead car */}
        <group position={[0, 0.25 + ex * 0.4, 0]}>
          <mesh geometry={geos.maglevNose} material={materials.paint} castShadow receiveShadow />
          {/* Flush panoramic window strip */}
          <mesh position={[0, 1.38, -0.95]} material={materials.glass}>
            <boxGeometry args={[2.32, 0.48, 5.2]} />
          </mesh>
          {/* Aerodynamic cockpit visor */}
          <mesh position={[0, 1.38, 2.25]} rotation={[-0.35, 0, 0]} material={materials.glass}>
            <boxGeometry args={[1.75, 0.42, 1.15]} />
          </mesh>
          {/* Sliding passenger doors */}
          <group ref={doorLeftRef} position={[1.18, 1.12, -2.2]}>
            <mesh material={materials.titanium} castShadow>
              <boxGeometry args={[0.07, 1.45, 0.92]} />
            </mesh>
          </group>
          <group ref={doorRightRef} position={[-1.18, 1.12, -2.2]}>
            <mesh material={materials.titanium} castShadow>
              <boxGeometry args={[0.07, 1.45, 0.92]} />
            </mesh>
          </group>
          <mesh position={[0.72, 0.72, 3.85]} material={materials.headlight}>
            <boxGeometry args={[0.42, 0.08, 0.12]} />
          </mesh>
          <mesh position={[-0.72, 0.72, 3.85]} material={materials.headlight}>
            <boxGeometry args={[0.42, 0.08, 0.12]} />
          </mesh>
          <mesh position={[0, 1.88, -4.08]} material={materials.taillight}>
            <boxGeometry args={[1.8, 0.08, 0.1]} />
          </mesh>
        </group>
      </group>
    );
  }

  // 6. NAUTICA HYDROFOIL E1
  if (vehicle.bodyArchetype === 'hydrofoil-vessel') {
    return (
      <group>
        {/* Submerged T-foil struts & lifting wings */}
        <group ref={batteryPackRef}>
          <mesh position={[0.78, 0.34, 0.55]} material={materials.carbon}>
            <boxGeometry args={[0.08, 0.68, 0.36]} />
          </mesh>
          <mesh position={[-0.78, 0.34, 0.55]} material={materials.carbon}>
            <boxGeometry args={[0.08, 0.68, 0.36]} />
          </mesh>
          <mesh position={[0, 0.06, 0.55]} material={materials.carbon}>
            <boxGeometry args={[2.35, 0.05, 0.38]} />
          </mesh>
          <mesh position={[0, 0.34, -2.45]} material={materials.carbon}>
            <boxGeometry args={[0.1, 0.68, 0.36]} />
          </mesh>
          <mesh position={[0, 0.06, -2.45]} material={materials.carbon}>
            <boxGeometry args={[1.35, 0.05, 0.32]} />
          </mesh>
        </group>

        {/* Sculpted carbon hull */}
        <mesh geometry={geos.hullProfile} material={materials.paint} castShadow receiveShadow />

        {/* Aft teak-tone deck */}
        <mesh position={[0, 1.38, -1.35]} material={materials.battery}>
          <boxGeometry args={[1.65, 0.06, 2.8]} />
        </mesh>

        {/* Wrap-around marine salon glass */}
        <group ref={canopyGroupRef}>
          <mesh position={[0, 1.62, 0.65]} material={materials.glass} castShadow>
            <boxGeometry args={[1.64, 0.44, 2.15]} />
          </mesh>
          <mesh position={[0, 1.88, 0.35]} material={materials.paint}>
            <boxGeometry args={[1.55, 0.08, 1.85]} />
          </mesh>
        </group>

        {/* Deployable aft trim wing */}
        <group ref={spoilerRef} position={[0, 1.48, -3.28]}>
          <mesh material={materials.carbon}>
            <boxGeometry args={[1.72, 0.05, 0.28]} />
          </mesh>
        </group>

        <mesh position={[0, 1.24, 3.45]} material={materials.headlight}>
          <boxGeometry args={[0.55, 0.06, 0.14]} />
        </mesh>
        <mesh position={[0, 1.32, -3.38]} material={materials.taillight}>
          <boxGeometry args={[1.55, 0.06, 0.08]} />
        </mesh>
      </group>
    );
  }

  // 7. KINETIX URBAN MOTO
  if (vehicle.bodyArchetype === 'electric-moto') {
    const wheelR = 0.34;
    return (
      <group>
        {/* Structural aluminum battery monocoque */}
        <group ref={batteryPackRef}>
          <mesh position={[0, 0.56, 0.05]} material={materials.titanium} castShadow>
            <boxGeometry args={[0.32, 0.44, 0.92]} />
          </mesh>
        </group>

        {/* Sculpted fairing & tail cowl */}
        <group ref={canopyGroupRef}>
          <mesh position={[0, 0.88, 0.28]} material={materials.paint} castShadow>
            <boxGeometry args={[0.38, 0.32, 0.88]} />
          </mesh>
          <mesh position={[0, 0.84, -0.58]} rotation={[-0.18, 0, 0]} material={materials.paint} castShadow>
            <boxGeometry args={[0.28, 0.16, 0.82]} />
          </mesh>
          <mesh position={[0, 1.12, 0.68]} rotation={[-0.55, 0, 0]} material={materials.glass}>
            <boxGeometry args={[0.3, 0.28, 0.04]} />
          </mesh>
        </group>

        {/* Inverted front fork & handlebars */}
        <mesh position={[0.12, 0.68, 0.68]} rotation={[0.36, 0, 0]} material={materials.titanium}>
          <cylinderGeometry args={[0.032, 0.028, 0.78, 12]} />
        </mesh>
        <mesh position={[-0.12, 0.68, 0.68]} rotation={[0.36, 0, 0]} material={materials.titanium}>
          <cylinderGeometry args={[0.032, 0.028, 0.78, 12]} />
        </mesh>
        <mesh position={[0, 1.02, 0.56]} rotation={[0, 0, Math.PI / 2]} material={materials.carbon}>
          <cylinderGeometry args={[0.022, 0.022, 0.74, 12]} />
        </mesh>

        {/* Rear swingarm */}
        <mesh position={[0.14, 0.42, -0.52]} rotation={[0.18, 0, 0]} material={materials.titanium}>
          <boxGeometry args={[0.06, 0.1, 0.78]} />
        </mesh>
        <mesh position={[-0.14, 0.42, -0.52]} rotation={[0.18, 0, 0]} material={materials.titanium}>
          <boxGeometry args={[0.06, 0.1, 0.78]} />
        </mesh>

        <mesh position={[0, 0.86, 0.86]} material={materials.headlight}>
          <boxGeometry args={[0.22, 0.12, 0.08]} />
        </mesh>
        <mesh position={[0, 0.88, -0.98]} material={materials.taillight}>
          <boxGeometry args={[0.22, 0.05, 0.06]} />
        </mesh>

        <group position={[0, wheelR, 0.82]}>
          <VehicleWheelAssembly wheelId={config.wheelId} radius={wheelR} width={0.16} side="left" />
        </group>
        <group position={[0, wheelR, -0.82]}>
          <VehicleWheelAssembly wheelId={config.wheelId} radius={wheelR} width={0.2} side="left" />
        </group>
      </group>
    );
  }

  // 8. OMNIPOD URBAN SHUTTLE
  if (vehicle.bodyArchetype === 'urban-shuttle') {
    const wheelR = 0.34;
    const trackHalf = 0.92;
    const wheelbaseHalf = 1.55;

    return (
      <group>
        <group ref={batteryPackRef}>
          <mesh position={[0, 0.28, 0]} material={materials.battery}>
            <boxGeometry args={[1.55, 0.14, 3.3]} />
          </mesh>
        </group>
        <mesh geometry={geos.shuttleBody} material={materials.paint} castShadow receiveShadow />
        <group ref={canopyGroupRef}>
          <mesh position={[0, 1.38, 0]} material={materials.glass}>
            <boxGeometry args={[1.88, 1.15, 3.8]} />
          </mesh>
          {/* Roof perception halo */}
          <mesh position={[0, 2.34, 0]} material={materials.carbon}>
            <boxGeometry args={[1.45, 0.12, 2.4]} />
          </mesh>
        </group>

        {/* Sliding pocket doors */}
        <group ref={doorLeftRef} position={[0.96, 1.24, 0]}>
          <mesh material={materials.glass} castShadow>
            <boxGeometry args={[0.07, 1.48, 1.25]} />
          </mesh>
        </group>
        <group ref={doorRightRef} position={[-0.96, 1.24, 0]}>
          <mesh material={materials.glass} castShadow>
            <boxGeometry args={[0.07, 1.48, 1.25]} />
          </mesh>
        </group>

        <mesh position={[0, 0.68, 2.16]} material={materials.headlight}>
          <boxGeometry args={[1.45, 0.08, 0.08]} />
        </mesh>
        <mesh position={[0, 0.68, -2.16]} material={materials.taillight}>
          <boxGeometry args={[1.45, 0.08, 0.08]} />
        </mesh>

        {[
          { pos: [trackHalf + ex * 0.28, wheelR, wheelbaseHalf], side: 'left' as const },
          { pos: [-trackHalf - ex * 0.28, wheelR, wheelbaseHalf], side: 'right' as const },
          { pos: [trackHalf + ex * 0.28, wheelR, -wheelbaseHalf], side: 'left' as const },
          { pos: [-trackHalf - ex * 0.28, wheelR, -wheelbaseHalf], side: 'right' as const },
        ].map((w, idx) => (
          <group key={idx} position={w.pos as [number, number, number]}>
            <VehicleWheelAssembly
              wheelId={config.wheelId}
              radius={wheelR}
              width={0.24}
              side={w.side}
            />
          </group>
        ))}
      </group>
    );
  }

  // 9. VECTOR HYPER-TUBE POD
  return (
    <group>
      {/* Magnetic levitation sled track */}
      <mesh position={[0, 0.12, 0]} material={materials.carbon} receiveShadow>
        <boxGeometry args={[1.55, 0.22, 6.2]} />
      </mesh>
      <group position={[0, 0.44 + ex * 0.35, 0]}>
        {/* Main cylindrical pressure vessel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.paint} castShadow>
          <capsuleGeometry args={[0.88, 3.6, 16, 36]} />
        </mesh>
        {/* Axial compressor intake nose */}
        <mesh position={[0, 0, 2.66]} material={materials.titanium}>
          <torusGeometry args={[0.56, 0.09, 14, 32]} />
        </mesh>
        {/* Forward viewport */}
        <mesh position={[0, 0.42, 1.5]} material={materials.glass}>
          <boxGeometry args={[1.05, 0.32, 1.35]} />
        </mesh>
        {/* Gullwing hatch */}
        <group ref={doorLeftRef} position={[0.72, 0.52, 0]}>
          <mesh position={[-0.36, 0.24, 0]} material={materials.paint}>
            <boxGeometry args={[0.75, 0.14, 1.85]} />
          </mesh>
        </group>
        {/* Stabilizer fins */}
        <group ref={spoilerRef} position={[0, 0.48, -2.05]}>
          <mesh position={[0.82, 0, 0]} rotation={[0, 0, -0.45]} material={materials.carbon}>
            <boxGeometry args={[0.68, 0.05, 0.72]} />
          </mesh>
          <mesh position={[-0.82, 0, 0]} rotation={[0, 0, 0.45]} material={materials.carbon}>
            <boxGeometry args={[0.68, 0.05, 0.72]} />
          </mesh>
        </group>
        <mesh position={[0, 0, 2.7]} material={materials.headlight}>
          <torusGeometry args={[0.38, 0.035, 10, 24]} />
        </mesh>
        <mesh position={[0, 0, -2.68]} material={materials.taillight}>
          <torusGeometry args={[0.48, 0.045, 10, 24]} />
        </mesh>
      </group>
    </group>
  );
}
