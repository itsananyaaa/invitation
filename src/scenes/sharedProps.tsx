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
  color: "#C49A45",
  metalness: 0.9,
  roughness: 0.38,
} as const;

export const BELL_METAL_PROPS = {
  color: "#8E6F32",
  metalness: 0.86,
  roughness: 0.44,
} as const;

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
          opacity={Math.min(1, 0.72 * intensity)}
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
        <latheGeometry args={[pts, 24]} />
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
            <LampFlame lit={isLit} scale={0.75} />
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
        emissiveIntensity={0.18}
      />
    </instancedMesh>
  );
}

/**
 * Instanced coconut palm grove silhouettes framing Kerala temple scenes
 * (multi-frond radial fan per crown for authentic tropical silhouette).
 */
export function InstancedCoconutPalms({
  positions,
}: {
  positions: Array<[number, number, number, number]>; // x, y, z, scale
}) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const frondRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const frondsPerPalm = 7;

  useEffect(() => {
    const trunks = trunkRef.current;
    const fronds = frondRef.current;
    if (!trunks || !fronds) return;

    positions.forEach(([x, y, z, s], i) => {
      const lean = ((i % 2 === 0 ? 1 : -1) * 0.08) + ((i % 3) * 0.02);
      dummy.position.set(x, y + 3.2 * s, z);
      dummy.rotation.set(lean * 0.5, i * 1.1, lean);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      const cx = x - Math.sin(lean) * 3.1 * s;
      const cy = y + 6.35 * s;
      const cz = z;

      for (let f = 0; f < frondsPerPalm; f++) {
        const yaw = (f / frondsPerPalm) * Math.PI * 2 + i * 0.5;
        const droop = 0.42 + (f % 2) * 0.18;
        dummy.position.set(
          cx + Math.cos(yaw) * 1.05 * s,
          cy - Math.sin(droop) * 0.35 * s,
          cz + Math.sin(yaw) * 1.05 * s
        );
        dummy.rotation.set(0, -yaw, -droop);
        dummy.scale.set(2.3 * s, 0.08 * s, 0.55 * s);
        dummy.updateMatrix();
        fronds.setMatrixAt(i * frondsPerPalm + f, dummy.matrix);
      }
    });
    trunks.instanceMatrix.needsUpdate = true;
    fronds.instanceMatrix.needsUpdate = true;
  }, [positions, dummy]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, positions.length]}>
        <cylinderGeometry args={[0.13, 0.24, 6.4, 7]} />
        <meshStandardMaterial color="#493022" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={frondRef}
        args={[undefined, undefined, positions.length * frondsPerPalm]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#344B35" roughness={0.82} />
      </instancedMesh>
    </group>
  );
}
