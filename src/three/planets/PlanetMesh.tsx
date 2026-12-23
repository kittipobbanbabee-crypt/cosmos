'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { CelestialBody } from '@/types/cosmos';
import {
  getEarthCloudsTexture,
  getGlowTexture,
  getPlanetTexture,
  getRingTexture,
} from '@/lib/textures';
import { Atmosphere } from '@/three/effects/Atmosphere';

interface PlanetMeshProps {
  body: CelestialBody;
  isSelected?: boolean;
  orbitPaused?: boolean;
  speedMultiplier?: number;
  onSelect?: (body: CelestialBody, worldPosition: THREE.Vector3) => void;
  positionRefMap?: React.MutableRefObject<Record<string, THREE.Vector3>>;
  standalone?: boolean; // Used for Hero Earth or Info Panel 3D preview
  radiusOverride?: number;
}

function createRadialRingGeometry(inner: number, outer: number, segments = 96) {
  const geo = new THREE.RingGeometry(inner, outer, segments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const len = v3.length();
    const u = (len - inner) / (outer - inner);
    uv.setXY(i, u, 0.5);
  }
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function PlanetMesh({
  body,
  isSelected = false,
  orbitPaused = false,
  speedMultiplier = 1,
  onSelect,
  positionRefMap,
  standalone = false,
  radiusOverride,
}: PlanetMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(body.initialAngle);
  const [hovered, setHovered] = useState(false);

  const r = radiusOverride ?? body.radius;

  const surfaceTexture = useMemo(() => getPlanetTexture(body.id), [body.id]);
  const cloudTexture = useMemo(
    () => (body.id === 'earth' ? getEarthCloudsTexture() : null),
    [body.id]
  );
  const ringTexture = useMemo(() => {
    if (body.id === 'saturn') return getRingTexture('saturn');
    if (body.id === 'uranus') return getRingTexture('uranus');
    return null;
  }, [body.id]);
  const glowTexture = useMemo(() => (body.id === 'sun' ? getGlowTexture() : null), [body.id]);

  const ringGeometry = useMemo(() => {
    if (!body.hasRings || !body.ringInner || !body.ringOuter) return null;
    const scale = r / body.radius;
    return createRadialRingGeometry(body.ringInner * scale, body.ringOuter * scale, 96);
  }, [body.hasRings, body.ringInner, body.ringOuter, body.radius, r]);

  const orbitCurve = useMemo(() => {
    if (standalone || body.orbitRadius <= 0) return null;
    const pts: THREE.Vector3[] = [];
    const segs = 128;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * body.orbitRadius, 0, Math.sin(a) * body.orbitRadius));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [standalone, body.orbitRadius]);

  const orbitLineObject = useMemo(() => {
    if (!orbitCurve) return null;
    const isHighlight = isSelected || hovered;
    const mat = new THREE.LineBasicMaterial({
      color: isHighlight
        ? '#38bdf8'
        : body.id === 'earth'
          ? '#38bdf8'
          : body.id === 'saturn'
            ? '#eab308'
            : '#475569',
      transparent: true,
      opacity: isHighlight ? 0.85 : body.id === 'earth' ? 0.42 : 0.24,
    });
    return new THREE.LineLoop(orbitCurve, mat);
  }, [orbitCurve, isSelected, hovered, body.id]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!standalone && body.orbitRadius > 0) {
      if (!orbitPaused) {
        angleRef.current += body.orbitSpeed * speedMultiplier * dt * 0.45;
      }
      if (groupRef.current) {
        const x = Math.cos(angleRef.current) * body.orbitRadius;
        const z = Math.sin(angleRef.current) * body.orbitRadius;
        groupRef.current.position.set(x, 0, z);
        if (positionRefMap) {
          positionRefMap.current[body.id] = groupRef.current.position;
        }
      }
    } else if (positionRefMap && groupRef.current) {
      positionRefMap.current[body.id] = groupRef.current.position;
    }

    if (meshRef.current) {
      meshRef.current.rotation.y += body.rotationSpeed * dt * 0.55;
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y += (body.rotationSpeed * 1.18 + 0.06) * dt * 0.55;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!onSelect || !groupRef.current) return;
    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    onSelect(body, worldPos);
  };

  const tiltRad = THREE.MathUtils.degToRad(body.axialTilt);

  return (
    <group>
      {/* Glowing Orbital Path */}
      {orbitLineObject && <primitive object={orbitLineObject} />}

      {/* Celestial Body Group */}
      <group
        ref={groupRef}
        position={
          standalone
            ? [0, 0, 0]
            : [Math.cos(body.initialAngle) * body.orbitRadius, 0, Math.sin(body.initialAngle) * body.orbitRadius]
        }
      >
        <group rotation={[0, 0, tiltRad]}>
          {body.id === 'sun' ? (
            <>
              <mesh
                ref={meshRef}
                onClick={handleClick}
                onPointerOver={() => {
                  setHovered(true);
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  setHovered(false);
                  document.body.style.cursor = 'auto';
                }}
              >
                <sphereGeometry args={[r, 48, 48]} />
                <meshBasicMaterial map={surfaceTexture} />
              </mesh>
              <Atmosphere radius={r * 1.12} color="#ffae33" intensity={1.1} power={2.2} side={THREE.BackSide} />
              <Atmosphere radius={r * 1.24} color="#ff6a00" intensity={0.45} power={3.4} side={THREE.BackSide} />
              {glowTexture && (
                <sprite scale={[r * 4.8, r * 4.8, 1]}>
                  <spriteMaterial
                    map={glowTexture}
                    color="#ffb84d"
                    transparent
                    opacity={0.78}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                  />
                </sprite>
              )}
              {!standalone && <pointLight color="#fff4dc" intensity={110} distance={140} decay={1.2} />}
            </>
          ) : (
            <>
              <mesh
                ref={meshRef}
                onClick={handleClick}
                onPointerOver={() => {
                  setHovered(true);
                  if (onSelect) document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  setHovered(false);
                  document.body.style.cursor = 'auto';
                }}
              >
                <sphereGeometry args={[r, 48, 48]} />
                <meshStandardMaterial
                  map={surfaceTexture}
                  roughness={body.id === 'earth' ? 0.52 : 0.78}
                  metalness={body.id === 'earth' ? 0.14 : 0.04}
                />
              </mesh>

              {/* Earth dynamic cloud deck */}
              {cloudTexture && (
                <mesh ref={cloudRef}>
                  <sphereGeometry args={[r * 1.018, 48, 48]} />
                  <meshStandardMaterial
                    map={cloudTexture}
                    transparent
                    opacity={0.82}
                    depthWrite={false}
                    roughness={0.85}
                  />
                </mesh>
              )}

              {/* Fresnel atmospheric limb glow */}
              {body.atmosphereColor && (
                <>
                  <Atmosphere
                    radius={r * (body.id === 'earth' ? 1.06 : 1.045)}
                    color={body.atmosphereColor}
                    intensity={body.id === 'earth' ? 0.95 : 0.42}
                    power={body.id === 'earth' ? 2.8 : 3.6}
                  />
                  {body.id === 'earth' && (
                    <Atmosphere
                      radius={r * 1.14}
                      color="#1d4ed8"
                      intensity={0.45}
                      power={3.8}
                      side={THREE.BackSide}
                    />
                  )}
                </>
              )}

              {/* Saturn / Uranus rings */}
              {ringGeometry && ringTexture && (
                <mesh geometry={ringGeometry}>
                  <meshStandardMaterial
                    map={ringTexture}
                    transparent
                    opacity={body.id === 'saturn' ? 0.94 : 0.55}
                    side={THREE.DoubleSide}
                    roughness={0.68}
                    metalness={0.08}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </>
          )}
        </group>

        {/* Subtle selection/hover targeting ring */}
        {(isSelected || (hovered && !standalone)) && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r * 1.38, r * 1.48, 64]} />
            <meshBasicMaterial
              color={isSelected ? '#38bdf8' : '#ffffff'}
              transparent
              opacity={isSelected ? 0.85 : 0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
