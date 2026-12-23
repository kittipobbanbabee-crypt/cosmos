'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CelestialBody } from '@/types/cosmos';
import { PlanetMesh } from '@/three/planets/PlanetMesh';
import { WebGLErrorBoundary } from '@/three/controls/WebGLErrorBoundary';

export function PlanetPreviewScene({ body }: { body: CelestialBody }) {
  const previewRadius = body.hasRings ? 1.15 : 1.55;

  return (
    <WebGLErrorBoundary fallbackTitle={body.name}>
      <Canvas camera={{ position: [0, 0.6, 4.6], fov: 40 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.45} color="#bfdbfe" />
        <directionalLight position={[4, 3, 5]} intensity={2.8} color="#f8fafc" />
        <directionalLight position={[-4, -2, -3]} intensity={0.7} color="#7c3aed" />
        <PlanetMesh body={body} standalone radiusOverride={previewRadius} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.9} />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
