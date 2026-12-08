"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createFlameGlowTexture } from "@/engine/textures";
import { useUIStore } from "@/stores/uiStore";

/**
 * Reusable warm brass material props (PBR gold/bell-metal, roughness 0.35-0.45)
 */
export const BRASS_PROPS = {
  color: "#D4A84E",
  metalness: 0.92,
  roughness: 0.32,
} as const;

export const BELL_METAL_PROPS = {
  color: "#8E6F32",
  metalness: 0.88,
  roughness: 0.38,
} as const;

/**
 * Builds an authentic rectangular hipped Kerala temple roof geometry
 * (wide horizontal sweep, steep pitch, rectangular footprint instead of square pyramid).
 */
export function buildKeralaHippedRoofGeometry(
  baseWidth: number,
  baseDepth: number,
  ridgeWidth: number,
  height: number
): THREE.BufferGeometry {
  const hw = baseWidth / 2;
  const hd = baseDepth / 2;
  const rw = ridgeWidth / 2;

  // 4 bottom corners + 2 ridge endpoints
  const bl = [-hw, 0, hd];
  const br = [hw, 0, hd];
  const tr = [hw, 0, -hd];
  const tl = [-hw, 0, -hd];
  const rl = [-rw, height, 0];
  const rr = [rw, height, 0];

  const verts = new Float32Array([
    // Front slope (quad -> 2 tris)
    ...bl, ...br, ...rr,
    ...bl, ...rr, ...rl,
    // Back slope
    ...tr, ...tl, ...rl,
    ...tr, ...rl, ...rr,
    // Left hip triangle
    ...tl, ...bl, ...rl,
    // Right hip triangle
    ...br, ...tr, ...rr,
  ]);

  // Planar UV mapping for clay roof tiles
  const uvs = new Float32Array([
    0, 0, 3, 0, 2.5, 1,
    0, 0, 2.5, 1, 0.5, 1,
    0, 0, 3, 0, 2.5, 1,
    0, 0, 2.5, 1, 0.5, 1,
    0, 0, 1.5, 0, 0.75, 1,
    0, 0, 1.5, 0, 0.75, 1,
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Small glowing flame with additive soft sprite (no post-processing needed).
 */
export function LampFlame({
  position = [0, 0, 0],
  scale = 1,
  lit = true,
  intensity = 1,
}: {
  position?: [number, number, number];
  scale?: number;
  lit?: boolean;
  intensity?: number;
}) {
  const spriteRef = useRef<THREE.Sprite>(null);
  const glowTex = useMemo(() => createFlameGlowTexture(), []);
  const reducedMotion = useUIStore((s) => s.reducedMotion);

  useEffect(() => {
    return () => glowTex.dispose();
  }, [glowTex]);

  useFrame(({ clock }) => {
    if (!spriteRef.current || !lit || reducedMotion) return;
    const t = clock.getElapsedTime();
    const flicker = 1 + Math.sin(t * 7.3 + position[0] * 4) * 0.08;
    spriteRef.current.scale.setScalar(0.45 * scale * flicker);
  });

  if (!lit) return null;

  return (
    <group position={position}>
      <mesh>
        <coneGeometry args={[0.028 * scale, 0.095 * scale, 8]} />
        <meshBasicMaterial color="#FFF3C4" />
      </mesh>
      <sprite ref={spriteRef} scale={[0.45 * scale, 0.45 * scale, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#FFB84D"
          transparent
          opacity={Math.min(1, 0.75 * intensity)}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

/**
 * Procedural Kerala Nilavilakku (also used as instant stand-in before/if GLB loads).
 */
export function ProceduralNilavilakku({
  position = [0, 0, 0],
  scale = 1,
  litWicks = [true, true, true, true, true],
  onWickClick,
}: {
  position?: [number, number, number];
  scale?: number;
  litWicks?: boolean[];
  onWickClick?: (idx: number) => void;
}) {
  const pts = useMemo(
    () =>
      [
        [0, 0],
        [0.36, 0],
        [0.34, 0.05],
        [0.2, 0.12],
        [0.08, 0.22],
        [0.068, 0.52],
        [0.095, 0.57],
        [0.065, 0.62],
        [0.06, 0.88],
        [0.14, 0.94],
        [0.32, 1.03],
        [0.28, 1.05],
        [0.1, 1.01],
        [0.06, 1.08],
        [0.08, 1.16],
        [0.04, 1.34],
        [0.0, 1.46],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    []
  );

  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[pts, 28]} />
        <meshStandardMaterial {...BRASS_PROPS} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i / 5) * Math.PI * 2;
        const x = Math.cos(angle) * 0.31;
        const z = Math.sin(angle) * 0.31;
        const isLit = litWicks[i] ?? false;
        return (
          <group
            key={i}
            position={[x, 1.06, z]}
            onClick={(e) => {
              if (!onWickClick) return;
              e.stopPropagation();
              onWickClick(i);
            }}
          >
            <mesh>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
            <LampFlame lit={isLit} scale={0.78} />
          </group>
        );
      })}
    </group>
  );
}

/**
 * Instanced floating jasmine petals with curl-like gentle drift.
 */
export function InstancedJasminePetals({
  count,
  area = [18, 10, 18],
  origin = [0, 3, 0],
  color = "#FFF8E9",
}: {
  count: number;
  area?: [number, number, number];
  origin?: [number, number, number];
  color?: string;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const reducedMotion = useUIStore((s) => s.reducedMotion);

  const seeds = useMemo(() => {
    const arr: Array<{ x: number; y: number; z: number; speed: number; phase: number }> = [];
    for (let i = 0; i < count; i++) {
      const s = (i * 9301 + 49297) % 233280;
      const r1 = s / 233280;
      const r2 = ((i * 7919 + 104729) % 233280) / 233280;
      const r3 = ((i * 3571 + 29989) % 233280) / 233280;
      arr.push({
        x: (r1 - 0.5) * area[0],
        y: (r2 - 0.5) * area[1],
        z: (r3 - 0.5) * area[2],
        speed: 0.25 + r1 * 0.35,
        phase: r2 * Math.PI * 2,
      });
    }
    return arr;
  }, [count, area]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    seeds.forEach((p, i) => {
      dummy.position.set(origin[0] + p.x, origin[1] + p.y, origin[2] + p.z);
      dummy.rotation.set(p.phase, p.phase * 0.7, 0);
      dummy.scale.set(0.08, 0.04, 0.14);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [seeds, origin, dummy]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh || reducedMotion) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < seeds.length; i++) {
      const p = seeds[i]!;
      const yCycle = ((p.y - t * p.speed + area[1] * 0.5) % area[1]) - area[1] * 0.5;
      const y = yCycle < -area[1] * 0.5 ? yCycle + area[1] : yCycle;
      const x = p.x + Math.sin(t * 0.6 + p.phase) * 0.45;
      const z = p.z + Math.cos(t * 0.5 + p.phase) * 0.45;
      dummy.position.set(origin[0] + x, origin[1] + y, origin[2] + z);
      dummy.rotation.set(t * 0.5 + p.phase, t * 0.7 + p.phase, Math.sin(t + p.phase) * 0.4);
      dummy.scale.set(0.08, 0.03, 0.13);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (count <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial
        color={color}
        side={THREE.DoubleSide}
        roughness={0.6}
        emissive="#FFF0CC"
        emissiveIntensity={0.22}
      />
    </instancedMesh>
  );
}

/**
 * Instanced coconut palm grove with segmented arching fronds & coconuts.
 */
export function InstancedCoconutPalms({
  positions,
}: {
  positions: Array<[number, number, number, number]>; // x, y, z, scale
}) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const frondRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const frondsPerPalm = 18; // 9 fronds x 2 arch segments each

  useEffect(() => {
    const trunks = trunkRef.current;
    const fronds = frondRef.current;
    if (!trunks || !fronds) return;

    positions.forEach(([x, y, z, s], i) => {
      const lean = ((i % 2 === 0 ? 1 : -1) * 0.09) + ((i % 3) * 0.02);
      dummy.position.set(x, y + 3.4 * s, z);
      dummy.rotation.set(lean * 0.4, i * 1.1, lean);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      const cx = x - Math.sin(lean) * 3.3 * s;
      const cy = y + 6.75 * s;
      const cz = z;

      for (let f = 0; f < 9; f++) {
        const yaw = (f / 9) * Math.PI * 2 + i * 0.6;
        const baseIdx = i * frondsPerPalm + f * 2;
        // Inner ascending rib
        dummy.position.set(
          cx + Math.cos(yaw) * 0.85 * s,
          cy + 0.15 * s,
          cz + Math.sin(yaw) * 0.85 * s
        );
        dummy.rotation.set(0, -yaw, 0.18);
        dummy.scale.set(1.7 * s, 0.06 * s, 0.55 * s);
        dummy.updateMatrix();
        fronds.setMatrixAt(baseIdx, dummy.matrix);

        // Outer drooping tip
        dummy.position.set(
          cx + Math.cos(yaw) * 2.15 * s,
          cy - 0.38 * s,
          cz + Math.sin(yaw) * 2.15 * s
        );
        dummy.rotation.set(0, -yaw, -0.58);
        dummy.scale.set(1.45 * s, 0.05 * s, 0.42 * s);
        dummy.updateMatrix();
        fronds.setMatrixAt(baseIdx + 1, dummy.matrix);
      }
    });
    trunks.instanceMatrix.needsUpdate = true;
    fronds.instanceMatrix.needsUpdate = true;
  }, [positions, dummy]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, positions.length]}>
        <cylinderGeometry args={[0.12, 0.25, 6.8, 8]} />
        <meshStandardMaterial color="#4B3426" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={frondRef}
        args={[undefined, undefined, positions.length * frondsPerPalm]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#2D4D30" roughness={0.78} />
      </instancedMesh>
    </group>
  );
}
