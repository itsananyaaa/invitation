"use client";

import React, { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { weddingConfig } from "@/config/wedding.config";
import { createBananaLeafTextures } from "@/engine/textures";
import { useUIStore } from "@/stores/uiStore";
import { BRASS_PROPS, LampFlame } from "./sharedProps";

function DishSprite({
  photo,
  position,
  scale,
}: {
  photo: string;
  position: [number, number, number];
  scale: number;
}) {
  const tex = useTexture(photo);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[scale, scale]} />
      <meshStandardMaterial
        map={tex}
        transparent
        alphaTest={0.05}
        roughness={0.6}
      />
    </mesh>
  );
}

/**
 * Chapter 9: The Kerala Sadya
 * Curved banana leaf with generated vein/bump map, timber table, brass edge lamp,
 * steel tumbler, and ordered dish placement matching documented serving order.
 */
export function SadyaWorld({ visible }: { visible: boolean }) {
  const servedCount = useUIStore((s) => s.sadyaServedCount);
  const woodMap = useTexture("/textures/dark_wood/diff.jpg");
  const leafTextures = useMemo(() => createBananaLeafTextures(), []);

  useEffect(() => {
    return () => {
      leafTextures.map.dispose();
      leafTextures.bumpMap.dispose();
    };
  }, [leafTextures]);

  // Curved organic banana leaf mesh tapering toward diner's left (x < 0)
  const leafGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.1, 1.0, 32, 16);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const u = (x + 1.05) / 2.1; // 0 (left tip) -> 1 (right wide stem)
      const taper = 0.46 + 0.54 * Math.pow(u, 0.55);
      pos.setZ(i, z * taper);
      // Gentle natural leaf cup curl
      const curl = Math.pow(Math.abs(z) / 0.5, 2) * 0.04;
      pos.setY(i, curl);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => leafGeometry.dispose();
  }, [leafGeometry]);

  const enabledDishes = useMemo(
    () => weddingConfig.sadya.filter((d) => d.enabled),
    []
  );
  const servedDishes = enabledDishes.slice(0, servedCount);

  return (
    <group visible={visible}>
      {/* Timber dining table */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[4.8, 0.1, 3.2]} />
        <meshStandardMaterial map={woodMap} color="#493022" roughness={0.68} />
      </mesh>

      {/* Curved Kerala Banana Leaf */}
      <mesh geometry={leafGeometry} position={[0, 0.012, 0]} receiveShadow>
        <meshStandardMaterial
          map={leafTextures.map}
          bumpMap={leafTextures.bumpMap}
          bumpScale={0.018}
          roughness={0.36}
          metalness={0.04}
        />
      </mesh>

      {/* Served Sadya dishes in documented order */}
      {servedDishes.map((dish, idx) => (
        <React.Suspense key={dish.id} fallback={null}>
          <DishSprite
            photo={dish.photo}
            position={[dish.slot.x, 0.032 + idx * 0.0006, dish.slot.z]}
            scale={dish.slot.scale}
          />
        </React.Suspense>
      ))}

      {/* Stainless steel water tumbler at upper-right table edge */}
      <mesh position={[1.15, 0.11, -0.45]} castShadow>
        <cylinderGeometry args={[0.085, 0.072, 0.22, 18]} />
        <meshStandardMaterial color="#D6D9DC" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Small brass table lamp at upper-left corner */}
      <group position={[-1.18, 0.02, -0.52]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 0.12, 14]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
        <LampFlame position={[0, 0.14, 0]} scale={0.5} />
      </group>
    </group>
  );
}
