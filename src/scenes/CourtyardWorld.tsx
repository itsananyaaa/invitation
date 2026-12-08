"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { weddingConfig } from "@/config/wedding.config";
import { useUIStore } from "@/stores/uiStore";
import { createKasavuTexture } from "@/engine/textures";
import { BRASS_PROPS, LampFlame, ProceduralNilavilakku } from "./sharedProps";

/**
 * Chapters 5, 6, 7: Sunlit / Golden-Hour / Tinted Courtyard
 * - Ch5: Hanging brass photo frames on a lush jasmine & marigold garland
 * - Ch6: Realistic Kerala Kalyana Mandapam (stepped teak dais, kasavu silk runner,
 *        garland-wrapped fluted pillars, banana-stem & kuruthola arches, hanging toranam,
 *        nirapara with coconut blossoms, thalappoli, and central 5-wick nilavilakku)
 * - Ch7: Courtyard backdrop softly tints toward active celebration card colour
 */
export function CourtyardWorld({ visible }: { visible: boolean }) {
  const activeChapterIndex = useUIStore((s) => s.activeChapterIndex);
  const litWicks = useUIStore((s) => s.muhurthamLitWicks);
  const lightWick = useUIStore((s) => s.lightMuhurthamWick);
  const activeEventTint = useUIStore((s) => s.activeEventTint);
  const reducedMotion = useUIStore((s) => s.reducedMotion);

  const [stoneMap, woodMap] = useTexture([
    "/textures/granite_tile_02/diff.jpg",
    "/textures/dark_wood/diff.jpg",
  ]);
  const kasavuTex = useMemo(() => createKasavuTexture(), []);

  useEffect(() => {
    return () => kasavuTex.dispose();
  }, [kasavuTex]);

  const tintMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const targetColor = useMemo(() => new THREE.Color(activeEventTint), [activeEventTint]);
  const currentTint = useMemo(() => new THREE.Color("#C49A45"), []);
  const framesGroupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, dt) => {
    targetColor.set(activeEventTint);
    currentTint.lerp(targetColor, Math.min(1, dt * 4));
    if (tintMatRef.current) {
      tintMatRef.current.color.copy(currentTint);
      tintMatRef.current.opacity = activeChapterIndex === 6 ? 0.24 : 0.0;
    }

    if (framesGroupRef.current && !reducedMotion) {
      const t = clock.getElapsedTime();
      framesGroupRef.current.children.forEach((child, idx) => {
        child.rotation.z = Math.sin(t * 0.9 + idx * 1.3) * 0.035;
      });
    }
  });

  const wickState = [0, 1, 2, 3, 4].map((idx) => litWicks.includes(idx));
  const moments = weddingConfig.story;

  const mandapamPillars = useMemo<Array<[number, number]>>(
    () => [
      [-2.5, -0.35],
      [2.5, -0.35],
      [-2.5, -3.65],
      [2.5, -3.65],
    ],
    []
  );

  return (
    <group visible={visible}>
      {/* Courtyard sandstone paving */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[24, 36]} />
        <meshStandardMaterial map={stoneMap} color="#D2BA94" roughness={0.84} />
      </mesh>

      {/* Warm golden mandapam overhead illumination */}
      <pointLight position={[0, 3.1, -0.6]} color="#FFD996" intensity={6.5} distance={14} />

      {/* Soft celebration tint backdrop plane (Ch7) */}
      <mesh position={[0, 3.2, -5.5]}>
        <planeGeometry args={[24, 12]} />
        <meshBasicMaterial
          ref={tintMatRef}
          color="#C49A45"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Ch5: Hanging brass photo frames on jasmine & marigold garland */}
      <group visible={activeChapterIndex === 4}>
        <mesh position={[0, 3.25, -1.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 9.8, 8]} />
          <meshStandardMaterial color="#FFF8E9" roughness={0.6} />
        </mesh>
        {Array.from({ length: 18 }).map((_, i) => (
          <mesh
            key={i}
            position={[(i - 8.5) * 0.54, 3.25 - Math.cos(i * 0.8) * 0.04, -1.5]}
          >
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? "#E69A28" : "#FFF8E9"}
              roughness={0.6}
            />
          </mesh>
        ))}
        <group ref={framesGroupRef}>
          {moments.map((m, idx) => {
            const x = (idx - (moments.length - 1) / 2) * 2.15;
            return (
              <group key={m.id} position={[x, 2.05, -1.5]}>
                <mesh position={[0, 0.72, 0]}>
                  <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} />
                  <meshStandardMaterial {...BRASS_PROPS} />
                </mesh>
                <mesh castShadow>
                  <boxGeometry args={[1.34, 1.58, 0.08]} />
                  <meshStandardMaterial {...BRASS_PROPS} />
                </mesh>
                <mesh position={[0, 0, 0.045]}>
                  <planeGeometry args={[1.14, 1.4]} />
                  <meshStandardMaterial map={kasavuTex} roughness={0.8} />
                </mesh>
                <mesh position={[0, 0.02, 0.05]}>
                  <planeGeometry args={[0.9, 1.1]} />
                  <meshStandardMaterial color="#651C27" roughness={0.85} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* Ch6 & Ch7: Ornate Kerala Kalyana Mandapam + Muhurtham Nilavilakku */}
      <group visible={activeChapterIndex >= 5}>
        {/* Two-stepped carved rosewood mandapam dais */}
        <mesh position={[0, 0.1, -2.0]} receiveShadow>
          <boxGeometry args={[6.8, 0.2, 4.8]} />
          <meshStandardMaterial map={woodMap} color="#4A2C1C" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.25, -2.0]} receiveShadow>
          <boxGeometry args={[6.2, 0.14, 4.2]} />
          <meshStandardMaterial map={woodMap} color="#5B3824" roughness={0.64} />
        </mesh>
        {/* Crimson & Kasavu silk dais carpet */}
        <mesh position={[0, 0.33, -2.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.4, 3.3]} />
          <meshStandardMaterial color="#651C27" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.335, -0.42]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.4, 0.24]} />
          <meshStandardMaterial map={kasavuTex} roughness={0.78} />
        </mesh>

        {/* Four ornate timber pillars wrapped in helical jasmine & marigold garlands */}
        {mandapamPillars.map(([px, pz], idx) => (
          <group key={idx} position={[px, 0.32, pz]}>
            {/* Brass pedestal collar */}
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.2, 0.24, 0.24, 14]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
            {/* Fluted teak column */}
            <mesh position={[0, 1.72, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.16, 3.1, 14]} />
              <meshStandardMaterial map={woodMap} color="#493022" roughness={0.62} />
            </mesh>
            {/* Carved bracket */}
            <mesh position={[px < 0 ? 0.25 : -0.25, 3.08, 0]}>
              <boxGeometry args={[0.55, 0.22, 0.22]} />
              <meshStandardMaterial map={woodMap} color="#3A2318" roughness={0.68} />
            </mesh>
            {/* Kasavu sash */}
            <mesh position={[0, 2.35, 0]}>
              <cylinderGeometry args={[0.165, 0.165, 0.55, 14]} />
              <meshStandardMaterial map={kasavuTex} roughness={0.75} />
            </mesh>
            {/* Spiral jasmine & marigold garland wraps */}
            {Array.from({ length: 14 }).map((_, gi) => {
              const t = gi / 13;
              const ang = t * Math.PI * 4.5;
              const y = 0.45 + t * 2.55;
              return (
                <mesh
                  key={gi}
                  position={[Math.cos(ang) * 0.18, y, Math.sin(ang) * 0.18]}
                >
                  <sphereGeometry args={[0.075, 8, 8]} />
                  <meshStandardMaterial
                    color={gi % 3 === 0 ? "#E69A28" : "#FFF8E9"}
                    roughness={0.55}
                  />
                </mesh>
              );
            })}
          </group>
        ))}

        {/* Fresh green banana stems & golden Kuruthola arches flanking front pillars */}
        {[-2.92, 2.92].map((bx, i) => (
          <group key={i} position={[bx, 0.32, -0.35]}>
            <mesh position={[0, 1.1, 0]}>
              <cylinderGeometry args={[0.1, 0.13, 2.2, 10]} />
              <meshStandardMaterial color="#3B6334" roughness={0.65} />
            </mesh>
            {/* Kuruthola palm arch rib */}
            <mesh
              position={[bx < 0 ? 0.55 : -0.55, 2.45, 0.05]}
              rotation={[0, 0, bx < 0 ? -0.45 : 0.45]}
            >
              <torusGeometry args={[0.75, 0.045, 6, 16, Math.PI * 0.85]} />
              <meshStandardMaterial color="#E6C98A" roughness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Carved Timber Canopy with Kasavu & Hanging Floral Toranam */}
        <mesh position={[0, 3.65, -2.0]} castShadow>
          <boxGeometry args={[6.0, 0.24, 4.0]} />
          <meshStandardMaterial map={woodMap} color="#493022" roughness={0.68} />
        </mesh>
        <mesh position={[0, 3.5, -2.0]}>
          <boxGeometry args={[5.7, 0.1, 3.7]} />
          <meshStandardMaterial map={kasavuTex} roughness={0.78} />
        </mesh>
        {/* Front hanging jasmine & marigold toranam strands */}
        {Array.from({ length: 13 }).map((_, idx) => {
          const x = -2.2 + idx * 0.365;
          const drop = 0.25 + (idx % 2) * 0.18;
          return (
            <group key={idx} position={[x, 3.45 - drop / 2, -0.1]}>
              <mesh>
                <cylinderGeometry args={[0.025, 0.025, drop, 6]} />
                <meshStandardMaterial color="#FFF8E9" roughness={0.5} />
              </mesh>
              <mesh position={[0, -drop / 2, 0]}>
                <sphereGeometry args={[0.065, 8, 8]} />
                <meshStandardMaterial color="#E69A28" roughness={0.55} />
              </mesh>
            </group>
          );
        })}

        {/* Hero 5-wick Muhurtham Nilavilakku on raised brass plate */}
        <ProceduralNilavilakku
          position={[0, 0.34, 0.22]}
          scale={1.2}
          litWicks={wickState}
          onWickClick={(idx) => lightWick(idx)}
        />

        {/* Pair of Nirapara paddy measures with golden Pookkula coconut blossoms */}
        {[-1.32, 1.32].map((nx, i) => (
          <group key={i} position={[nx, 0.34, 0.15]}>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.2, 0.17, 0.44, 14]} />
              <meshStandardMaterial map={woodMap} color="#5B3A24" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <torusGeometry args={[0.205, 0.016, 8, 18]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
            <mesh position={[0, 0.44, 0]}>
              <sphereGeometry args={[0.18, 12, 10]} />
              <meshStandardMaterial color="#D9B768" roughness={0.88} />
            </mesh>
            {[-0.18, 0, 0.18].map((tilt, fi) => (
              <mesh key={fi} position={[tilt * 0.35, 0.65, 0]} rotation={[0.1, 0, tilt]}>
                <coneGeometry args={[0.045, 0.42, 6]} />
                <meshStandardMaterial color="#F2D999" roughness={0.65} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Thalappoli brass plates */}
        {[-0.85, 0.85].map((dx, i) => (
          <group key={i} position={[dx, 0.36, 0.52]}>
            <mesh>
              <cylinderGeometry args={[0.22, 0.18, 0.04, 16]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
            <LampFlame position={[0, 0.08, 0]} scale={0.55} lit={litWicks.length > 0} />
          </group>
        ))}

        {/* Symbolic garland arcs & thali halo when all 5 wicks are lit */}
        {litWicks.length >= 5 && (
          <group position={[0, 2.35, -1.2]}>
            <mesh rotation={[0, 0, Math.PI * 0.12]}>
              <torusGeometry args={[0.58, 0.032, 8, 28, Math.PI]} />
              <meshStandardMaterial color="#FFF8E9" emissive="#E6C98A" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <torusGeometry args={[0.15, 0.026, 10, 24]} />
              <meshStandardMaterial {...BRASS_PROPS} emissive="#E6C98A" emissiveIntensity={0.45} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
