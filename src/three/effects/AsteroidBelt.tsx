'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AsteroidBeltProps {
  count?: number;
  innerRadius?: number;
  outerRadius?: number;
  speed?: number;
}

export function AsteroidBelt({
  count = 500,
  innerRadius = 17.6,
  outerRadius = 19.6,
  speed = 0.03,
}: AsteroidBeltProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const transforms = useMemo(() => {
    const arr: Array<{
      matrix: THREE.Matrix4;
      color: THREE.Color;
    }> = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const r = innerRadius + Math.random() * (outerRadius - innerRadius);
      const y = (Math.random() - 0.5) * 0.9;
      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const scale = 0.04 + Math.random() * 0.11;
      dummy.scale.set(
        scale * (0.8 + Math.random() * 0.6),
        scale * (0.7 + Math.random() * 0.5),
        scale * (0.8 + Math.random() * 0.6)
      );
      dummy.updateMatrix();
      const shade = 0.42 + Math.random() * 0.35;
      arr.push({
        matrix: dummy.matrix.clone(),
        color: new THREE.Color(shade * 1.05, shade * 0.98, shade * 0.92),
      });
    }
    return arr;
  }, [count, innerRadius, outerRadius]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    transforms.forEach((t, i) => {
      mesh.setMatrixAt(i, t.matrix);
      mesh.setColorAt(i, t.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [transforms]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * speed;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial roughness={0.92} metalness={0.12} />
    </instancedMesh>
  );
}
