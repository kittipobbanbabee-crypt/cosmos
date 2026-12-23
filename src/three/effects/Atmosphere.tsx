'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

interface AtmosphereProps {
  radius: number;
  color: string;
  intensity?: number;
  power?: number;
  side?: THREE.Side;
}

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vec3 viewDir = normalize(vViewPosition);
    float rim = 1.0 - max(dot(vNormal, viewDir), 0.0);
    float glow = pow(clamp(rim, 0.0, 1.0), uPower) * uIntensity;
    gl_FragColor = vec4(uColor, glow);
  }
`;

export function Atmosphere({
  radius,
  color,
  intensity = 0.85,
  power = 3.2,
  side = THREE.FrontSide,
}: AtmosphereProps) {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
      uPower: { value: power },
    }),
    [color, intensity, power]
  );

  return (
    <mesh>
      <sphereGeometry args={[radius, 48, 48]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={side}
      />
    </mesh>
  );
}
