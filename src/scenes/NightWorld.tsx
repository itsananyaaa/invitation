"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { QUALITY_PRESETS } from "@/config/quality";
import { weddingConfig } from "@/config/wedding.config";
import { useUIStore } from "@/stores/uiStore";
import {
  BELL_METAL_PROPS,
  BRASS_PROPS,
  InstancedJasminePetals,
  LampFlame,
} from "./sharedProps";

/**
 * Chapters 10, 11, 12: Night World
 * - Ch10: Lamp-lit alcove with brass wax seal + guest-count lamps
 * - Ch11: Generic Kerala Kulam (temple pond) with stone steps + floating blessing lamps
 * - Ch12: Night courtyard with Vilakkumadam lamp wall, lit Deepastambham silhouette,
 *         and 120-600 instanced floor lamps lit by distance wave
 */
export function NightWorld({ visible }: { visible: boolean }) {
  const activeChapterIndex = useUIStore((s) => s.activeChapterIndex);
  const qualityTier = useUIStore((s) => s.qualityTier);
  const preset = QUALITY_PRESETS[qualityTier];
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const rail = useUIStore((s) => s.railProgress);

  const finaleWaveStarted = useUIStore((s) => s.finaleWaveStarted);
  const finaleAllLit = useUIStore((s) => s.finaleAllLit);
  const triggerFinaleWave = useUIStore((s) => s.triggerFinaleWave);
  const setFinaleAllLit = useUIStore((s) => s.setFinaleAllLit);

  const stoneMap = useTexture("/textures/granite_tile_02/diff.jpg");

  // Instanced floor lamps for Ch12
  const lampCount = preset.finaleLamps;
  const lampBaseRef = useRef<THREE.InstancedMesh>(null);
  const lampFlameRef = useRef<THREE.InstancedMesh>(null);
  const waveStartRef = useRef<number | null>(null);
  const chapterEntryRef = useRef<number | null>(null);

  const lampPositions = useMemo(() => {
    const arr: Array<{ x: number; z: number; dist: number }> = [];
    for (let i = 0; i < lampCount; i++) {
      // Spiral/grid distribution starting near camera [0, 0, 3.8]
      const ring = Math.floor(i / 18);
      const angle = (i % 18) * ((Math.PI * 2) / 18) + ring * 0.27;
      const radius = 0.8 + ring * 0.65;
      const x = Math.cos(angle) * radius * 1.15;
      const z = -1.5 + Math.sin(angle) * radius * 0.9;
      const dist = Math.hypot(x - 0, z - 3.6);
      arr.push({ x, z, dist });
    }
    return arr;
  }, [lampCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const litColor = useMemo(() => new THREE.Color("#FFE08A"), []);
  const unlitColor = useMemo(() => new THREE.Color("#3A2419"), []);

  useEffect(() => {
    const base = lampBaseRef.current;
    const flame = lampFlameRef.current;
    if (!base || !flame) return;
    lampPositions.forEach((p, i) => {
      dummy.position.set(p.x, 0.04, p.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      base.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, 0.11, p.z);
      dummy.scale.set(0.01, 0.01, 0.01);
      dummy.updateMatrix();
      flame.setMatrixAt(i, dummy.matrix);
      flame.setColorAt(i, unlitColor);
    });
    base.instanceMatrix.needsUpdate = true;
    flame.instanceMatrix.needsUpdate = true;
    if (flame.instanceColor) flame.instanceColor.needsUpdate = true;
  }, [lampPositions, dummy, unlitColor]);

  // Reset local refs when finaleWaveStarted resets to false (Return to beginning)
  useEffect(() => {
    if (!finaleWaveStarted) {
      waveStartRef.current = null;
      chapterEntryRef.current = null;
    }
  }, [finaleWaveStarted]);

  useFrame(({ clock }) => {
    if (activeChapterIndex !== 11) return;
    const now = clock.getElapsedTime();
    if (chapterEntryRef.current === null) {
      chapterEntryRef.current = now;
    }
    const localProgress = Math.max(0, Math.min(1, rail - 11));

    // Scroll or short-time fallback guarantees wave starts even without pointer tap
    if (
      waveStartRef.current === null &&
      (finaleWaveStarted || now - chapterEntryRef.current > 2.2 || localProgress > 0.35)
    ) {
      waveStartRef.current = now;
      if (!finaleWaveStarted) triggerFinaleWave();
    }

    if (waveStartRef.current === null || !lampFlameRef.current) return;

    const waveTime = Math.max(now - waveStartRef.current, localProgress * 7.5);
    const waveSpeed = 2.6;
    let allLit = true;

    for (let i = 0; i < lampPositions.length; i++) {
      const p = lampPositions[i]!;
      const ignitionAt = p.dist / waveSpeed;
      const isLit = reducedMotion ? true : waveTime >= ignitionAt;
      if (!isLit) allLit = false;

      dummy.position.set(p.x, 0.11, p.z);
      const pulse = isLit && !reducedMotion ? 1 + Math.sin(now * 6 + i) * 0.12 : 1;
      dummy.scale.setScalar(isLit ? pulse : 0.001);
      dummy.updateMatrix();
      lampFlameRef.current.setMatrixAt(i, dummy.matrix);
      lampFlameRef.current.setColorAt(i, isLit ? litColor : unlitColor);
    }

    lampFlameRef.current.instanceMatrix.needsUpdate = true;
    if (lampFlameRef.current.instanceColor) {
      lampFlameRef.current.instanceColor.needsUpdate = true;
    }

    if (allLit && !finaleAllLit) {
      setFinaleAllLit(true);
    }
  });

  return (
    <group visible={visible}>
      {/* Night granite courtyard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[32, 48]} />
        <meshStandardMaterial map={stoneMap} color="#3B2E28" roughness={0.88} />
      </mesh>

      {/* Ch10: RSVP Shrine Alcove + Brass Wax Seal */}
      <group visible={activeChapterIndex === 9} position={[1.4, 0, 0]}>
        <mesh position={[0, 1.35, -1.2]}>
          <boxGeometry args={[2.6, 2.7, 0.5]} />
          <meshStandardMaterial color="#493022" roughness={0.75} />
        </mesh>
        {/* Brass Seal centerpiece */}
        <mesh position={[0, 1.25, -0.75]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.12, 24]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
        <LampFlame position={[0, 1.45, -0.7]} scale={0.9} />
      </group>

      {/* Ch11: Generic Kerala Kulam (temple pond with stone steps & floating lamps) */}
      <group visible={activeChapterIndex === 10}>
        <mesh position={[0, 0.03, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 8]} />
          <meshStandardMaterial color="#182D32" roughness={0.12} metalness={0.55} />
        </mesh>
        {/* Stepped granite ghat edges */}
        {[0, 1, 2].map((step) => (
          <mesh key={step} position={[0, step * 0.16 + 0.08, 1.8 + step * 0.45]}>
            <boxGeometry args={[13, 0.16, 0.5]} />
            <meshStandardMaterial map={stoneMap} color="#6E6054" roughness={0.88} />
          </mesh>
        ))}
        {/* Floating brass lamps on water */}
        {[-2.4, -1.1, 0.3, 1.7, 2.9, -0.5, 1.0].map((lx, idx) => (
          <group key={idx} position={[lx, 0.06, -1.5 - (idx % 3) * 1.1]}>
            <mesh>
              <cylinderGeometry args={[0.12, 0.08, 0.05, 12]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
            <LampFlame position={[0, 0.07, 0]} scale={0.55} />
          </group>
        ))}
      </group>

      {/* Ch12: Finale Courtyard — Vilakkumadam Lamp Wall + Lit Deepastambham + Instanced Lamp Wave */}
      <group visible={activeChapterIndex === 11}>
        {/* Vilakkumadam brass-timber lamp wall grid behind courtyard */}
        <group position={[0, 0, -6.5]}>
          <mesh position={[0, 1.8, 0]}>
            <boxGeometry args={[16, 3.6, 0.45]} />
            <meshStandardMaterial color="#3B2318" roughness={0.78} />
          </mesh>
          {Array.from({ length: 48 }).map((_, idx) => {
            const col = idx % 12;
            const row = Math.floor(idx / 12);
            const x = (col - 5.5) * 1.25;
            const y = 0.65 + row * 0.72;
            return (
              <group key={idx} position={[x, y, 0.28]}>
                <mesh>
                  <boxGeometry args={[0.14, 0.06, 0.14]} />
                  <meshStandardMaterial {...BRASS_PROPS} />
                </mesh>
                <LampFlame position={[0, 0.07, 0]} scale={0.42} />
              </group>
            );
          })}
        </group>

        {/* Lit Deepastambham & Flagstaff silhouette */}
        <group position={[0, 0, -4.4]}>
          <mesh position={[0, 2.8, 0]}>
            <cylinderGeometry args={[0.08, 0.18, 5.6, 12]} />
            <meshStandardMaterial {...BELL_METAL_PROPS} />
          </mesh>
          {Array.from({ length: weddingConfig.templeVisualConfig.deepastambhamTiers }).map(
            (_, idx) => (
              <mesh key={idx} position={[0, 0.8 + idx * 0.4, 0]}>
                <cylinderGeometry args={[0.42 - idx * 0.02, 0.36 - idx * 0.02, 0.06, 12]} />
                <meshStandardMaterial
                  {...BRASS_PROPS}
                  emissive="#FFB84D"
                  emissiveIntensity={0.45}
                />
              </mesh>
            )
          )}
        </group>

        {/* Trigger lamp near foreground */}
        <group
          position={[0, 0, 3.6]}
          onClick={(e) => {
            e.stopPropagation();
            triggerFinaleWave();
          }}
        >
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.24, 0.18, 0.12, 16]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
          <LampFlame position={[0, 0.22, 0]} scale={0.95} lit={finaleWaveStarted} />
        </group>

        {/* Instanced Floor Lamps (120-600) */}
        <instancedMesh
          ref={lampBaseRef}
          args={[undefined, undefined, lampCount]}
          frustumCulled={false}
        >
          <cylinderGeometry args={[0.09, 0.06, 0.05, 8]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </instancedMesh>
        <instancedMesh
          ref={lampFlameRef}
          args={[undefined, undefined, lampCount]}
          frustumCulled={false}
        >
          <coneGeometry args={[0.032, 0.1, 6]} />
          <meshBasicMaterial color="#FFE89C" />
        </instancedMesh>
      </group>

      <InstancedJasminePetals
        count={Math.min(120, preset.particles)}
        area={[16, 8, 16]}
        origin={[0, 3.5, -1]}
        color="#FFF3D6"
      />
    </group>
  );
}
