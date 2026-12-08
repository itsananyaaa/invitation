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
    <group position={position}>
      {/* Soft contact shadow on the leaf */}
      <mesh position={[0, -0.004, 0.008]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[scale * 0.42, 16]} />
        <meshBasicMaterial color="#182B14" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[scale, scale]} />
        <meshStandardMaterial
          map={tex}
          transparent
          alphaTest={0.08}
          roughness={0.55}
        />
      </mesh>
    </group>
  );
}

/**
 * Chapter 9: The Kerala Sadya
 * Bright overhead-lit teak table, vibrant curved banana leaf with generated veins,
 * brass corner lamp, steel tumbler, and 19 authentic Sadya dishes placed clearly in order.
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
    const geo = new THREE.PlaneGeometry(2.3, 1.08, 36, 18);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const u = (x + 1.15) / 2.3; // 0 (left tip) -> 1 (right wide stem)
      const taper = 0.46 + 0.54 * Math.pow(u, 0.55);
      pos.setZ(i, z * taper);
      const curl = Math.pow(Math.abs(z) / 0.54, 2) * 0.032;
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
      {/* Dedicated warm overhead dining room illumination so food & leaf shine */}
      <pointLight position={[0, 2.8, 0.4]} color="#FFF5E1" intensity={13} distance={10} />
      <pointLight position={[-1.5, 1.8, -0.6]} color="#FFD694" intensity={4} distance={6} />

      {/* Timber dining table */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.1, 3.6]} />
        <meshStandardMaterial map={woodMap} color="#5B3A26" roughness={0.58} />
      </mesh>

      {/* Curved Kerala Banana Leaf */}
      <mesh geometry={leafGeometry} position={[0, 0.015, 0]} receiveShadow>
        <meshStandardMaterial
          map={leafTextures.map}
          bumpMap={leafTextures.bumpMap}
          bumpScale={0.016}
          color="#5CA64A"
          roughness={0.34}
          metalness={0.03}
        />
      </mesh>

      {/* Served Sadya dishes in documented order */}
      {servedDishes.map((dish, idx) => (
        <React.Suspense key={dish.id} fallback={null}>
          <DishSprite
            photo={dish.photo}
            position={[dish.slot.x, 0.048 + idx * 0.0012, dish.slot.z]}
            scale={dish.slot.scale}
          />
        </React.Suspense>
      ))}

      {/* Stainless steel water tumbler at upper-right table edge */}
      <mesh position={[1.28, 0.12, -0.46]} castShadow>
        <cylinderGeometry args={[0.09, 0.075, 0.24, 20]} />
        <meshStandardMaterial color="#E5E8EB" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Small brass table lamp at upper-left corner */}
      <group position={[-1.25, 0.02, -0.52]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.085, 0.11, 0.12, 16]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
        <LampFlame position={[0, 0.14, 0]} scale={0.55} />
      </group>
    </group>
  );
}
