import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { PORTFOLIO_PROJECTS, WORLD_ZONES } from '@/src/data/portfolio';
import { useNexusStore } from '@/src/stores/useNexusStore';
import type { WorldZoneId } from '@/src/types';

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

const PROJECT_PEDESTAL_POSITIONS: Array<{ id: string; pos: [number, number, number] }> = [
  { id: PORTFOLIO_PROJECTS[0].id, pos: [-22, 0, 10] },
  { id: PORTFOLIO_PROJECTS[1].id, pos: [-30, 0, 10] },
  { id: PORTFOLIO_PROJECTS[2].id, pos: [-22, 0, 18] },
  { id: PORTFOLIO_PROJECTS[3].id, pos: [-30, 0, 18] },
];

export function PlayerController() {
  const bodyRef = useRef<RapierRigidBody | null>(null);
  const visualGroupRef = useRef<THREE.Group | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const yawRef = useRef(0);
  const pitchRef = useRef(0.36);
  const zoomRef = useRef(11.5);
  const dragActiveRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const lastJumpAtRef = useRef(0);
  const lastZoneCheckRef = useRef<WorldZoneId | null>(null);
  const lastProjectCheckRef = useRef<string | null>(null);
  const lastTeleportNonceRef = useRef(0);

  const { camera, gl } = useThree();

  const teleportTarget = useNexusStore((s) => s.teleportTarget);
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const reducedMotion = useNexusStore((s) => s.reducedMotion);

  useEffect(() => {
    if (overlayMode !== 'none') {
      keysRef.current = {};
      dragActiveRef.current = false;
    }
  }, [overlayMode]);

  const hullMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#E2E8F0',
        metalness: 0.72,
        roughness: 0.22,
        clearcoat: 0.9,
      }),
    [],
  );

  const trimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1E293B',
        metalness: 0.85,
        roughness: 0.35,
      }),
    [],
  );

  const visorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F59E0B',
        emissive: '#F59E0B',
        emissiveIntensity: 1.6,
        roughness: 0.2,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      hullMat.dispose();
      trimMat.dispose();
      visorMat.dispose();
    };
  }, [hullMat, trimMat, visorMat]);

  // Keyboard listeners + E interaction + Escape close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isInput) return;

      keysRef.current[e.code] = true;

      if (e.code === 'KeyE') {
        const state = useNexusStore.getState();
        if (state.overlayMode !== 'none') return;
        if (state.nearbyProjectId) {
          state.openProjectDetail(state.nearbyProjectId);
        } else if (state.nearbyZone === 'transportation') {
          state.setExperienceMode('transportation');
        } else if (state.nearbyZone && state.nearbyZone !== 'arrival') {
          state.setOverlayMode(state.nearbyZone);
        }
      } else if (e.code === 'Escape') {
        const state = useNexusStore.getState();
        if (state.comparisonOpen) {
          state.setComparisonOpen(false);
        } else if (state.overlayMode !== 'none') {
          state.setOverlayMode('none');
        }
      } else if (e.code === 'KeyH') {
        const state = useNexusStore.getState();
        state.setHudCollapsed(!state.hudCollapsed);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
      dragActiveRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Mouse / pointer camera orbit around explorer
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2) return;
      dragActiveRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragActiveRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      yawRef.current -= dx * 0.0055;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current + dy * 0.0045, 0.14, 1.15);
    };

    const onPointerUp = () => {
      dragActiveRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (useNexusStore.getState().overlayMode !== 'none') return;
      zoomRef.current = THREE.MathUtils.clamp(zoomRef.current + e.deltaY * 0.008, 6.5, 22);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  // Handle fast-travel teleport requests
  useEffect(() => {
    if (!teleportTarget || teleportTarget.nonce === lastTeleportNonceRef.current) {
      return;
    }
    lastTeleportNonceRef.current = teleportTarget.nonce;
    const rb = bodyRef.current;
    if (!rb) return;
    rb.setTranslation(
      {
        x: teleportTarget.position[0],
        y: teleportTarget.position[1],
        z: teleportTarget.position[2],
      },
      true,
    );
    rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
  }, [teleportTarget]);

  useFrame((_, rawDelta) => {
    const rb = bodyRef.current;
    if (!rb) return;

    const delta = Math.min(rawDelta, 0.05);
    const state = useNexusStore.getState();
    const keys = keysRef.current;
    const pos = rb.translation();
    const vel = rb.linvel();

    // Movement input allowed only when no modal drawer blocks focus
    const canControl = state.overlayMode === 'none';
    let moveX = 0;
    let moveZ = 0;
    if (canControl) {
      if (keys.KeyW || keys.ArrowUp) moveZ -= 1;
      if (keys.KeyS || keys.ArrowDown) moveZ += 1;
      if (keys.KeyA || keys.ArrowLeft) moveX -= 1;
      if (keys.KeyD || keys.ArrowRight) moveX += 1;

      if (Math.abs(state.mobileInput.x) > 0.05 || Math.abs(state.mobileInput.y) > 0.05) {
        moveX += state.mobileInput.x;
        moveZ += state.mobileInput.y;
      }
    }

    const sprinting = Boolean(keys.ShiftLeft || keys.ShiftRight);
    const speed = sprinting ? 12.5 : 8.2;

    // Camera-relative movement direction
    _forward.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current)).normalize();
    _right.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current)).normalize();

    _moveDir.set(0, 0, 0);
    _moveDir.addScaledVector(_right, moveX);
    _moveDir.addScaledVector(_forward, -moveZ);

    if (_moveDir.lengthSq() > 0.001) {
      _moveDir.normalize();
      const targetVx = _moveDir.x * speed;
      const targetVz = _moveDir.z * speed;
      rb.setLinvel(
        {
          x: THREE.MathUtils.lerp(vel.x, targetVx, 1 - Math.exp(-12 * delta)),
          y: vel.y,
          z: THREE.MathUtils.lerp(vel.z, targetVz, 1 - Math.exp(-12 * delta)),
        },
        true,
      );

      if (visualGroupRef.current) {
        const targetAngle = Math.atan2(_moveDir.x, _moveDir.z);
        const currentY = visualGroupRef.current.rotation.y;
        const diff = Math.atan2(Math.sin(targetAngle - currentY), Math.cos(targetAngle - currentY));
        visualGroupRef.current.rotation.y = currentY + diff * (1 - Math.exp(-10 * delta));
      }
    } else {
      rb.setLinvel(
        {
          x: THREE.MathUtils.lerp(vel.x, 0, 1 - Math.exp(-10 * delta)),
          y: vel.y,
          z: THREE.MathUtils.lerp(vel.z, 0, 1 - Math.exp(-10 * delta)),
        },
        true,
      );
    }

    // Jump when grounded
    const wantsJump = (keys.Space || state.mobileInput.jump) && canControl;
    const now = performance.now();
    if (wantsJump && Math.abs(vel.y) < 0.25 && pos.y < 1.8 && now - lastJumpAtRef.current > 450) {
      lastJumpAtRef.current = now;
      rb.applyImpulse({ x: 0, y: 7.4, z: 0 }, true);
      if (state.mobileInput.jump) {
        state.setMobileInput({ jump: false });
      }
    }

    // Safety reset if rover falls outside bounds
    if (pos.y < -12) {
      rb.setTranslation({ x: 0, y: 2, z: 7 }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }

    // Subtle hover animation on energy ring
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += delta * 1.1;
    }

    // Smooth camera follow
    const camDist = zoomRef.current;
    const horiz = Math.cos(pitchRef.current) * camDist;
    const vert = Math.sin(pitchRef.current) * camDist + 1.2;

    _camGoal.set(
      pos.x + Math.sin(yawRef.current) * horiz,
      pos.y + vert,
      pos.z + Math.cos(yawRef.current) * horiz,
    );
    _camTarget.set(pos.x, pos.y + 0.85, pos.z);

    const camLambda = reducedMotion ? 18 : 7.5;
    camera.position.lerp(_camGoal, 1 - Math.exp(-camLambda * delta));
    _lookTarget.lerp(_camTarget, 1 - Math.exp(-12 * delta));
    camera.lookAt(_lookTarget);

    // Proximity detection for Zones and Project Pedestals
    let detectedZone: WorldZoneId | null = null;
    for (const zone of WORLD_ZONES) {
      const dx = pos.x - zone.position[0];
      const dz = pos.z - zone.position[2];
      const radius = zone.id === 'transportation' ? 8.5 : 7.2;
      if (dx * dx + dz * dz < radius * radius) {
        detectedZone = zone.id;
        break;
      }
    }
    if (detectedZone !== lastZoneCheckRef.current) {
      lastZoneCheckRef.current = detectedZone;
      state.setNearbyZone(detectedZone);
      if (detectedZone) {
        state.setActiveZone(detectedZone);
      }
    }

    let detectedProject: string | null = null;
    for (const p of PROJECT_PEDESTAL_POSITIONS) {
      const dx = pos.x - p.pos[0];
      const dz = pos.z - p.pos[2];
      if (dx * dx + dz * dz < 3.4 * 3.4) {
        detectedProject = p.id;
        break;
      }
    }
    if (detectedProject !== lastProjectCheckRef.current) {
      lastProjectCheckRef.current = detectedProject;
      state.setNearbyProjectId(detectedProject);
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={1.6}
      position={[0, 1.4, 7]}
      enabledRotations={[false, false, false]}
      linearDamping={0.4}
    >
      <CapsuleCollider args={[0.45, 0.52]} />
      <group ref={visualGroupRef}>
        {/* Lower chassis base */}
        <mesh position={[0, -0.35, 0]} material={trimMat} castShadow>
          <cylinderGeometry args={[0.62, 0.72, 0.24, 24]} />
        </mesh>
        {/* Sculpted rover dome */}
        <mesh position={[0, 0.05, 0]} material={hullMat} castShadow>
          <capsuleGeometry args={[0.44, 0.42, 12, 24]} />
        </mesh>
        {/* Directional amber optical visor */}
        <mesh position={[0, 0.2, 0.36]} material={visorMat}>
          <boxGeometry args={[0.46, 0.14, 0.18]} />
        </mesh>
        {/* Stabilization halo */}
        <mesh ref={ringRef} position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={visorMat}>
          <torusGeometry args={[0.78, 0.028, 12, 36]} />
        </mesh>
      </group>
    </RigidBody>
  );
}
