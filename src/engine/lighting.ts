import * as THREE from "three";

export interface LightingSnapshot {
  skyTop: THREE.Color;
  skyHorizon: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  ambientColor: THREE.Color;
  ambientIntensity: number;
  keyColor: THREE.Color;
  keyIntensity: number;
  keyPosition: [number, number, number];
  lampEmissiveMultiplier: number;
}

interface LightingStop {
  t: number;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  ambientColor: string;
  ambientIntensity: number;
  keyColor: string;
  keyIntensity: number;
  keyPosition: [number, number, number];
  lampEmissiveMultiplier: number;
}

const LIGHTING_STOPS: readonly LightingStop[] = [
  {
    t: 0.0, // Misty golden dawn (Ch 1-2)
    skyTop: "#D9C5A0",
    skyHorizon: "#FFF0C8",
    fogColor: "#F5DFB8",
    fogDensity: 0.028,
    ambientColor: "#FCEAD0",
    ambientIntensity: 0.85,
    keyColor: "#FFD79A",
    keyIntensity: 1.45,
    keyPosition: [14, 9, 10],
    lampEmissiveMultiplier: 0.75,
  },
  {
    t: 0.3, // Bright Kerala morning (Ch 3-5)
    skyTop: "#9CC0D4",
    skyHorizon: "#FFF8E9",
    fogColor: "#EFE3CC",
    fogDensity: 0.011,
    ambientColor: "#FFF5E1",
    ambientIntensity: 1.05,
    keyColor: "#FFE7B8",
    keyIntensity: 2.1,
    keyPosition: [10, 18, 12],
    lampEmissiveMultiplier: 0.55,
  },
  {
    t: 0.62, // Lamp-lit golden hour mood (Ch 6-7)
    skyTop: "#7B4E4B",
    skyHorizon: "#E6A964",
    fogColor: "#B77C52",
    fogDensity: 0.015,
    ambientColor: "#F2C48D",
    ambientIntensity: 0.72,
    keyColor: "#FFB668",
    keyIntensity: 1.6,
    keyPosition: [-12, 8, 9],
    lampEmissiveMultiplier: 1.35,
  },
  {
    t: 0.82, // Warm tabletop dusk-interior light (Ch 8-9)
    skyTop: "#493022",
    skyHorizon: "#9A6C44",
    fogColor: "#5C3D2A",
    fogDensity: 0.014,
    ambientColor: "#F0D3A8",
    ambientIntensity: 0.82,
    keyColor: "#FFCE8C",
    keyIntensity: 1.55,
    keyPosition: [4, 12, 6],
    lampEmissiveMultiplier: 1.25,
  },
  {
    t: 1.0, // Sacred night courtyard (Ch 10-12)
    skyTop: "#14070B",
    skyHorizon: "#310E17",
    fogColor: "#210A11",
    fogDensity: 0.022,
    ambientColor: "#9D6E52",
    ambientIntensity: 0.42,
    keyColor: "#E6C98A",
    keyIntensity: 0.75,
    keyPosition: [-8, 10, 8],
    lampEmissiveMultiplier: 2.0,
  },
];

const _c1 = new THREE.Color();
const _c2 = new THREE.Color();

export function sampleLighting(timeOfDay: number, out?: LightingSnapshot): LightingSnapshot {
  const t = Math.max(0, Math.min(1, timeOfDay));
  let a = LIGHTING_STOPS[0]!;
  let b = LIGHTING_STOPS[LIGHTING_STOPS.length - 1]!;

  for (let i = 0; i < LIGHTING_STOPS.length - 1; i++) {
    const cur = LIGHTING_STOPS[i]!;
    const nxt = LIGHTING_STOPS[i + 1]!;
    if (t >= cur.t && t <= nxt.t) {
      a = cur;
      b = nxt;
      break;
    }
  }

  const k = Math.abs(b.t - a.t) < 1e-6 ? 0 : (t - a.t) / (b.t - a.t);
  const target: LightingSnapshot = out ?? {
    skyTop: new THREE.Color(),
    skyHorizon: new THREE.Color(),
    fogColor: new THREE.Color(),
    fogDensity: 0.02,
    ambientColor: new THREE.Color(),
    ambientIntensity: 0.8,
    keyColor: new THREE.Color(),
    keyIntensity: 1.5,
    keyPosition: [10, 12, 10],
    lampEmissiveMultiplier: 1.0,
  };

  target.skyTop.copy(_c1.set(a.skyTop)).lerp(_c2.set(b.skyTop), k);
  target.skyHorizon.copy(_c1.set(a.skyHorizon)).lerp(_c2.set(b.skyHorizon), k);
  target.fogColor.copy(_c1.set(a.fogColor)).lerp(_c2.set(b.fogColor), k);
  target.fogDensity = a.fogDensity + (b.fogDensity - a.fogDensity) * k;
  target.ambientColor.copy(_c1.set(a.ambientColor)).lerp(_c2.set(b.ambientColor), k);
  target.ambientIntensity =
    a.ambientIntensity + (b.ambientIntensity - a.ambientIntensity) * k;
  target.keyColor.copy(_c1.set(a.keyColor)).lerp(_c2.set(b.keyColor), k);
  target.keyIntensity = a.keyIntensity + (b.keyIntensity - a.keyIntensity) * k;
  target.keyPosition = [
    a.keyPosition[0] + (b.keyPosition[0] - a.keyPosition[0]) * k,
    a.keyPosition[1] + (b.keyPosition[1] - a.keyPosition[1]) * k,
    a.keyPosition[2] + (b.keyPosition[2] - a.keyPosition[2]) * k,
  ];
  target.lampEmissiveMultiplier =
    a.lampEmissiveMultiplier + (b.lampEmissiveMultiplier - a.lampEmissiveMultiplier) * k;

  return target;
}
