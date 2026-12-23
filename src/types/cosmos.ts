export type CelestialId =
  | 'sun'
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export interface CelestialBody {
  id: CelestialId;
  name: string;
  thaiName: string;
  type: 'star' | 'terrestrial' | 'gas-giant' | 'ice-giant';
  radius: number; // 3D scene radius
  orbitRadius: number; // 3D scene orbit radius (0 for Sun)
  orbitSpeed: number; // radians/sec multiplier
  rotationSpeed: number; // axial spin
  axialTilt: number; // degrees
  initialAngle: number; // starting orbital angle in radians
  color: string; // representative accent color
  atmosphereColor?: string;
  hasRings?: boolean;
  ringInner?: number;
  ringOuter?: number;
  stats: {
    distanceFromSun: string;
    diameter: string;
    temperature: string;
    orbitalPeriod: string;
    rotationPeriod: string;
    moons: string;
  };
  tagline: string;
  description: string;
  facts: string[];
}

export type GalaxyPhenomenonId =
  | 'milky-way'
  | 'andromeda'
  | 'black-hole'
  | 'nebula'
  | 'star-cluster'
  | 'deep-space';

export interface GalaxyPhenomenon {
  id: GalaxyPhenomenonId;
  name: string;
  thaiName: string;
  category: string;
  accentColor: string;
  secondaryColor: string;
  distance: string;
  scale: string;
  age: string;
  summary: string;
  description: string;
  highlights: string[];
  cameraPosition: [number, number, number];
}
