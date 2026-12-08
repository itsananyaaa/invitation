"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { audioManager } from "@/engine/audio";
import { createKasavuTexture } from "@/engine/textures";
import { weddingConfig } from "@/config/wedding.config";
import { useUIStore } from "@/stores/uiStore";
import { BRASS_PROPS, LampFlame, ProceduralNilavilakku } from "./sharedProps";

class GltfErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function LoadedNilavilakkuModel({ lit }: { lit: boolean }) {
  const gltf = useGLTF("/models/nilavilakku.glb");
  const cloned = useMemo(() => gltf.scene.clone(), [gltf.scene]);
  return (
    <group>
      <primitive object={cloned} />
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = (i / 5) * Math.PI * 2;
        return (
          <LampFlame
            key={i}
            position={[Math.cos(ang) * 0.31, 1.07, Math.sin(ang) * 0.31]}
            scale={0.75}
            lit={lit}
          />
        );
      })}
    </group>
  );
}

/**
 * Chapter 3: The Sacred Threshold
 * Timber doors with brass studs, swinging brass bells, jasmine garland strands,
 * Nilavilakku, Nirapara (paddy measure), Thalappoli brass plates, kasavu drape,
 * and optional Ashtamangalyam tray.
 */
export function ThresholdWorld({ visible }: { visible: boolean }) {
  const rail = useUIStore((s) => s.railProgress);
  const lampLit = useUIStore((s) => s.thresholdLampLit);
  const lightLamp = useUIStore((s) => s.lightThresholdLamp);
  const bellPulse = useUIStore((s) => s.thresholdBellPulse);
  const ringBell = useUIStore((s) => s.ringThresholdBell);
  const reducedMotion = useUIStore((s) => s.reducedMotion);

  const [woodMap, stoneMap] = useTexture([
    "/textures/dark_wood/diff.jpg",
    "/textures/granite_tile_02/diff.jpg",
  ]);
  const kasavuTex = useMemo(() => createKasavuTexture(), []);

  React.useEffect(() => {
    return () => kasavuTex.dispose();
  }, [kasavuTex]);

  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const bellLeftRef = useRef<THREE.Group>(null);
  const bellRightRef = useRef<THREE.Group>(null);
  const bellVelRef = useRef(0);
  const lastPulseRef = useRef(bellPulse);

  useFrame((_, dt) => {
    // Scroll-driven door opening across Chapter 3 (rail 2.0 -> 3.0)
    const p = Math.max(0, Math.min(1, rail - 2.0));
    const targetAngle = p * 1.15;
    if (leftDoorRef.current && rightDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.y,
        -targetAngle,
        reducedMotion ? 1 : Math.min(1, dt * 6)
      );
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.y,
        targetAngle,
        reducedMotion ? 1 : Math.min(1, dt * 6)
      );
    }

    if (bellPulse !== lastPulseRef.current) {
      lastPulseRef.current = bellPulse;
      bellVelRef.current = 4.2;
    }
    if (bellLeftRef.current && bellRightRef.current && !reducedMotion) {
      // Simple spring-damper oscillation
      const angle = bellLeftRef.current.rotation.z;
      const accel = -22 * angle - 2.4 * bellVelRef.current;
      bellVelRef.current += accel * Math.min(0.05, dt);
      const nextAngle = angle + bellVelRef.current * Math.min(0.05, dt);
      bellLeftRef.current.rotation.z = nextAngle;
      bellRightRef.current.rotation.z = -nextAngle * 0.85;
    }
  });

  const handleBellTap = () => {
    ringBell();
    audioManager.playBellChime();
  };

  return (
    <group visible={visible}>
      {/* Granite threshold floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 16]} />
        <meshStandardMaterial map={stoneMap} color="#C3AD8B" roughness={0.85} />
      </mesh>

      {/* Carved timber lintel & doorway frame */}
      <group position={[0, 0, 0]}>
        <mesh position={[-1.95, 1.8, 0]} castShadow>
          <boxGeometry args={[0.35, 3.6, 0.45]} />
          <meshStandardMaterial map={woodMap} color="#493022" roughness={0.68} />
        </mesh>
        <mesh position={[1.95, 1.8, 0]} castShadow>
          <boxGeometry args={[0.35, 3.6, 0.45]} />
          <meshStandardMaterial map={woodMap} color="#493022" roughness={0.68} />
        </mesh>
        <mesh position={[0, 3.65, 0]} castShadow>
          <boxGeometry args={[4.5, 0.55, 0.55]} />
          <meshStandardMaterial map={woodMap} color="#493022" roughness={0.65} />
        </mesh>

        {/* Kasavu cloth drape on lintel */}
        <mesh position={[0, 3.25, 0.3]}>
          <boxGeometry args={[3.5, 0.38, 0.04]} />
          <meshStandardMaterial map={kasavuTex} roughness={0.8} />
        </mesh>

        {/* Mango-leaf toranam & jasmine garland points */}
        {Array.from({ length: 11 }).map((_, idx) => {
          const x = -1.5 + idx * 0.3;
          const sag = Math.sin((idx / 10) * Math.PI) * 0.25;
          return (
            <group key={idx} position={[x, 3.08 - sag, 0.34]}>
              <mesh>
                <coneGeometry args={[0.06, 0.22, 4]} />
                <meshStandardMaterial color="#344B35" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshStandardMaterial color="#FFF8E9" roughness={0.5} />
              </mesh>
            </group>
          );
        })}

        {/* Double timber doors with brass studs */}
        <group ref={leftDoorRef} position={[-1.75, 0, 0]}>
          <mesh position={[0.85, 1.7, 0]} castShadow>
            <boxGeometry args={[1.68, 3.35, 0.12]} />
            <meshStandardMaterial map={woodMap} color="#523626" roughness={0.62} />
          </mesh>
          {[0.8, 1.7, 2.6].map((sy, i) => (
            <mesh key={i} position={[1.25, sy, 0.08]}>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
          ))}
        </group>

        <group ref={rightDoorRef} position={[1.75, 0, 0]}>
          <mesh position={[-0.85, 1.7, 0]} castShadow>
            <boxGeometry args={[1.68, 3.35, 0.12]} />
            <meshStandardMaterial map={woodMap} color="#523626" roughness={0.62} />
          </mesh>
          {[0.8, 1.7, 2.6].map((sy, i) => (
            <mesh key={i} position={[-1.25, sy, 0.08]}>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial {...BRASS_PROPS} />
            </mesh>
          ))}
        </group>

        {/* Hanging Brass Bells (click/tap to swing + chime) */}
        <group
          ref={bellLeftRef}
          position={[-1.15, 2.85, 0.65]}
          onClick={(e) => {
            e.stopPropagation();
            handleBellTap();
          }}
        >
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <coneGeometry args={[0.16, 0.24, 14]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
        </group>

        <group
          ref={bellRightRef}
          position={[1.15, 2.85, 0.65]}
          onClick={(e) => {
            e.stopPropagation();
            handleBellTap();
          }}
        >
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <coneGeometry args={[0.16, 0.24, 14]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
        </group>
      </group>

      {/* Entrance Nilavilakku (tap to light) */}
      <group
        position={[-1.35, 0, 1.55]}
        scale={0.95}
        onClick={(e) => {
          e.stopPropagation();
          lightLamp();
        }}
      >
        <GltfErrorBoundary
          fallback={
            <ProceduralNilavilakku
              litWicks={[lampLit, lampLit, lampLit, lampLit, lampLit]}
            />
          }
        >
          <React.Suspense
            fallback={
              <ProceduralNilavilakku
                litWicks={[lampLit, lampLit, lampLit, lampLit, lampLit]}
              />
            }
          >
            <LoadedNilavilakkuModel lit={lampLit} />
          </React.Suspense>
        </GltfErrorBoundary>
      </group>

      {/* Nirapara (brass-banded wooden paddy measure + coconut blossoms) */}
      <group position={[1.35, 0, 1.55]}>
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.2, 0.52, 16]} />
          <meshStandardMaterial map={woodMap} color="#5B3A24" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <torusGeometry args={[0.24, 0.018, 8, 20]} />
          <meshStandardMaterial {...BRASS_PROPS} />
        </mesh>
        <mesh position={[0, 0.54, 0]}>
          <sphereGeometry args={[0.21, 14, 10]} />
          <meshStandardMaterial color="#D9B768" roughness={0.9} />
        </mesh>
        {/* Pookkula fronds */}
        {[-0.2, 0, 0.2].map((tilt, i) => (
          <mesh key={i} position={[tilt * 0.4, 0.78, 0]} rotation={[0.1, 0, tilt]}>
            <coneGeometry args={[0.05, 0.5, 6]} />
            <meshStandardMaterial color="#E6C98A" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Thalappoli brass plates */}
      {[-2.2, 2.2].map((px, i) => (
        <group key={i} position={[px, 0.04, 2.1]}>
          <mesh>
            <cylinderGeometry args={[0.28, 0.24, 0.05, 18]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
          <LampFlame position={[0, 0.08, 0]} scale={0.55} lit={lampLit} />
        </group>
      ))}

      {/* Optional Ashtamangalyam tray */}
      {weddingConfig.features.ashtamangalyam && (
        <group position={[0.55, 0.04, 2.2]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.19, 0.04, 16]} />
            <meshStandardMaterial {...BRASS_PROPS} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#FFF8E9" roughness={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
}
