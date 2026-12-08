"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useUIStore } from "@/stores/uiStore";
import {
  BRASS_PROPS,
  BELL_METAL_PROPS,
  LampFlame,
  buildKeralaHippedRoofGeometry,
} from "./sharedProps";

/**
 * Chapter 8: Guruvayur — The Venue
 * Rotatable brass-based miniature exterior diorama matching Guruvayur East & West Nadas,
 * hipped Kerala roofs, Deepastambham, Dwajasthambham, and Kulam pond corner.
 */
export function DioramaWorld({ visible }: { visible: boolean }) {
  const targetRot = useUIStore((s) => s.venueRotationRad);
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const groupRef = useRef<THREE.Group>(null);

  const [roofMap, plasterMap] = useTexture([
    "/textures/clay_roof_tiles/diff.jpg",
    "/textures/clay_plaster/diff.jpg",
  ]);

  const lowerRoofGeo = useMemo(() => buildKeralaHippedRoofGeometry(1.7, 0.72, 1.15, 0.28), []);
  const upperRoofGeo = useMemo(() => buildKeralaHippedRoofGeometry(1.25, 0.52, 0.82, 0.24), []);

  useEffect(() => {
    return () => {
      lowerRoofGeo.dispose();
      upperRoofGeo.dispose();
    };
  }, [lowerRoofGeo, upperRoofGeo]);

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    const alpha = reducedMotion ? 1 : Math.min(1, dt * 12);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRot,
      alpha
    );
  });

  return (
    <group visible={visible}>
      {/* Tabletop dark teak surface */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <cylinderGeometry args={[4.5, 4.5, 0.2, 36]} />
        <meshStandardMaterial color="#3B2518" roughness={0.75} />
      </mesh>

      <group ref={groupRef} position={[0, 0, 0]}>
        {/* Brass diorama plinth */}
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.08, 2.22, 0.22, 36]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[1.94, 1.94, 0.05, 36]} />
          <meshStandardMaterial color="#D9C5A0" roughness={0.85} />
        </mesh>

        {/* Miniature Kerala two-tiered Kizhakkenada (East Nada) */}
        <group position={[0, 0.2, -0.45]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.55, 0.4, 0.48]} />
            <meshStandardMaterial map={plasterMap} color="#F7EFE0" roughness={0.85} />
          </mesh>
          <mesh geometry={lowerRoofGeo} position={[0, 0.4, 0]}>
            <meshStandardMaterial map={roofMap} color="#C97C42" roughness={0.48} metalness={0.22} />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[1.05, 0.18, 0.34]} />
            <meshStandardMaterial color="#3B2418" roughness={0.75} />
          </mesh>
          <mesh geometry={upperRoofGeo} position={[0, 0.74, 0]}>
            <meshStandardMaterial map={roofMap} color="#D48646" roughness={0.44} metalness={0.25} />
          </mesh>
        </group>

        {/* West Nada miniature gateway */}
        <group position={[0, 0.2, -1.45]} scale={0.75}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.4, 0.4, 0.42]} />
            <meshStandardMaterial color="#F3E9D4" roughness={0.85} />
          </mesh>
          <mesh geometry={lowerRoofGeo} position={[0, 0.4, 0]}>
            <meshStandardMaterial color="#B86B38" roughness={0.55} />
          </mesh>
        </group>

        {/* Miniature Deepastambham */}
        <group position={[0, 0.2, 0.48]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.03, 0.055, 0.9, 10]} />
            <meshStandardMaterial {...BELL_METAL_PROPS} />
          </mesh>
          <LampFlame position={[0, 0.96, 0]} scale={0.48} />
        </group>

        {/* Miniature Gold Dwajasthambham */}
        <mesh position={[0.48, 0.85, 0.12]}>
          <cylinderGeometry args={[0.025, 0.04, 1.32, 10]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>

        {/* Miniature Kulam (temple tank corner) */}
        <mesh position={[-1.05, 0.21, 0.72]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.75, 0.65]} />
          <meshStandardMaterial color="#2D4A4C" roughness={0.18} metalness={0.35} />
        </mesh>
      </group>
    </group>
  );
}
