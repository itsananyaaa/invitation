"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { QUALITY_PRESETS } from "@/config/quality";
import { weddingConfig } from "@/config/wedding.config";
import { useUIStore } from "@/stores/uiStore";
import {
  BRASS_PROPS,
  BELL_METAL_PROPS,
  InstancedCoconutPalms,
  InstancedJasminePetals,
  LampFlame,
  ProceduralNilavilakku,
} from "./sharedProps";

/**
 * Chapters 1 & 2: Golden Dawn Sky + Guruvayur-inspired Exterior Kerala Gateway.
 * Strictly exterior-inspired: gabled timber-and-tile Kizhakkenada, bell-metal deepastambham,
 * tall gold-sheathed dwajasthambham, balikkal plinth, and nalambalam roof ring behind.
 * Zero deity imagery, zero sanctum interior, zero Dravidian stepped gopuram.
 */
export function DawnWorld({
  visible,
  onReady,
}: {
  visible: boolean;
  onReady?: () => void;
}) {
  const qualityTier = useUIStore((s) => s.qualityTier);
  const preset = QUALITY_PRESETS[qualityTier];
  const tiersCount = weddingConfig.templeVisualConfig.deepastambhamTiers;

  const [roofMap, plasterMap, stoneMap] = useTexture([
    "/textures/clay_roof_tiles/diff.jpg",
    "/textures/clay_plaster/diff.jpg",
    "/textures/granite_tile_02/diff.jpg",
  ]);

  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useMemo(() => {
    [roofMap, plasterMap, stoneMap].forEach((tex) => {
      if (!tex) return;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      tex.needsUpdate = true;
    });
  }, [roofMap, plasterMap, stoneMap]);

  React.useEffect(() => {
    onReadyRef.current?.();
  }, []);

  const mistRef = useRef<THREE.Group>(null);
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const [pillarHighlighted, setPillarHighlighted] = React.useState(false);

  useFrame(({ clock }) => {
    if (!mistRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    mistRef.current.children.forEach((plane, idx) => {
      plane.position.x = Math.sin(t * 0.12 + idx * 1.4) * 1.8;
    });
  });

  const palmPositions = useMemo<Array<[number, number, number, number]>>(
    () => [
      [-14, 0, -6, 1.1],
      [-11, 0, -10, 1.25],
      [-8.5, 0, -3, 0.95],
      [9.5, 0, -4, 1.05],
      [12.5, 0, -9, 1.2],
      [15, 0, -5, 1.0],
      [-17, 0, 2, 1.15],
      [17, 0, 3, 1.1],
    ],
    []
  );

  return (
    <group visible={visible}>
      {/* Granite temple plaza ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[38, 48]} />
        <meshStandardMaterial map={stoneMap} color="#C9B390" roughness={0.86} />
      </mesh>

      {/* Low horizontal Kerala East Nada Gateway (Kizhakkenada) */}
      <group position={[0, 0, -4.5]}>
        {/* Lower whitewashed base wall with dark timber band */}
        <mesh position={[-3.9, 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 2.8, 2.6]} />
          <meshStandardMaterial map={plasterMap} color="#F7EFE0" roughness={0.88} />
        </mesh>
        <mesh position={[3.9, 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 2.8, 2.6]} />
          <meshStandardMaterial map={plasterMap} color="#F7EFE0" roughness={0.88} />
        </mesh>
        {/* Dark timber band & carved lintel spanning entrance */}
        <mesh position={[0, 2.55, 0]} castShadow>
          <boxGeometry args={[12.8, 0.55, 2.8]} />
          <meshStandardMaterial color="#493022" roughness={0.72} />
        </mesh>

        {/* Lower sloping Kerala tiled roof (wide horizontal sweep) */}
        <mesh position={[0, 3.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[9.8, 2.0, 4]} />
          <meshStandardMaterial map={roofMap} color="#9C5633" roughness={0.7} />
        </mesh>

        {/* Upper timber lattice band (azhi) */}
        <mesh position={[0, 4.75, 0]} castShadow>
          <boxGeometry args={[8.4, 1.15, 2.1]} />
          <meshStandardMaterial color="#3A2419" roughness={0.78} />
        </mesh>

        {/* Upper gabled Kerala roof with patinated copper/terracotta tone */}
        <mesh position={[0, 6.05, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[7.2, 2.1, 4]} />
          <meshStandardMaterial map={roofMap} color="#AE6A3B" roughness={0.55} metalness={0.18} />
        </mesh>

        {/* Central front Mukhappu gable (upright triangular Kerala pediment) */}
        <mesh position={[0, 4.25, 2.65]} rotation={[-Math.PI / 2, 0, Math.PI]} castShadow>
          <coneGeometry args={[1.6, 1.3, 3]} />
          <meshStandardMaterial color="#C49A45" metalness={0.75} roughness={0.38} />
        </mesh>

        {/* Gold Thazhikakudam roof finials */}
        {[-2.1, 0, 2.1].map((fx, i) => (
          <mesh key={i} position={[fx, 7.25, 0]}>
            <cylinderGeometry args={[0.04, 0.14, 0.65, 12]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
        ))}

        {/* Flanking side wings */}
        {[-8.2, 8.2].map((wx, i) => (
          <group key={i} position={[wx, 0, 0.8]}>
            <mesh position={[0, 1.3, 0]}>
              <boxGeometry args={[3.8, 2.6, 2.4]} />
              <meshStandardMaterial map={plasterMap} color="#F3E9D4" roughness={0.88} />
            </mesh>
            <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[3.5, 1.6, 4]} />
              <meshStandardMaterial map={roofMap} color="#8E4E2E" roughness={0.74} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Outer Nalambalam roof ring silhouette behind gateway */}
      <group position={[0, 0, -14]}>
        <mesh position={[0, 1.8, 0]}>
          <boxGeometry args={[28, 3.6, 1.2]} />
          <meshStandardMaterial color="#EADBC2" roughness={0.9} />
        </mesh>
        <mesh position={[0, 4.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.8, 1.8, 29, 3]} />
          <meshStandardMaterial color="#87482A" roughness={0.72} />
        </mesh>
      </group>

      {/* Tall Gold-Sheathed Dwajasthambham (Flagstaff — vertical hero) */}
      <group position={[2.2, 0, -1.6]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.7, 0.7, 16]} />
          <meshStandardMaterial color="#8C7B68" roughness={0.85} />
        </mesh>
        <mesh position={[0, 5.2, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.19, 9.6, 16]} />
          <meshStandardMaterial {...BRASS_PROPS} metalness={0.95} roughness={0.28} />
        </mesh>
        {/* Top hoop finial */}
        <mesh position={[0, 10.15, 0]}>
          <torusGeometry args={[0.26, 0.04, 10, 20]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
      </group>

      {/* Balikkal exterior stone plinth */}
      <mesh position={[-2.1, 0.38, -1.4]} castShadow>
        <cylinderGeometry args={[0.38, 0.52, 0.76, 8]} />
        <meshStandardMaterial map={stoneMap} color="#9E8F7B" roughness={0.9} />
      </mesh>

      {/* Stylised Bell-Metal Deepastambham (tier count driven by config, never stated in copy) */}
      <group
        position={[0, 0, 0.2]}
        onPointerOver={() => setPillarHighlighted(true)}
        onPointerOut={() => setPillarHighlighted(false)}
        onClick={() => setPillarHighlighted((v) => !v)}
      >
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.58, 0.75, 0.6, 16]} />
          <meshStandardMaterial color="#7C6D5E" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.2, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.2, 5.4, 16]} />
          <meshStandardMaterial {...BELL_METAL_PROPS} />
        </mesh>
        {Array.from({ length: tiersCount }).map((_, idx) => {
          const y = 1.05 + idx * 0.42;
          const radius = 0.54 - idx * 0.028;
          return (
            <group key={idx} position={[0, y, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[radius, radius * 0.86, 0.07, 16]} />
                <meshStandardMaterial
                  {...BRASS_PROPS}
                  emissive={pillarHighlighted ? "#E6A83A" : "#3A2208"}
                  emissiveIntensity={pillarHighlighted ? 0.55 : 0.08}
                />
              </mesh>
              {idx % 2 === 0 && (
                <LampFlame
                  position={[radius * 0.85, 0.08, 0]}
                  scale={0.45}
                  lit={true}
                  intensity={pillarHighlighted ? 1.2 : 0.7}
                />
              )}
            </group>
          );
        })}
      </group>

      {/* Pair of hanging dawn brass lamps framing Ch1 */}
      <ProceduralNilavilakku position={[-3.4, 5.8, 13.5]} scale={0.65} />
      <ProceduralNilavilakku position={[3.4, 5.8, 13.5]} scale={0.65} />

      {/* Ground mist alpha planes */}
      <group ref={mistRef} position={[0, 1.4, 6]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, i * 0.45, -i * 2.8]} rotation={[-Math.PI / 2.2, 0, 0]}>
            <planeGeometry args={[28, 14]} />
            <meshBasicMaterial
              color="#FFF0CC"
              transparent
              opacity={0.14 - i * 0.02}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      <InstancedCoconutPalms positions={palmPositions} />
      <InstancedJasminePetals count={preset.particles} area={[24, 12, 24]} origin={[0, 6, 6]} />
    </group>
  );
}
