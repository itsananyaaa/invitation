"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { QUALITY_PRESETS } from "@/config/quality";
import { weddingConfig } from "@/config/wedding.config";
import { createFlameGlowTexture } from "@/engine/textures";
import { useUIStore } from "@/stores/uiStore";
import {
  BRASS_PROPS,
  BELL_METAL_PROPS,
  InstancedCoconutPalms,
  InstancedJasminePetals,
  LampFlame,
  ProceduralNilavilakku,
  buildKeralaHippedRoofGeometry,
} from "./sharedProps";

/**
 * Chapters 1 & 2: Golden Kerala Dawn + Authentic Guruvayur East Nada (Kizhakkenada) Exterior.
 * Modeled after documented Guruvayur East Nada proportions:
 * - Granite courtyard pathway lined with flowering tropical shrubs & coconut palms
 * - Chuttambalam / Vilakkumadam perimeter wall with Kerala mural frieze + brass lamp grid
 * - Two-tiered rectangular hipped copper-terracotta Kerala gateway with twin front mukhappu gables
 *   and 3 gold thazhikakudam ridge finials
 * - 11-tier bell-metal Deepastambham + tall gold-sheathed Dwajasthambham + Balikkal plinth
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
  const reducedMotion = useUIStore((s) => s.reducedMotion);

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
      tex.repeat.set(4, 4);
      tex.needsUpdate = true;
    });
  }, [roofMap, plasterMap, stoneMap]);

  useEffect(() => {
    onReadyRef.current?.();
  }, []);

  // Rectangular hipped Kerala roof geometries
  const lowerRoofGeo = useMemo(() => buildKeralaHippedRoofGeometry(13.8, 5.2, 8.8, 1.85), []);
  const upperRoofGeo = useMemo(() => buildKeralaHippedRoofGeometry(10.6, 3.8, 6.8, 1.75), []);
  const wingRoofGeo = useMemo(() => buildKeralaHippedRoofGeometry(7.2, 3.4, 4.6, 1.35), []);
  const softCloudTex = useMemo(() => createFlameGlowTexture(), []);

  useEffect(() => {
    return () => {
      lowerRoofGeo.dispose();
      upperRoofGeo.dispose();
      wingRoofGeo.dispose();
      softCloudTex.dispose();
    };
  }, [lowerRoofGeo, upperRoofGeo, wingRoofGeo, softCloudTex]);

  const cloudsRef = useRef<THREE.Group>(null);
  const [pillarHighlighted, setPillarHighlighted] = useState(false);

  useFrame(({ clock }) => {
    if (!cloudsRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    cloudsRef.current.children.forEach((c, idx) => {
      c.position.x = ((idx - 2) * 9) + Math.sin(t * 0.08 + idx) * 2.0;
    });
  });

  const palmPositions = useMemo<Array<[number, number, number, number]>>(
    () => [
      [-14.5, 0, -4, 1.15],
      [-11.8, 0, -9.5, 1.25],
      [-9.2, 0, 2.5, 0.98],
      [-15.5, 0, 6.5, 1.08],
      [9.5, 0, 2.5, 1.0],
      [12.2, 0, -9.0, 1.22],
      [14.8, 0, -3.5, 1.12],
      [15.8, 0, 6.8, 1.05],
    ],
    []
  );

  return (
    <group visible={visible}>
      {/* Granite courtyard floor & central stone approach walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[48, 48]} />
        <meshStandardMaterial map={stoneMap} color="#B89F7D" roughness={0.84} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 7.5]} receiveShadow>
        <planeGeometry args={[5.2, 18]} />
        <meshStandardMaterial map={stoneMap} color="#D8C3A0" roughness={0.76} />
      </mesh>

      {/* ==================== GURUVAYUR EAST NADA (KIZHAKKENADA) ==================== */}
      <group position={[0, 0, -4.8]}>
        {/* Stepped Granite Entrance Porch Base */}
        <mesh position={[0, 0.14, 1.2]} receiveShadow>
          <boxGeometry args={[12.8, 0.28, 3.6]} />
          <meshStandardMaterial color="#8A7967" roughness={0.86} />
        </mesh>

        {/* Left & Right Whitewashed Plaster Walls with Kerala Mural Border Band */}
        {[-3.95, 3.95].map((wx, idx) => (
          <group key={idx} position={[wx, 0, 0]}>
            <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.6, 2.75, 2.4]} />
              <meshStandardMaterial map={plasterMap} color="#FBF3E4" roughness={0.86} />
            </mesh>
            {/* Decorative Kerala ochre-terracotta mural border band (illustrative pattern) */}
            <mesh position={[0, 0.95, 1.21]}>
              <planeGeometry args={[4.4, 0.88]} />
              <meshStandardMaterial color="#8F3B28" roughness={0.72} />
            </mesh>
            <mesh position={[0, 1.42, 1.22]}>
              <planeGeometry args={[4.4, 0.09]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
          </group>
        ))}

        {/* Entrance Porch Pillars + Warm Inner Glow (no idol / no sanctum) */}
        {[-1.55, -0.75, 0.75, 1.55].map((px, idx) => (
          <mesh key={idx} position={[px, 1.45, 1.3]} castShadow>
            <boxGeometry args={[0.24, 2.6, 0.24]} />
            <meshStandardMaterial color="#493022" roughness={0.68} />
          </mesh>
        ))}
        <mesh position={[0, 1.45, -0.2]}>
          <planeGeometry args={[2.8, 2.4]} />
          <meshBasicMaterial color="#FFE2A3" />
        </mesh>
        <pointLight position={[0, 1.8, 0.5]} color="#FFCA72" intensity={4.0} distance={8} />

        {/* Carved Dark Timber Lintel Beam */}
        <mesh position={[0, 2.82, 0.1]} castShadow>
          <boxGeometry args={[12.8, 0.45, 2.8]} />
          <meshStandardMaterial color="#3B2418" roughness={0.72} />
        </mesh>

        {/* LOWER WIDE HIPPED KERALA ROOF (copper-terracotta patina) */}
        <mesh geometry={lowerRoofGeo} position={[0, 2.85, 0]} castShadow>
          <meshStandardMaterial
            map={roofMap}
            color="#C97C42"
            roughness={0.44}
            metalness={0.28}
          />
        </mesh>

        {/* Lower Front Mukhappu (carved triangular gable + gold trim) */}
        <group position={[0, 3.55, 2.38]}>
          <mesh rotation={[0.45, 0, 0]}>
            <coneGeometry args={[1.45, 1.3, 3]} />
            <meshStandardMaterial color="#3B2418" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.05, 0.08]} rotation={[0.45, 0, 0]}>
            <coneGeometry args={[1.52, 1.36, 3]} />
            <meshStandardMaterial {...BRASS_PROPS} wireframe />
          </mesh>
        </group>

        {/* UPPER TIMBER AZHI LATTICE GALLERY */}
        <mesh position={[0, 4.95, 0]} castShadow>
          <boxGeometry args={[8.8, 1.25, 2.2]} />
          <meshStandardMaterial color="#2D1B12" roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.38, 0]}>
          <boxGeometry args={[9.0, 0.25, 2.35]} />
          <meshStandardMaterial color="#FAF0DC" roughness={0.85} />
        </mesh>

        {/* UPPER HIPPED KERALA ROOF */}
        <mesh geometry={upperRoofGeo} position={[0, 5.45, 0]} castShadow>
          <meshStandardMaterial
            map={roofMap}
            color="#D48646"
            roughness={0.4}
            metalness={0.32}
          />
        </mesh>

        {/* Upper Front Mukhappu Gable */}
        <group position={[0, 6.25, 1.65]}>
          <mesh rotation={[0.45, 0, 0]}>
            <coneGeometry args={[1.15, 1.1, 3]} />
            <meshStandardMaterial color="#3B2418" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.04, 0.08]} rotation={[0.45, 0, 0]}>
            <coneGeometry args={[1.22, 1.15, 3]} />
            <meshStandardMaterial {...BRASS_PROPS} wireframe />
          </mesh>
        </group>

        {/* Three Gold Thazhikakudam Kalasam Finials along the Ridge */}
        {[-2.4, 0, 2.4].map((fx, i) => (
          <group key={i} position={[fx, 7.2, 0]}>
            <mesh position={[0, 0.12, 0]}>
              <sphereGeometry args={[0.16, 12, 10]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <coneGeometry args={[0.1, 0.55, 12]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
          </group>
        ))}

        {/* Flanking Chuttambalam / Vilakkumadam Wing Pavilions */}
        {[-9.8, 9.8].map((wx, idx) => (
          <group key={idx} position={[wx, 0, 0.4]}>
            <mesh position={[0, 1.35, 0]} castShadow>
              <boxGeometry args={[6.6, 2.7, 2.2]} />
              <meshStandardMaterial map={plasterMap} color="#F7EFE0" roughness={0.88} />
            </mesh>
            {/* Mural frieze + Vilakkumadam brass lamp grid strip */}
            <mesh position={[0, 0.85, 1.11]}>
              <planeGeometry args={[6.4, 0.72]} />
              <meshStandardMaterial color="#8F3B28" roughness={0.72} />
            </mesh>
            <mesh position={[0, 2.25, 1.11]}>
              <planeGeometry args={[6.4, 0.52]} />
              <meshStandardMaterial color="#3B2418" roughness={0.78} />
            </mesh>
            <mesh geometry={wingRoofGeo} position={[0, 2.7, 0]} castShadow>
              <meshStandardMaterial
                map={roofMap}
                color="#B86B38"
                roughness={0.5}
                metalness={0.22}
              />
            </mesh>
            {[-1.4, 1.4].map((fx, fi) => (
              <mesh key={fi} position={[fx, 4.25, 0]}>
                <coneGeometry args={[0.08, 0.4, 10]} />
                <meshStandardMaterial {...BRASS_PROPS} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Outer Nalambalam copper-tiled roof ring silhouette behind */}
      <group position={[0, 0, -14.5]}>
        <mesh position={[0, 1.8, 0]}>
          <boxGeometry args={[32, 3.6, 1.2]} />
          <meshStandardMaterial color="#E6D7BC" roughness={0.9} />
        </mesh>
        <mesh position={[0, 4.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.9, 1.9, 33, 3]} />
          <meshStandardMaterial color="#A85D32" roughness={0.62} />
        </mesh>
      </group>

      {/* Tall Gold-Sheathed Dwajasthambham (Flagstaff) */}
      <group position={[2.25, 0, -1.3]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[1.05, 0.84, 1.05]} />
          <meshStandardMaterial color="#8C7B68" roughness={0.84} />
        </mesh>
        <mesh position={[0, 5.4, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.2, 9.6, 18]} />
          <meshStandardMaterial color="#E6BE62" metalness={0.96} roughness={0.22} />
        </mesh>
        {/* Parivattam ring collars along the flagstaff */}
        {[2.2, 4.2, 6.2, 8.2].map((ry, ri) => (
          <mesh key={ri} position={[0, ry, 0]}>
            <torusGeometry args={[0.17 - ri * 0.015, 0.03, 8, 16]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
        ))}
        {/* Top hoop & bell finial */}
        <mesh position={[0, 10.35, 0]}>
          <torusGeometry args={[0.28, 0.045, 10, 22]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
      </group>

      {/* Balikkal exterior stone plinth */}
      <mesh position={[-2.15, 0.4, -1.2]} castShadow>
        <cylinderGeometry args={[0.38, 0.54, 0.8, 8]} />
        <meshStandardMaterial map={stoneMap} color="#9E8F7B" roughness={0.88} />
      </mesh>

      {/* Stylised 11-tier Bell-Metal Deepastambham */}
      <group
        position={[0, 0, 0.5]}
        onPointerOver={() => setPillarHighlighted(true)}
        onPointerOut={() => setPillarHighlighted(false)}
        onClick={() => setPillarHighlighted((v) => !v)}
      >
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.58, 0.78, 0.7, 16]} />
          <meshStandardMaterial color="#7C6D5E" roughness={0.85} />
        </mesh>
        <mesh position={[0, 3.4, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.21, 5.6, 16]} />
          <meshStandardMaterial {...BELL_METAL_PROPS} />
        </mesh>
        {Array.from({ length: tiersCount }).map((_, idx) => {
          const y = 1.05 + idx * 0.42;
          const radius = 0.56 - idx * 0.028;
          return (
            <group key={idx} position={[0, y, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[radius, radius * 0.85, 0.075, 18]} />
                <meshStandardMaterial
                  {...BRASS_PROPS}
                  emissive={pillarHighlighted ? "#E6A83A" : "#3A2208"}
                  emissiveIntensity={pillarHighlighted ? 0.65 : 0.14}
                />
              </mesh>
              <LampFlame
                position={[radius * 0.86, 0.08, 0]}
                scale={0.44}
                lit={true}
                intensity={pillarHighlighted ? 1.25 : 0.75}
              />
            </group>
          );
        })}
      </group>

      {/* Pair of entrance Nilavilakkus + flowering Kanikonna shrubs along the approach */}
      <ProceduralNilavilakku position={[-2.9, 0, 6.2]} scale={0.9} />
      <ProceduralNilavilakku position={[2.9, 0, 6.2]} scale={0.9} />
      {[-4.2, 4.2].map((sx, idx) => (
        <group key={idx} position={[sx, 0, 8.4]}>
          <mesh position={[0, 0.65, 0]}>
            <dodecahedronGeometry args={[0.85, 1]} />
            <meshStandardMaterial color="#344B35" roughness={0.85} />
          </mesh>
          <mesh position={[0.25, 1.05, 0.2]}>
            <sphereGeometry args={[0.32, 8, 8]} />
            <meshStandardMaterial color="#E6B83A" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Soft morning clouds (radial feathered sprites) */}
      <group ref={cloudsRef} position={[0, 14.5, -20]}>
        {[-18, -9, 0, 10, 18].map((cx, i) => (
          <group key={i} position={[cx, (i % 2) * 1.4, (i % 3) * -2]}>
            <sprite scale={[12, 6, 1]}>
              <spriteMaterial
                map={softCloudTex}
                color="#FFF8E9"
                transparent
                opacity={0.42}
                depthWrite={false}
              />
            </sprite>
            <sprite position={[3.2, -0.4, 0.3]} scale={[9, 4.5, 1]}>
              <spriteMaterial
                map={softCloudTex}
                color="#FFF2D6"
                transparent
                opacity={0.34}
                depthWrite={false}
              />
            </sprite>
          </group>
        ))}
      </group>

      <InstancedCoconutPalms positions={palmPositions} />
      <InstancedJasminePetals count={preset.particles} area={[24, 12, 24]} origin={[0, 6, 6]} />
    </group>
  );
}
