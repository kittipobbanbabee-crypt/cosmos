'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { GalaxyPhenomenonId } from '@/types/cosmos';
import { getGlowTexture } from '@/lib/textures';
import { Starfield } from '@/three/effects/Starfield';
import { WebGLErrorBoundary } from '@/three/controls/WebGLErrorBoundary';

function BlackHoleObject({ isMobile }: { isMobile: boolean }) {
  const diskRef = useRef<THREE.Points>(null);
  const haloRef = useRef<THREE.Points>(null);
  const glowTex = useMemo(() => getGlowTexture(), []);

  const diskData = useMemo(() => {
    const count = isMobile ? 2200 : 4800;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const inner = new THREE.Color('#fef3c7');
    const mid = new THREE.Color('#f97316');
    const outer = new THREE.Color('#38bdf8');
    const dark = new THREE.Color('#7c2d12');

    for (let i = 0; i < count; i++) {
      const t = Math.pow(Math.random(), 1.35);
      const r = 2.05 + t * 5.8;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * (0.24 * (1 - t * 0.45));
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = height;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      const c = new THREE.Color();
      if (t < 0.2) c.copy(inner).lerp(mid, t / 0.2);
      else if (t < 0.65) c.copy(mid).lerp(dark, (t - 0.2) / 0.45);
      else c.copy(dark).lerp(outer, (t - 0.65) / 0.35);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { pos, col };
  }, [isMobile]);

  const lensingHalo = useMemo(() => {
    const count = isMobile ? 1200 : 2600;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const inner = new THREE.Color('#fff7ed');
    const outer = new THREE.Color('#fb923c');
    const blue = new THREE.Color('#60a5fa');

    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const r = 2.02 + Math.pow(t, 1.5) * 1.4;
      const angle = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = Math.sin(angle) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
      const c = new THREE.Color().copy(inner).lerp(t > 0.6 ? blue : outer, t);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { pos, col };
  }, [isMobile]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (diskRef.current) diskRef.current.rotation.y += dt * 0.42;
    if (haloRef.current) haloRef.current.rotation.z -= dt * 0.14;
  });

  return (
    <group rotation={[0.18, 0, -0.26]}>
      {/* Event horizon */}
      <mesh>
        <sphereGeometry args={[1.92, 64, 64]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      {/* Thin glowing photon ring */}
      <mesh>
        <torusGeometry args={[1.98, 0.045, 16, 100]} />
        <meshBasicMaterial color="#fffbeb" transparent opacity={0.92} />
      </mesh>
      {/* Outer gravitational glow */}
      <sprite scale={[9.5, 9.5, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#f59e0b"
          transparent
          opacity={0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      {/* Horizontal swirling accretion disk */}
      <points ref={diskRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[diskData.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[diskData.col, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={glowTex}
          size={0.28}
          vertexColors
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      {/* Warped gravitational lensing ring */}
      <points ref={haloRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lensingHalo.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[lensingHalo.col, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={glowTex}
          size={0.22}
          vertexColors
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function NebulaObject({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const glowTex = useMemo(() => getGlowTexture(), []);

  const clouds = useMemo(() => {
    const palette = ['#a855f7', '#7e22ce', '#c084fc', '#38bdf8', '#ec4899', '#4f46e5'];
    const total = isMobile ? 16 : 30;
    return Array.from({ length: total }).map((_, i) => {
      // Sculpt 3 ascending cosmic pillars inspired by reference #3
      const pillar = i % 3;
      const baseX = (pillar - 1) * 2.9;
      const h = (i / total) * 6.0 - 2.6;
      return {
        pos: [
          baseX + (Math.random() - 0.5) * 2.6,
          h + (Math.random() - 0.5) * 1.4,
          (Math.random() - 0.5) * 3.8,
        ] as [number, number, number],
        scale: 3.2 + Math.random() * 4.4,
        color: palette[i % palette.length],
        opacity: 0.24 + Math.random() * 0.22,
      };
    });
  }, [isMobile]);

  const youngStars = useMemo(() => {
    const count = isMobile ? 120 : 280;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 13;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    return pos;
  }, [isMobile]);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.08;
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <sprite key={idx} position={c.pos} scale={[c.scale, c.scale * 1.15, 1]}>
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
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[youngStars, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#e0f2fe"
          size={0.14}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function SpiralGalaxyObject({
  isMobile,
  coreColor,
  outerColor,
  arms = 4,
  tilt = [0.45, 0, 0.15] as [number, number, number],
}: {
  isMobile: boolean;
  coreColor: string;
  outerColor: string;
  arms?: number;
  tilt?: [number, number, number];
}) {
  const ref = useRef<THREE.Points>(null);
  const glowTex = useMemo(() => getGlowTexture(), []);

  const { pos, col } = useMemo(() => {
    const count = isMobile ? 2600 : 5800;
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);
    const cCore = new THREE.Color(coreColor);
    const cOuter = new THREE.Color(outerColor);

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 1.25) * 7.8;
      const arm = (i % arms) * ((Math.PI * 2) / arms);
      const spin = r * 0.85;
      const scatter = (Math.random() - 0.5) * (0.65 + r * 0.16);
      const angle = arm + spin + scatter;

      p[i * 3] = Math.cos(angle) * r;
      p[i * 3 + 1] = (Math.random() - 0.5) * (0.75 * Math.exp(-r * 0.25) + 0.12);
      p[i * 3 + 2] = Math.sin(angle) * r;

      const mix = new THREE.Color().copy(cCore).lerp(cOuter, r / 7.8);
      c[i * 3] = mix.r;
      c[i * 3 + 1] = mix.g;
      c[i * 3 + 2] = mix.b;
    }
    return { pos: p, col: c };
  }, [isMobile, coreColor, outerColor, arms]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.05) * 0.1;
  });

  return (
    <group rotation={tilt}>
      <sprite scale={[5.2, 5.2, 1]}>
        <spriteMaterial
          map={glowTex}
          color={coreColor}
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[col, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={glowTex}
          size={0.26}
          vertexColors
          transparent
          opacity={0.92}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function StarClusterObject({ isMobile }: { isMobile: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const glowTex = useMemo(() => getGlowTexture(), []);

  const { pos, col } = useMemo(() => {
    const count = isMobile ? 1600 : 3800;
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);
    const hot = new THREE.Color('#67e8f9');
    const gold = new THREE.Color('#fde047');
    const white = new THREE.Color('#ffffff');

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 2.2) * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      p[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      p[i * 3 + 1] = r * Math.cos(phi);
      p[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const pick = Math.random();
      const color = pick > 0.65 ? hot : pick > 0.3 ? white : gold;
      c[i * 3] = color.r;
      c[i * 3 + 1] = color.g;
      c[i * 3 + 2] = color.b;
    }
    return { pos: p, col: c };
  }, [isMobile]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.05) * 0.09;
  });

  return (
    <group>
      <sprite scale={[6.0, 6.0, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#bae6fd"
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[col, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={glowTex}
          size={0.3}
          vertexColors
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function DeepSpaceWebObject({ isMobile }: { isMobile: boolean }) {
  const ref = useRef<THREE.Group>(null);

  const { nodePos, lineObject } = useMemo(() => {
    const count = isMobile ? 48 : 85;
    const nodes: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      nodes.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 12
        )
      );
    }

    const linePts: THREE.Vector3[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 3.8) {
          linePts.push(nodes[i], nodes[j]);
        }
      }
    }

    const pos = new Float32Array(count * 3);
    nodes.forEach((n, idx) => {
      pos[idx * 3] = n.x;
      pos[idx * 3 + 1] = n.y;
      pos[idx * 3 + 2] = n.z;
    });

    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
    const lineMat = new THREE.LineBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
    });
    return { nodePos: pos, lineObject: new THREE.LineSegments(lineGeo, lineMat) };
  }, [isMobile]);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += Math.min(delta, 0.05) * 0.06;
      ref.current.rotation.x += Math.min(delta, 0.05) * 0.02;
    }
  });

  return (
    <group ref={ref}>
      <primitive object={lineObject} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodePos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#a5f3fc"
          size={0.32}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export function GalaxyScene({
  activeId,
  isMobile,
}: {
  activeId: GalaxyPhenomenonId;
  isMobile: boolean;
}) {
  return (
    <WebGLErrorBoundary fallbackTitle="Deep Space 3D Visualization">
      <Canvas
        key={activeId}
        camera={{ position: [0, 2.8, 12.2], fov: 46 }}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#02040f']} />
        <ambientLight intensity={0.4} />
        <Starfield count={isMobile ? 1200 : 2600} radius={90} speed={0.006} />

        {activeId === 'black-hole' && <BlackHoleObject isMobile={isMobile} />}
        {activeId === 'nebula' && <NebulaObject isMobile={isMobile} />}
        {activeId === 'milky-way' && (
          <SpiralGalaxyObject
            isMobile={isMobile}
            coreColor="#fef3c7"
            outerColor="#38bdf8"
            arms={4}
            tilt={[0.48, 0, 0.12]}
          />
        )}
        {activeId === 'andromeda' && (
          <SpiralGalaxyObject
            isMobile={isMobile}
            coreColor="#f5d0fe"
            outerColor="#6366f1"
            arms={3}
            tilt={[0.65, 0.25, -0.35]}
          />
        )}
        {activeId === 'star-cluster' && <StarClusterObject isMobile={isMobile} />}
        {activeId === 'deep-space' && <DeepSpaceWebObject isMobile={isMobile} />}

        <OrbitControls enableDamping dampingFactor={0.06} minDistance={4.5} maxDistance={26} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
