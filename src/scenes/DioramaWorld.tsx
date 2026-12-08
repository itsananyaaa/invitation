"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useUIStore } from "@/stores/uiStore";
import { BRASS_PROPS, BELL_METAL_PROPS, LampFlame } from "./sharedProps";

/**
 * Chapter 8: Guruvayur — The Venue
 * Rotatable brass-based miniature exterior diorama (gateway, lamp pillar, flagstaff,
 * nalambalam roof ring, and kulam pond corner). Fixed vertical axis rotation.
 */
export function DioramaWorld({ visible }: { visible: boolean }) {
  const targetRot = useUIStore((s) => s.venueRotationRad);
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const groupRef = useRef<THREE.Group>(null);

  const [roofMap, plasterMap] = useTexture([
    "/textures/clay_roof_tiles/diff.jpg",
    "/textures/clay_plaster/diff.jpg",
  ]);

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    const alpha = reducedMotion ? 1 : Math.min(1, dt * 8);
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
          <cylinderGeometry args={[2.05, 2.2, 0.22, 36]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[1.92, 1.92, 0.05, 36]} />
          <meshStandardMaterial color="#D9C5A0" roughness={0.85} />
        </mesh>

        {/* Miniature Kerala gabled gateway (East Nada) */}
        <group position={[0, 0.2, -0.45]}>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[1.5, 0.44, 0.42]} />
            <meshStandardMaterial map={plasterMap} color="#F7EFE0" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.56, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.25, 0.34, 4]} />
            <meshStandardMaterial map={roofMap} color="#9C5633" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.85, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.88, 0.32, 4]} />
            <meshStandardMaterial map={roofMap} color="#AD683B" roughness={0.58} />
          </mesh>
        </group>

        {/* West Nada miniature gateway */}
        <group position={[0, 0.2, -1.45]} scale={0.7}>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[1.4, 0.44, 0.4]} />
            <meshStandardMaterial color="#F3E9D4" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.54, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.15, 0.32, 4]} />
            <meshStandardMaterial color="#8E4E2E" roughness={0.7} />
          </mesh>
        </group>

        {/* Miniature Deepastambham */}
        <group position={[0, 0.2, 0.45]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.03, 0.055, 0.9, 10]} />
            <meshStandardMaterial {...BELL_METAL_PROPS} />
          </mesh>
          <LampFlame position={[0, 0.96, 0]} scale={0.45} />
        </group>

        {/* Miniature Gold Dwajasthambham */}
        <mesh position={[0.45, 0.85, 0.1]}>
          <cylinderGeometry args={[0.025, 0.04, 1.3, 10]} />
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
