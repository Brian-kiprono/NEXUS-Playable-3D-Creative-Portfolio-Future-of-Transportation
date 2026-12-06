import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { CuboidCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { PORTFOLIO_PROJECTS, SKILL_CATEGORIES, WORLD_ZONES } from '@/src/data/portfolio';
import { getBrushedMetalTexture } from '@/src/scene/Materials/proceduralTextures';
import { useNexusStore } from '@/src/stores/useNexusStore';

function ZonePlaque({
  title,
  subtitle,
  accentHex,
  onSelect,
}: {
  title: string;
  subtitle: string;
  accentHex: string;
  onSelect: () => void;
}) {
  return (
    <Html position={[0, 4.4, 0]} center distanceFactor={22} zIndexRange={[10, 0]}>
      <button
        type="button"
        onClick={onSelect}
        className="group pointer-events-auto flex flex-col items-center rounded-lg border border-white/15 bg-[#0F141C]/90 px-3.5 py-2 text-center shadow-lg transition-transform hover:scale-105"
      >
        <span
          className="text-[11px] font-semibold tracking-wide"
          style={{ color: accentHex }}
        >
          {title}
        </span>
        <span className="mt-0.5 max-w-[180px] truncate text-[11px] text-slate-300">
          {subtitle}
        </span>
      </button>
    </Html>
  );
}

function ShaderWaveSculpture() {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const waveIntensity = useNexusStore((s) => s.labWaveIntensity);
  const reducedMotion = useNexusStore((s) => s.reducedMotion);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uAmp: { value: 0.25 },
          uColorA: { value: new THREE.Color('#FB7185') },
          uColorB: { value: new THREE.Color('#F59E0B') },
        },
        vertexShader: `
          uniform float uTime;
          uniform float uAmp;
          varying vec3 vNormalDir;
          varying float vWave;
          void main() {
            float wave = sin(position.x * 2.5 + uTime * 2.0) * cos(position.z * 2.5 - uTime * 1.6);
            vec3 displaced = position + normal * (wave * uAmp * 0.22);
            vWave = wave;
            vNormalDir = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying vec3 vNormalDir;
          varying float vWave;
          void main() {
            float fresnel = pow(1.0 - abs(vNormalDir.z), 2.2);
            vec3 base = mix(uColorA, uColorB, vWave * 0.5 + 0.5);
            vec3 finalColor = mix(base * 0.65, vec3(0.98, 0.96, 0.92), fresnel * 0.55);
            gl_FragColor = vec4(finalColor, 1.0);
          }
        `,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!reducedMotion) {
      shaderMaterial.uniforms.uTime.value += delta;
      if (meshRef.current) {
        meshRef.current.rotation.y += delta * 0.35;
      }
    }
    shaderMaterial.uniforms.uAmp.value = waveIntensity;
  });

  return (
    <mesh ref={meshRef} position={[26, 2.1, 14]} material={shaderMaterial} castShadow>
      <torusKnotGeometry args={[1.05, 0.32, 96, 20]} />
    </mesh>
  );
}

function LabPhysicsBodies() {
  const bodiesRef = useRef<Array<RapierRigidBody | null>>([]);
  const pulseNonce = useNexusStore((s) => s.labPhysicsPulseNonce);
  const lastPulseRef = useRef(0);

  const initialCoords: Array<[number, number, number]> = useMemo(
    () => [
      [22.5, 1.5, 11.2],
      [23.8, 1.5, 11.2],
      [25.1, 1.5, 11.2],
      [23.1, 2.7, 11.2],
      [24.4, 2.7, 11.2],
      [23.7, 3.9, 11.2],
    ],
    [],
  );

  useEffect(() => {
    if (pulseNonce === lastPulseRef.current) return;
    lastPulseRef.current = pulseNonce;
    bodiesRef.current.forEach((rb, idx) => {
      if (!rb) return;
      rb.applyImpulse(
        {
          x: (idx % 2 === 0 ? 1 : -1) * 2.5,
          y: 6.5 + (idx % 3) * 1.4,
          z: (idx % 3 === 0 ? 1 : -1) * 2.2,
        },
        true,
      );
    });
  }, [pulseNonce]);

  return (
    <group>
      {initialCoords.map((pos, idx) => (
        <RigidBody
          key={idx}
          ref={(el) => {
            bodiesRef.current[idx] = el;
          }}
          position={pos}
          restitution={0.62}
          friction={0.4}
          colliders="ball"
        >
          <mesh castShadow>
            <icosahedronGeometry args={[0.48, 2]} />
            <meshPhysicalMaterial
              color={idx % 2 === 0 ? '#F59E0B' : '#94A3B8'}
              metalness={0.85}
              roughness={0.2}
              clearcoat={0.9}
            />
          </mesh>
        </RigidBody>
      ))}
    </group>
  );
}

