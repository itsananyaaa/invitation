"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { weddingConfig } from "@/config/wedding.config";
import { useUIStore } from "@/stores/uiStore";
import { createKasavuTexture } from "@/engine/textures";
import { BRASS_PROPS, LampFlame, ProceduralNilavilakku } from "./sharedProps";

/**
 * Chapters 5, 6, 7: Sunlit / Golden-Hour / Tinted Courtyard
 * - Ch5: Hanging brass photo frames on a jasmine garland
 * - Ch6: Grand tiered Nilavilakku before an illustrative Kerala wedding mandapam (no faces, no temple interior)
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

  React.useEffect(() => {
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

  return (
    <group visible={visible}>
      {/* Courtyard sandstone paving */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[22, 36]} />
        <meshStandardMaterial map={stoneMap} color="#D2BA94" roughness={0.85} />
      </mesh>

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

      {/* Ch5: Hanging brass photo frames on jasmine garland */}
      <group visible={activeChapterIndex === 4}>
        {/* Garland cord */}
        <mesh position={[0, 3.2, -1.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 9.5, 8]} />
          <meshStandardMaterial color="#FFF8E9" roughness={0.6} />
        </mesh>
        <group ref={framesGroupRef}>
          {moments.map((m, idx) => {
            const x = (idx - (moments.length - 1) / 2) * 2.1;
            return (
              <group key={m.id} position={[x, 2.05, -1.5]}>
                {/* Brass suspension wire */}
                <mesh position={[0, 0.72, 0]}>
                  <cylinderGeometry args={[0.01, 0.01, 0.9, 6]} />
                  <meshStandardMaterial {...BRASS_PROPS} />
                </mesh>
                {/* Brass frame */}
                <mesh castShadow>
                  <boxGeometry args={[1.3, 1.55, 0.08]} />
                  <meshStandardMaterial {...BRASS_PROPS} />
                </mesh>
                {/* Kasavu inner mat */}
                <mesh position={[0, 0, 0.045]}>
                  <planeGeometry args={[1.12, 1.38]} />
                  <meshStandardMaterial map={kasavuTex} roughness={0.8} />
                </mesh>
                {/* Inner placeholder architectural silhouette */}
                <mesh position={[0, 0.02, 0.05]}>
                  <planeGeometry args={[0.88, 1.08]} />
                  <meshStandardMaterial color="#D9C5A0" roughness={0.85} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* Ch6 & Ch7: Generic celebratory Kerala wedding mandapam + Muhurtham Nilavilakku */}
      <group visible={activeChapterIndex >= 5}>
        {/* Mandapam raised platform */}
        <mesh position={[0, 0.15, -2.2]} receiveShadow>
          <boxGeometry args={[6.4, 0.3, 4.4]} />
          <meshStandardMaterial map={woodMap} color="#5B3A26" roughness={0.72} />
        </mesh>

        {/* Four timber pillars with banana-stem & kasavu drapes */}
        {([
          [-2.6, -0.4],
          [2.6, -0.4],
          [-2.6, -3.8],
          [2.6, -3.8],
        ] as Array<[number, number]>).map(([px, pz], idx) => (
          <group key={idx} position={[px, 0.3, pz]}>
            <mesh position={[0, 1.6, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.15, 3.2, 12]} />
              <meshStandardMaterial color="#344B35" roughness={0.72} />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.65, 12]} />
              <meshStandardMaterial map={kasavuTex} roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Mandapam canopy */}
        <mesh position={[0, 3.55, -2.1]}>
          <boxGeometry args={[6.2, 0.2, 4.2]} />
          <meshStandardMaterial map={kasavuTex} roughness={0.8} />
        </mesh>

        {/* Hero 5-wick Muhurtham Nilavilakku */}
        <ProceduralNilavilakku
          position={[0, 0.3, 0.25]}
          scale={1.18}
          litWicks={wickState}
          onWickClick={(idx) => lightWick(idx)}
        />

        {/* Symbolic garland arcs & thali halo when all 5 wicks are lit */}
        {litWicks.length >= 5 && (
          <group position={[0, 2.25, -1.2]}>
            <mesh rotation={[0, 0, Math.PI * 0.12]}>
              <torusGeometry args={[0.55, 0.03, 8, 28, Math.PI]} />
              <meshStandardMaterial color="#FFF8E9" emissive="#E6C98A" emissiveIntensity={0.3} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <torusGeometry args={[0.14, 0.025, 10, 24]} />
              <meshStandardMaterial {...BRASS_PROPS} emissive="#E6C98A" emissiveIntensity={0.4} />
            </mesh>
          </group>
        )}

        {/* Flanking decorative brass plates */}
        {[-1.2, 1.2].map((dx, i) => (
          <group key={i} position={[dx, 0.34, 0.4]}>
            <mesh>
              <cylinderGeometry args={[0.25, 0.2, 0.05, 16]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
            <LampFlame position={[0, 0.08, 0]} scale={0.5} lit={litWicks.length > 0} />
          </group>
        ))}
      </group>
    </group>
  );
}
