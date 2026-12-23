'use client';

import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { SOLAR_SYSTEM_BODIES } from '@/data/planets';
import { CelestialBody } from '@/types/cosmos';
import { Starfield } from '@/three/effects/Starfield';
import { AsteroidBelt } from '@/three/effects/AsteroidBelt';
import { PlanetMesh } from '@/three/planets/PlanetMesh';
import { WebGLErrorBoundary } from '@/three/controls/WebGLErrorBoundary';

interface SolarSystemSceneProps {
  selectedBody: CelestialBody | null;
  onSelectBody: (body: CelestialBody | null) => void;
  orbitPaused: boolean;
  speedMultiplier: number;
  resetSignal: number;
  isMobile: boolean;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 26, 48);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

function CameraRig({
  selectedBody,
  positionRefMap,
  controlsRef,
  resetSignal,
}: {
  selectedBody: CelestialBody | null;
  positionRefMap: React.MutableRefObject<Record<string, THREE.Vector3>>;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  resetSignal: number;
}) {
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const desiredPos = useRef(DEFAULT_CAM_POS.clone());
  const desiredTarget = useRef(DEFAULT_TARGET.clone());
  const lastReset = useRef(resetSignal);

  useEffect(() => {
    if (selectedBody) {
      isTransitioning.current = true;
    }
  }, [selectedBody]);

  useEffect(() => {
    if (resetSignal !== lastReset.current) {
      lastReset.current = resetSignal;
      desiredPos.current.copy(DEFAULT_CAM_POS);
      desiredTarget.current.copy(DEFAULT_TARGET);
      isTransitioning.current = true;
    }
  }, [resetSignal]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const controls = controlsRef.current;
    if (!controls) return;

    if (selectedBody) {
      const targetPos = positionRefMap.current[selectedBody.id];
      if (targetPos) {
        desiredTarget.current.copy(targetPos);
        const dist = Math.max(selectedBody.radius * 4.4, 3.6);
        const offsetDir = new THREE.Vector3(0.65, 0.42, 0.88).normalize();
        desiredPos.current.copy(targetPos).addScaledVector(offsetDir, dist);

        // Smoothly follow orbiting planet while letting user orbit after transition settles
        controls.target.lerp(desiredTarget.current, dt * 4.5);
        if (isTransitioning.current) {
          camera.position.lerp(desiredPos.current, dt * 3.8);
          if (camera.position.distanceTo(desiredPos.current) < 0.25) {
            isTransitioning.current = false;
          }
        }
        controls.update();
      }
    } else if (isTransitioning.current) {
      camera.position.lerp(desiredPos.current, dt * 3.2);
      controls.target.lerp(desiredTarget.current, dt * 3.5);
      if (camera.position.distanceTo(desiredPos.current) < 0.35) {
        isTransitioning.current = false;
      }
      controls.update();
    }
  });

  return null;
}

function SolarSystemContent({
  selectedBody,
  onSelectBody,
  orbitPaused,
  speedMultiplier,
  resetSignal,
  isMobile,
}: SolarSystemSceneProps) {
  const positionRefMap = useRef<Record<string, THREE.Vector3>>({});
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <>
      <color attach="background" args={['#02040f']} />
      <ambientLight intensity={0.28} color="#93c5fd" />
      <hemisphereLight args={['#a5b4fc', '#0f172a', 0.32]} />

      <Starfield count={isMobile ? 1600 : 3800} radius={165} speed={0.004} />
      <AsteroidBelt count={isMobile ? 220 : 520} innerRadius={17.6} outerRadius={19.6} speed={orbitPaused ? 0 : 0.025 * speedMultiplier} />

      <group>
        {SOLAR_SYSTEM_BODIES.map((body) => (
          <PlanetMesh
            key={body.id}
            body={body}
            isSelected={selectedBody?.id === body.id}
            orbitPaused={orbitPaused}
            speedMultiplier={speedMultiplier}
            positionRefMap={positionRefMap}
            onSelect={(clicked) => onSelectBody(clicked)}
          />
        ))}
      </group>

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.06}
        minDistance={2.8}
        maxDistance={95}
        enablePan={!isMobile}
      />

      <CameraRig
        selectedBody={selectedBody}
        positionRefMap={positionRefMap}
        controlsRef={controlsRef}
        resetSignal={resetSignal}
      />
    </>
  );
}

export function SolarSystemScene(props: SolarSystemSceneProps) {
  return (
    <WebGLErrorBoundary fallbackTitle="Solar System 3D Simulation">
      <Canvas
        camera={{ position: [0, 26, 48], fov: 46, near: 0.1, far: 400 }}
        dpr={props.isMobile ? [1, 1.5] : [1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => props.onSelectBody(null)}
      >
        <SolarSystemContent {...props} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