export function ZoneInstallations() {
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const innerRingRef = useRef<THREE.Mesh | null>(null);
  const pendulumRef = useRef<THREE.Group | null>(null);
  const brushedTex = useMemo(() => getBrushedMetalTexture(), []);

  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);
  const openProjectDetail = useNexusStore((s) => s.openProjectDetail);
  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);
  const reducedMotion = useNexusStore((s) => s.reducedMotion);

  const titaniumMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#CBD5E1',
        metalness: 0.9,
        roughness: 0.25,
        roughnessMap: brushedTex,
        anisotropy: 0.75,
        clearcoat: 0.4,
      }),
    [brushedTex],
  );

  const basaltPlinthMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111621',
        metalness: 0.35,
        roughness: 0.55,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      titaniumMat.dispose();
      basaltPlinthMat.dispose();
    };
  }, [titaniumMat, basaltPlinthMat]);

  useFrame((state, rawDelta) => {
    if (reducedMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += delta * 0.28;
      outerRingRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.18;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.42;
    }
    if (pendulumRef.current) {
      pendulumRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.1) * 0.32;
    }
  });

  const projectLayout: Array<[number, number, number]> = [
    [-22, 0, 10],
    [-30, 0, 10],
    [-22, 0, 18],
    [-30, 0, 18],
  ];

  return (
    <group>
      {/* 1. ARRIVAL ROTUNDA [0, 0, 0] */}
      <group position={[0, 0, 0]}>
        <RigidBody type="fixed">
          <mesh position={[0, 0.15, 0]} material={basaltPlinthMat} receiveShadow castShadow>
            <cylinderGeometry args={[4.4, 4.8, 0.3, 48]} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.9, 4.1, 48]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.1} />
        </mesh>
        <mesh ref={outerRingRef} position={[0, 2.8, 0]} material={titaniumMat} castShadow>
          <torusGeometry args={[2.1, 0.09, 18, 64]} />
        </mesh>
        <mesh ref={innerRingRef} position={[0, 2.8, 0]} material={titaniumMat} castShadow>
          <torusGeometry args={[1.45, 0.07, 16, 48]} />
        </mesh>
        <mesh position={[0, 2.8, 0]} castShadow>
          <octahedronGeometry args={[0.62, 0]} />
          <meshPhysicalMaterial
            color="#F59E0B"
            metalness={0.85}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* 2. ABOUT PAVILION [-24, 0, -16] */}
      <group position={[-24, 0, -16]}>
        <RigidBody type="fixed">
          <mesh position={[0, 0.18, 0]} material={basaltPlinthMat} receiveShadow>
            <cylinderGeometry args={[5.2, 5.6, 0.36, 36]} />
          </mesh>
        </RigidBody>
        {[-2.2, 0, 2.2].map((xOffset, idx) => (
          <RigidBody key={idx} type="fixed">
            <mesh position={[xOffset, 2.1 + idx * 0.25, -1.6]} material={titaniumMat} castShadow>
              <boxGeometry args={[1.1, 3.6 + idx * 0.5, 0.28]} />
            </mesh>
          </RigidBody>
        ))}
        {/* Kinetic pendulum arch */}
        <group position={[0, 4.2, 1.5]}>
          <mesh position={[0, 0, 0]} material={basaltPlinthMat}>
            <boxGeometry args={[3.8, 0.22, 0.35]} />
          </mesh>
          <group ref={pendulumRef}>
            <mesh position={[0, -1.3, 0]} material={titaniumMat}>
              <cylinderGeometry args={[0.04, 0.04, 2.6, 12]} />
            </mesh>
            <mesh position={[0, -2.6, 0]} castShadow>
              <sphereGeometry args={[0.42, 24, 24]} />
              <meshPhysicalMaterial color="#38BDF8" metalness={0.85} roughness={0.16} clearcoat={1} />
            </mesh>
          </group>
        </group>
        <ZonePlaque
          title="About"
          subtitle="Philosophy & Craft"
          accentHex="#38BDF8"
          onSelect={() => setOverlayMode('about')}
        />
      </group>

      {/* 3. SKILLS OBSERVATORY [24, 0, -16] */}
      <group position={[24, 0, -16]}>
        <RigidBody type="fixed">
          <mesh position={[0, 0.16, 0]} material={basaltPlinthMat} receiveShadow>
            <cylinderGeometry args={[6.4, 6.8, 0.32, 48]} />
          </mesh>
        </RigidBody>
        {SKILL_CATEGORIES.map((skill, idx) => {
          const angle = ((idx - 4) / 8) * Math.PI * 1.35;
          const rad = 4.4;
          const height = 1.8 + (idx % 3) * 0.55;
          return (
            <group
              key={skill.id}
              position={[Math.sin(angle) * rad, 0.32, Math.cos(angle) * -rad]}
              rotation={[0, -angle, 0]}
            >
              <mesh
                position={[0, height / 2, 0]}
                material={titaniumMat}
                castShadow
                onClick={(e) => {
                  e.stopPropagation();
                  setOverlayMode('skills');
                }}
              >
                <boxGeometry args={[0.75, height, 0.45]} />
              </mesh>
              <mesh position={[0, height + 0.18, 0]}>
                <boxGeometry args={[0.78, 0.08, 0.48]} />
                <meshStandardMaterial
                  color={skill.accentHex}
                  emissive={skill.accentHex}
                  emissiveIntensity={1.2}
                />
              </mesh>
            </group>
          );
        })}
        <ZonePlaque
          title="Skills"
          subtitle="9 Technical Disciplines"
          accentHex="#A78BFA"
          onSelect={() => setOverlayMode('skills')}
        />
      </group>

      {/* 4. PROJECTS EXHIBITION [-26, 0, 14] */}
      <group>
        {PORTFOLIO_PROJECTS.map((project, idx) => {
          const [px, py, pz] = projectLayout[idx % projectLayout.length];
          return (
            <group key={project.id} position={[px, py, pz]}>
              <RigidBody type="fixed">
                <mesh position={[0, 0.55, 0]} material={basaltPlinthMat} castShadow receiveShadow>
                  <boxGeometry args={[1.9, 1.1, 1.9]} />
                </mesh>
              </RigidBody>
              <mesh
                position={[0, 1.9, 0]}
                castShadow
                onClick={(e) => {
                  e.stopPropagation();
                  openProjectDetail(project.id);
                }}
              >
                {idx === 0 && <octahedronGeometry args={[0.68, 0]} />}
                {idx === 1 && <torusGeometry args={[0.55, 0.18, 16, 40]} />}
                {idx === 2 && <dodecahedronGeometry args={[0.62, 0]} />}
                {idx === 3 && <icosahedronGeometry args={[0.64, 0]} />}
                <meshPhysicalMaterial
                  color={project.previewAccent}
                  metalness={0.82}
                  roughness={0.18}
                  clearcoat={1}
                />
              </mesh>
              <Html position={[0, 3.1, 0]} center distanceFactor={20} zIndexRange={[10, 0]}>
                <button
                  type="button"
                  onClick={() => openProjectDetail(project.id)}
                  className="pointer-events-auto rounded-md border border-white/15 bg-[#0F141C]/90 px-3 py-1.5 text-left shadow-md transition-colors hover:border-amber-400/50"
                >
                  <div className="text-[11px] font-semibold text-white whitespace-nowrap">
                    {project.title}
                  </div>
                  <div className="text-[10px] text-slate-400">{project.kicker}</div>
                </button>
              </Html>
            </group>
          );
        })}
      </group>

      {/* 5. EXPERIMENTAL LABORATORY [26, 0, 14] */}
      <group>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[5.5, 0.15, 5.5]} position={[26, 0.15, 14]} />
          <mesh position={[26, 0.15, 14]} material={basaltPlinthMat} receiveShadow>
            <boxGeometry args={[11, 0.3, 11]} />
          </mesh>
        </RigidBody>
        <ShaderWaveSculpture />
        <LabPhysicsBodies />
        <group position={[26, 0, 14]}>
          <ZonePlaque
            title="Experimental Lab"
            subtitle="Physics & GLSL Shaders"
            accentHex="#FB7185"
            onSelect={() => setOverlayMode('laboratory')}
          />
        </group>
      </group>

      {/* 6. FUTURE OF TRANSPORTATION PORTAL [0, 0, -34] */}
      <group position={[0, 0, -34]}>
        <RigidBody type="fixed">
          <mesh position={[0, 0.2, 0]} material={basaltPlinthMat} receiveShadow>
            <boxGeometry args={[11.5, 0.4, 7.5]} />
          </mesh>
        </RigidBody>
        {/* Sculpted parabolic architectural gateway */}
        <mesh position={[0, 3.4, 0]} rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[4.4, 0.26, 18, 56, Math.PI]} />
          <meshPhysicalMaterial
            color="#E2E8F0"
            metalness={0.92}
            roughness={0.16}
            clearcoat={0.85}
          />
        </mesh>
        <mesh position={[0, 3.4, 0.22]}>
          <torusGeometry args={[4.1, 0.06, 12, 56, Math.PI]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.6} />
        </mesh>
        {/* Portal entry pad */}
        <mesh
          position={[0, 0.42, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            setExperienceMode('transportation');
          }}
        >
          <circleGeometry args={[3.2, 48]} />
          <meshStandardMaterial
            color="#1E293B"
            emissive="#F59E0B"
            emissiveIntensity={0.22}
            roughness={0.25}
            metalness={0.7}
          />
        </mesh>
        <ZonePlaque
          title={WORLD_ZONES[5].title}
          subtitle="Enter Mobility Exhibition"
          accentHex="#F59E0B"
          onSelect={() => setExperienceMode('transportation')}
        />
      </group>

      {/* 7. CONTACT SANCTUARY [0, 0, 28] */}
      <group position={[0, 0, 28]}>
        <RigidBody type="fixed">
          <mesh position={[0, 0.16, 0]} material={basaltPlinthMat} receiveShadow>
            <cylinderGeometry args={[4.6, 5.0, 0.32, 40]} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.6, 40]} />
          <meshPhysicalMaterial color="#0F172A" metalness={0.65} roughness={0.1} clearcoat={1} />
        </mesh>
        <mesh
          position={[0, 1.8, 0]}
          material={titaniumMat}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            setOverlayMode('contact');
          }}
        >
          <cylinderGeometry args={[0.18, 0.45, 2.8, 24]} />
        </mesh>
        <mesh position={[0, 3.35, 0]}>
          <sphereGeometry args={[0.28, 20, 20]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.4} />
        </mesh>
        <ZonePlaque
          title="Contact"
          subtitle="Inquiries & Profiles"
          accentHex="#E2E8F0"
          onSelect={() => setOverlayMode('contact')}
        />
      </group>
    </group>
  );
}
