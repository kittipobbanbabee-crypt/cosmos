'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getBodyById } from '@/data/planets';
import { getGlowTexture } from '@/lib/textures';
import { Starfield } from '@/three/effects/Starfield';
import { PlanetMesh } from '@/three/planets/PlanetMesh';
import { WebGLErrorBoundary } from '@/three/controls/WebGLErrorBoundary';

function NebulaBackdrop({ count }: { count: number }) {
  const glowTex = useMemo(() => getGlowTexture(), []);
  const clouds = useMemo(() => {
    const colors = ['#4c1d95', '#1d4ed8', '#7e22ce', '#0e7490', '#312e81'];
    return Array.from({ length: count }).map((_, i) => ({
      pos: [
        (Math.random() - 0.5) * 42,
        (Math.random() - 0.5) * 20,
        -18 - Math.random() * 20,
      ] as [number, number, number],
      scale: 12 + Math.random() * 14,
      color: colors[i % colors.length],
      opacity: 0.14 + Math.random() * 0.1,
    }));
  }, [count]);

  return (
    <group>
      {clouds.map((c, idx) => (
        <sprite key={idx} position={c.pos} scale={[c.scale, c.scale * 0.75, 1]}>
          <spriteMaterial
            map={glowTex}
            color={c.color}
            transparent
            opacity={c.opacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

function HeroContent({ isMobile }: { isMobile: boolean }) {
  const rigRef = useRef<THREE.Group>(null);
  const earthBody = useMemo(() => getBodyById('earth')!, []);
  const glowTex = useMemo(() => getGlowTexture(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (rigRef.current) {
      // Smooth mouse parallax movement
      const targetX = state.pointer.x * (isMobile ? 0.25 : 0.65);
      const targetY = state.pointer.y * (isMobile ? 0.18 : 0.45);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetX * 0.18, dt * 3);
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, -targetY * 0.12, dt * 3);
      state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX * 0.8, dt * 2.2);
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY * 0.55, dt * 2.2);
      state.camera.lookAt(0, 0, 0);
    }
  });

  return (
    <>
      <color attach="background" args={['#020512']} />
      <ambientLight intensity={0.28} color="#93c5fd" />
      <directionalLight position={[-8, 3, 5]} intensity={3.2} color="#e0f2fe" />
      <directionalLight position={[8, -2, -6]} intensity={0.85} color="#7c3aed" />

      <Starfield count={isMobile ? 1400 : 3400} radius={95} speed={0.012} />
      <NebulaBackdrop count={isMobile ? 7 : 12} />

      <group ref={rigRef} position={[0, -0.1, 0]}>
        <PlanetMesh body={earthBody} standalone radiusOverride={isMobile ? 2.15 : 2.95} />

        {/* Cinematic sunrise lens flare on the left limb matching reference #1 */}
        <sprite position={[isMobile ? -2.1 : -2.92, 0.05, 0.7]} scale={[4.8, 4.8, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#e0f7ff"
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
        <sprite position={[isMobile ? -2.1 : -2.92, 0.05, 0.75]} scale={[9.5, 1.35, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#38bdf8"
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>
    </>
  );
}

export function HeroScene({ isMobile }: { isMobile: boolean }) {
  return (
    <WebGLErrorBoundary fallbackTitle="Hero 3D Universe">
      <Canvas
        camera={{ position: [0, 0, 8.8], fov: 42 }}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <HeroContent isMobile={isMobile} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
