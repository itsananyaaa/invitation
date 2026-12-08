"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { QUALITY_PRESETS } from "@/config/quality";
import { useUIStore } from "@/stores/uiStore";
import { BRASS_PROPS, InstancedJasminePetals, LampFlame } from "./sharedProps";

/**
 * Chapter 4: The Kerala Heritage Hall (Nalukettu-inspired timber hall)
 * Features red-oxide floor, tapered timber pillars on stone bases, carved rafters,
 * open nadumuttam courtyard with sunlight shaft & dust motes, and hanging brass uruli.
 */
export function HeritageHallWorld({ visible }: { visible: boolean }) {
  const qualityTier = useUIStore((s) => s.qualityTier);
  const preset = QUALITY_PRESETS[qualityTier];
  const reducedMotion = useUIStore((s) => s.reducedMotion);

  const [woodMap, roofMap] = useTexture([
    "/textures/dark_wood/diff.jpg",
    "/textures/clay_roof_tiles/diff.jpg",
  ]);

  const pointerLightRef = useRef<THREE.PointLight>(null);

  useFrame(({ pointer }) => {
    if (!pointerLightRef.current || reducedMotion) return;
    pointerLightRef.current.position.x = pointer.x * 3.5;
    pointerLightRef.current.position.y = 2.2 + pointer.y * 0.8;
  });

  const pillarCoords = useMemo<Array<[number, number]>>(
    () => [
      [-3.4, 2.5],
      [3.4, 2.5],
      [-3.4, -1.5],
      [3.4, -1.5],
      [-3.4, -5.5],
      [3.4, -5.5],
    ],
    []
  );

  return (
    <group visible={visible}>
      {/* Grazing warm pointer light for timber carvings */}
      <pointLight
        ref={pointerLightRef}
        position={[0, 2.2, 2.5]}
        color="#FFCA7A"
        intensity={4.5}
        distance={9}
      />

      {/* Polished Kerala red-oxide courtyard floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 22]} />
        <meshStandardMaterial color="#6A2322" roughness={0.28} metalness={0.08} />
      </mesh>

      {/* Sunken Nadumuttam central courtyard basin */}
      <mesh position={[0, 0.02, -5.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 4.2]} />
        <meshStandardMaterial color="#BFA782" roughness={0.85} />
      </mesh>

      {/* Nadumuttam skylight shaft */}
      <mesh position={[0, 3.8, -5.2]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[1.6, 2.6, 7.8, 16, 1, true]} />
        <meshBasicMaterial
          color="#FFEAC2"
          transparent
          opacity={0.13}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Tapered timber pillars on granite bases */}
      {pillarCoords.map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.56, 0.44, 0.56]} />
            <meshStandardMaterial color="#8E8070" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.95, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.23, 3.1, 12]} />
            <meshStandardMaterial map={woodMap} color="#493022" roughness={0.62} />
          </mesh>
          {/* Carved timber bracket */}
          <mesh position={[px < 0 ? 0.24 : -0.24, 3.25, 0]}>
            <boxGeometry args={[0.62, 0.28, 0.24]} />
            <meshStandardMaterial map={woodMap} color="#3A2318" roughness={0.68} />
          </mesh>
          {/* Wall lamp on pillar */}
          <group position={[px < 0 ? 0.28 : -0.28, 2.0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.07, 0.04, 0.08, 10]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
            <LampFlame position={[0, 0.07, 0]} scale={0.55} />
          </group>
        </group>
      ))}

      {/* Sloping timber & terracotta roof overhangs flanking the hall */}
      {[-5.2, 5.2].map((rx, idx) => (
        <mesh
          key={idx}
          position={[rx, 3.85, -1.5]}
          rotation={[0, 0, rx < 0 ? -0.42 : 0.42]}
        >
          <boxGeometry args={[4.4, 0.18, 13.5]} />
          <meshStandardMaterial map={roofMap} color="#7D3E25" roughness={0.78} />
        </mesh>
      ))}

      {/* Brass uruli in the nadumuttam with floating flowers */}
      <group position={[0, 0.18, -5.2]}>
        <mesh>
          <cylinderGeometry args={[0.72, 0.48, 0.34, 24]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.62, 24]} />
          <meshStandardMaterial color="#38544A" roughness={0.15} metalness={0.3} />
        </mesh>
      </group>

      {/* Dust motes in the courtyard light beam */}
      <InstancedJasminePetals
        count={Math.min(80, preset.particles)}
        area={[4.5, 5.5, 4.5]}
        origin={[0, 2.8, -5.2]}
        color="#FFEAB8"
      />
    </group>
  );
}
