import * as THREE from 'three';
import { CelestialId } from '@/types/cosmos';

// Deterministic pseudo-random helper for consistent procedural textures
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fast 2D periodic value noise for seamless equirectangular maps
function createNoise2D(seed: number) {
  const rand = mulberry32(seed);
  const size = 64;
  const grid = new Float32Array(size * size);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();

  const sample = (x: number, y: number) => {
    const xi = ((Math.floor(x) % size) + size) % size;
    const yi = ((Math.floor(y) % size) + size) % size;
    const x1 = (xi + 1) % size;
    const y1 = (yi + 1) % size;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const aa = grid[yi * size + xi];
    const ba = grid[yi * size + x1];
    const ab = grid[y1 * size + xi];
    const bb = grid[y1 * size + x1];
    return aa * (1 - u) * (1 - v) + ba * u * (1 - v) + ab * (1 - u) * v + bb * u * v;
  };

  return (x: number, y: number, octaves = 4) => {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    let max = 0;
    for (let i = 0; i < octaves; i++) {
      val += sample(x * freq, y * freq) * amp;
      max += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return val / max;
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(lerp(c1[0], c2[0], k)),
    Math.round(lerp(c1[1], c2[1], k)),
    Math.round(lerp(c1[2], c2[2], k)),
  ];
}

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeTexture(canvas: HTMLCanvasElement, repeatX = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, 1);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function getPlanetTexture(id: CelestialId): THREE.CanvasTexture {
  const key = `planet-${id}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const d = img.data;

  if (id === 'earth') {
    const n1 = createNoise2D(101);
    const n2 = createNoise2D(202);
    for (let y = 0; y < h; y++) {
      const lat = Math.abs(y / h - 0.5) * 2; // 0 equator -> 1 pole
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const elev = n1(u * 8, v * 4, 5) * 0.72 + n2(u * 16, v * 8, 4) * 0.28;
        const ice = lat + (n2(u * 10, v * 6, 3) - 0.5) * 0.25 > 0.87;
        let rgb: [number, number, number];

        if (ice) {
          rgb = lerpColor([215, 232, 248], [248, 252, 255], (lat - 0.75) * 4);
        } else if (elev < 0.49) {
          // Deep ocean to shallow turquoise coast
          const t = elev / 0.49;
          rgb = lerpColor([5, 22, 68], [14, 108, 178], Math.pow(t, 1.8));
          if (elev > 0.455) {
            rgb = lerpColor(rgb, [24, 160, 200], (elev - 0.455) / 0.035);
          }
        } else if (elev < 0.53) {
          // Coastline & fertile green lowlands
          const moisture = n2(u * 6 + 3, v * 4 + 1, 3);
          rgb = moisture > 0.48 ? [34, 112, 62] : [168, 148, 104];
        } else if (elev < 0.66) {
          // Forest / desert continents inspired by Earth reference
          const desertBand = Math.exp(-Math.pow((lat - 0.28) / 0.16, 2));
          const dryness = n2(u * 5 + 7, v * 4 + 2, 3) * 0.65 + desertBand * 0.55;
          rgb =
            dryness > 0.62
              ? lerpColor([186, 158, 114], [148, 118, 82], (elev - 0.53) / 0.13)
              : lerpColor([26, 86, 46], [76, 118, 62], (elev - 0.53) / 0.13);
        } else {
          // Mountains to snowy peaks
          rgb = lerpColor([108, 96, 84], [220, 225, 232], (elev - 0.66) / 0.22);
        }

        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  } else if (id === 'sun') {
    const n1 = createNoise2D(11);
    const n2 = createNoise2D(22);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const f = n1(u * 12, v * 6, 5) * 0.6 + n2(u * 24, v * 12, 4) * 0.4;
        let rgb: [number, number, number];
        if (f < 0.4) rgb = lerpColor([180, 42, 0], [242, 112, 12], f / 0.4);
        else if (f < 0.68) rgb = lerpColor([242, 112, 12], [255, 200, 56], (f - 0.4) / 0.28);
        else rgb = lerpColor([255, 200, 56], [255, 248, 208], (f - 0.68) / 0.32);

        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  } else if (id === 'mars') {
    const n1 = createNoise2D(303);
    const n2 = createNoise2D(404);
    for (let y = 0; y < h; y++) {
      const lat = Math.abs(y / h - 0.5) * 2;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const f = n1(u * 10, v * 5, 5) * 0.7 + n2(u * 20, v * 10, 4) * 0.3;
        let rgb = lerpColor([112, 46, 28], [218, 116, 72], f);
        if (f < 0.36) rgb = lerpColor([72, 32, 24], rgb, f / 0.36);
        if (lat > 0.9 + (n2(u * 8, v * 4, 2) - 0.5) * 0.08) {
          rgb = lerpColor(rgb, [235, 224, 215], (lat - 0.88) * 10);
        }
        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  } else if (id === 'jupiter') {
    const n1 = createNoise2D(505);
    const n2 = createNoise2D(606);
    const palette: [number, number, number][] = [
      [158, 126, 98],
      [218, 198, 168],
      [188, 118, 76],
      [232, 216, 186],
      [164, 108, 74],
      [208, 178, 144],
      [138, 96, 72],
    ];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const swirl = (n1(u * 10, v * 6, 4) - 0.5) * 0.06 + (n2(u * 22, v * 10, 3) - 0.5) * 0.025;
        const bandPos = ((v + swirl) * 12 + 12) % palette.length;
        const i0 = Math.floor(bandPos);
        const i1 = (i0 + 1) % palette.length;
        let rgb = lerpColor(palette[i0], palette[i1], bandPos - i0);

        // Great Red Spot
        const dx = (u - 0.62) / 0.085;
        const dy = (v - 0.62) / 0.055;
        const dist = dx * dx + dy * dy;
        if (dist < 1.2) {
          const spotT = Math.max(0, 1 - dist / 1.2);
          rgb = lerpColor(rgb, [196, 82, 54], Math.pow(spotT, 0.7));
        }

        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  } else if (id === 'saturn') {
    const n1 = createNoise2D(707);
    const palette: [number, number, number][] = [
      [182, 162, 128],
      [226, 206, 166],
      [204, 182, 138],
      [238, 224, 186],
      [176, 152, 118],
    ];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const swirl = (n1(u * 8, v * 5, 3) - 0.5) * 0.025;
        const bandPos = ((v + swirl) * 10 + 10) % palette.length;
        const i0 = Math.floor(bandPos);
        const i1 = (i0 + 1) % palette.length;
        const rgb = lerpColor(palette[i0], palette[i1], bandPos - i0);
        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  } else if (id === 'venus') {
    const n1 = createNoise2D(808);
    const n2 = createNoise2D(909);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const f = n1(u * 6, v * 4, 4) * 0.65 + n2(u * 14, v * 6, 4) * 0.35;
        const rgb = lerpColor([178, 128, 72], [244, 212, 156], f);
        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  } else if (id === 'mercury') {
    const n1 = createNoise2D(111);
    const n2 = createNoise2D(222);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const f = n1(u * 14, v * 7, 5) * 0.6 + n2(u * 28, v * 14, 4) * 0.4;
        const rgb = lerpColor([88, 84, 80], [190, 184, 178], f);
        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  } else if (id === 'uranus') {
    const n1 = createNoise2D(333);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const band = Math.sin(v * Math.PI * 6) * 0.08 + 0.5;
        const f = band * 0.7 + n1(u * 5, v * 4, 3) * 0.3;
        const rgb = lerpColor([96, 198, 218], [168, 238, 248], f);
        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  } else {
    // neptune
    const n1 = createNoise2D(444);
    const n2 = createNoise2D(555);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const v = y / h;
        const swirl = (n1(u * 8, v * 6, 4) - 0.5) * 0.08;
        const f = (Math.sin((v + swirl) * Math.PI * 10) * 0.5 + 0.5) * 0.5 + n2(u * 12, v * 6, 3) * 0.5;
        let rgb = lerpColor([22, 56, 162], [68, 138, 242], f);
        // Subtle white cirrus streaks
        if (f > 0.84) rgb = lerpColor(rgb, [205, 230, 255], (f - 0.84) / 0.16);
        const idx = (y * w + x) * 4;
        d[idx] = rgb[0];
        d[idx + 1] = rgb[1];
        d[idx + 2] = rgb[2];
        d[idx + 3] = 255;
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = makeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

export function getEarthCloudsTexture(): THREE.CanvasTexture {
  const key = 'earth-clouds';
  const cached = textureCache.get(key);
  if (cached) return cached;

  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const n1 = createNoise2D(999);
  const n2 = createNoise2D(888);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const v = y / h;
      const c = n1(u * 9, v * 5, 5) * 0.65 + n2(u * 18, v * 10, 4) * 0.35;
      const alpha = Math.max(0, Math.min(1, (c - 0.46) * 3.1));
      const idx = (y * w + x) * 4;
      d[idx] = 242;
      d[idx + 1] = 248;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(alpha * 225);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = makeTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

export function getRingTexture(planet: 'saturn' | 'uranus'): THREE.CanvasTexture {
  const key = `ring-${planet}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const w = 512;
  const h = 16;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  for (let x = 0; x < w; x++) {
    const t = x / w;
    let alpha = 0;
    let r = 220;
    let g = 200;
    let b = 164;

    if (planet === 'saturn') {
      // C, B, Cassini Division, A, F rings
      if (t < 0.08) alpha = t * 2.2;
      else if (t < 0.24) {
        alpha = 0.28 + Math.sin(t * 190) * 0.08;
        r = 168;
        g = 152;
        b = 128;
      } else if (t < 0.56) {
        alpha = 0.85 + Math.sin(t * 260) * 0.1;
        r = 232;
        g = 212;
        b = 172;
      } else if (t < 0.63) {
        // Cassini division gap
        alpha = 0.06;
      } else if (t < 0.9) {
        alpha = 0.62 + Math.sin(t * 210) * 0.12;
        r = 205;
        g = 186;
        b = 154;
      } else if (t > 0.93 && t < 0.96) {
        alpha = 0.35;
      } else {
        alpha = 0;
      }
    } else {
      // Uranus subtle cyan ice rings
      alpha =
        (Math.abs(t - 0.32) < 0.06 || Math.abs(t - 0.68) < 0.08 || Math.abs(t - 0.88) < 0.03)
          ? 0.28
          : 0.05;
      r = 148;
      g = 215;
      b = 240;
    }

    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
    ctx.fillRect(x, 0, 1, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getGlowTexture(): THREE.CanvasTexture {
  const key = 'radial-glow';
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.22, 'rgba(255,255,255,0.65)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
