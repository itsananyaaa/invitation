"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CHAPTERS } from "@/config/chapters";
import { QUALITY_PRESETS } from "@/config/quality";
import { getAspectBucket, sampleCameraPose } from "@/engine/rail";
import {
  createInitialCameraState,
  dampCameraState,
  type CameraState,
} from "@/engine/cameraPath";
import { sampleLighting } from "@/engine/lighting";
import { computeWorldWindow } from "@/engine/sceneManager";
import {
  detectInitialQualityTier,
  SustainedPerfGovernor,
} from "@/engine/perfGovernor";
import { useUIStore } from "@/stores/uiStore";
import { DawnWorld } from "./DawnWorld";
import { ThresholdWorld } from "./ThresholdWorld";
import { HeritageHallWorld } from "./HeritageHallWorld";
import { CourtyardWorld } from "./CourtyardWorld";
import { DioramaWorld } from "./DioramaWorld";
import { SadyaWorld } from "./SadyaWorld";
import { NightWorld } from "./NightWorld";

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  if (window.location.search.includes("poster=1")) return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

const SKY_VERT = `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SKY_FRAG = `
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform float uTimeOfDay;
varying vec3 vWorldPos;
void main() {
  float h = clamp(normalize(vWorldPos).y * 1.25 + 0.1, 0.0, 1.0);
  vec3 col = mix(uSkyHorizon, uSkyTop, pow(h, 0.72));
  // Subtle warm sunrise/lamp horizon glow
  float sunBand = exp(-abs(normalize(vWorldPos).y - 0.08) * 12.0);
  col += vec3(0.18, 0.11, 0.03) * sunBand * (1.0 - smoothstep(0.7, 1.0, uTimeOfDay));
  gl_FragColor = vec4(col, 1.0);
}
`;

function SkyDome({
  skyTop,
  skyHorizon,
  timeOfDay,
}: {
  skyTop: THREE.Color;
  skyHorizon: THREE.Color;
  timeOfDay: number;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uSkyTop: { value: skyTop.clone() },
      uSkyHorizon: { value: skyHorizon.clone() },
      uTimeOfDay: { value: timeOfDay },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame(() => {
    if (!matRef.current) return;
    matRef.current.uniforms.uSkyTop!.value.copy(skyTop);
    matRef.current.uniforms.uSkyHorizon!.value.copy(skyHorizon);
    matRef.current.uniforms.uTimeOfDay!.value = timeOfDay;
  });

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[85, 24, 16]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={SKY_VERT}
        fragmentShader={SKY_FRAG}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function SceneRig({
  governor,
}: {
  governor: React.MutableRefObject<SustainedPerfGovernor>;
}) {
  const { camera, gl, scene, size, setDpr } = useThree();
  const activeChapterIndex = useUIStore((s) => s.activeChapterIndex);
  const railProgress = useUIStore((s) => s.railProgress);
  const timeOfDay = useUIStore((s) => s.timeOfDay);
  const reducedMotion = useUIStore((s) => s.reducedMotion);
  const setTempleReady = useUIStore((s) => s.setTempleReady);
  const setDebugMetrics = useUIStore((s) => s.setDebugMetrics);

  const aspectBucket = getAspectBucket(size.width, size.height);
  const camStateRef = useRef<CameraState>(createInitialCameraState(aspectBucket));
  const lookTargetRef = useRef(new THREE.Vector3());

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const skyColor = useMemo(() => new THREE.Color("#FFF0C8"), []);
  const lightingSnap = useMemo(() => sampleLighting(0), []);
  const frameCounterRef = useRef(0);

  const { mountedWorlds, visibleWorlds } = useMemo(
    () => computeWorldWindow(activeChapterIndex),
    [activeChapterIndex]
  );

  // Warm newly mounted worlds safely
  useEffect(() => {
    try {
      if ("compileAsync" in gl && typeof gl.compileAsync === "function") {
        void gl.compileAsync(scene, camera);
      }
    } catch {
      // Ignore compileAsync errors on older drivers
    }
  }, [mountedWorlds, gl, scene, camera]);

  useFrame((state, dt) => {
    const pose = sampleCameraPose(railProgress, aspectBucket);
    camStateRef.current = dampCameraState(
      camStateRef.current,
      pose,
      dt,
      reducedMotion
    );

    // Subtle pointer parallax on desktop Ch1/Ch2 only when motion allowed
    let pxOffset = 0;
    let pyOffset = 0;
    if (!reducedMotion && size.width >= 1024 && railProgress < 1.5) {
      pxOffset = state.pointer.x * 0.35;
      pyOffset = state.pointer.y * 0.2;
    }

    camera.position.set(
      camStateRef.current.position[0] + pxOffset,
      camStateRef.current.position[1] + pyOffset,
      camStateRef.current.position[2]
    );
    lookTargetRef.current.set(...camStateRef.current.target);
    camera.lookAt(lookTargetRef.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - camStateRef.current.fov) > 0.05) {
        camera.fov = camStateRef.current.fov;
        camera.updateProjectionMatrix();
      }
    }

    // Time-of-day lighting interpolation
    sampleLighting(timeOfDay, lightingSnap);
    skyColor.copy(lightingSnap.skyHorizon).lerp(lightingSnap.skyTop, 0.45);
    scene.background = skyColor;

    if (fogRef.current) {
      fogRef.current.color.copy(lightingSnap.fogColor);
      fogRef.current.density = lightingSnap.fogDensity;
    }
    if (ambientRef.current) {
      ambientRef.current.color.copy(lightingSnap.ambientColor);
      ambientRef.current.intensity = lightingSnap.ambientIntensity;
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.copy(lightingSnap.keyColor);
      keyLightRef.current.intensity = lightingSnap.keyIntensity;
      keyLightRef.current.position.set(...lightingSnap.keyPosition);
    }

    // Sustained-frame DPR governor
    const res = governor.current.recordFrame(dt * 1000);
    if (res.changed) {
      setDpr(res.dpr);
    }

    frameCounterRef.current += 1;
    if (frameCounterRef.current % 15 === 0) {
      setDebugMetrics({
        rail: Number(railProgress.toFixed(2)),
        timeOfDay: Number(timeOfDay.toFixed(2)),
        fps: Math.round(1 / Math.max(0.001, dt)),
        dpr: governor.current.getDpr(),
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        textures: gl.info.memory.textures,
        geometries: gl.info.memory.geometries,
      });
    }
  });

  return (
    <>
      <SkyDome
        skyTop={lightingSnap.skyTop}
        skyHorizon={lightingSnap.skyHorizon}
        timeOfDay={timeOfDay}
      />
      <fogExp2 ref={fogRef} attach="fog" args={["#F5DFB8", 0.025]} />
      <ambientLight ref={ambientRef} color="#FCEAD0" intensity={0.9} />
      <directionalLight
        ref={keyLightRef}
        color="#FFD79A"
        intensity={1.5}
        position={[14, 9, 10]}
        castShadow
      />

      {mountedWorlds.has("dawn") && (
        <React.Suspense fallback={null}>
          <DawnWorld
            visible={visibleWorlds.has("dawn")}
            onReady={() => setTempleReady(true)}
          />
        </React.Suspense>
      )}
      {mountedWorlds.has("threshold") && (
        <React.Suspense fallback={null}>
          <ThresholdWorld visible={visibleWorlds.has("threshold")} />
        </React.Suspense>
      )}
      {mountedWorlds.has("heritage-hall") && (
        <React.Suspense fallback={null}>
          <HeritageHallWorld visible={visibleWorlds.has("heritage-hall")} />
        </React.Suspense>
      )}
      {mountedWorlds.has("courtyard") && (
        <React.Suspense fallback={null}>
          <CourtyardWorld visible={visibleWorlds.has("courtyard")} />
        </React.Suspense>
      )}
      {mountedWorlds.has("diorama") && (
        <React.Suspense fallback={null}>
          <DioramaWorld visible={visibleWorlds.has("diorama")} />
        </React.Suspense>
      )}
      {mountedWorlds.has("sadya") && (
        <React.Suspense fallback={null}>
          <SadyaWorld visible={visibleWorlds.has("sadya")} />
        </React.Suspense>
      )}
      {mountedWorlds.has("night") && (
        <React.Suspense fallback={null}>
          <NightWorld visible={visibleWorlds.has("night")} />
        </React.Suspense>
      )}
    </>
  );
}

export function PersistentCanvas() {
  const activeChapterIndex = useUIStore((s) => s.activeChapterIndex);
  const qualityTier = useUIStore((s) => s.qualityTier);
  const setQualityTier = useUIStore((s) => s.setQualityTier);
  const posterMode = useUIStore((s) => s.posterMode);
  const setPosterMode = useUIStore((s) => s.setPosterMode);
  const setWebglContextLost = useUIStore((s) => s.setWebglContextLost);
  const reducedMotion = useUIStore((s) => s.reducedMotion);

  const [webglSupported, setWebglSupported] = useState(true);
  const contextLostCountRef = useRef(0);
  const governorRef = useRef(new SustainedPerfGovernor(qualityTier));

  useEffect(() => {
    const supported = detectWebGLSupport();
    setWebglSupported(supported);
    if (!supported) {
      setPosterMode(true);
      return;
    }

    void detectInitialQualityTier().then((tier) => {
      setQualityTier(tier);
      governorRef.current.setTier(tier);
    });
  }, [setPosterMode, setQualityTier]);

  const preset = QUALITY_PRESETS[qualityTier];
  const activeChapter = CHAPTERS[activeChapterIndex] ?? CHAPTERS[0]!;

  if (posterMode || !webglSupported) {
    return (
      <div
        aria-hidden="true"
        data-testid="poster-mode-backdrop"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#310E17]"
      >
        <img
          src={activeChapter.posterPath}
          alt=""
          className={`h-full w-full object-cover ${
            reducedMotion ? "" : "transition-opacity duration-500"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#310E17]/35 via-transparent to-[#310E17]/65" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-0 h-[100dvh] w-full"
    >
      <Canvas
        frameloop={reducedMotion ? "demand" : "always"}
        shadows={preset.shadows !== "none"}
        dpr={governorRef.current.getDpr()}
        gl={{
          antialias: preset.antialias,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={{ fov: 42, near: 0.1, far: 120, position: [0, 12, 26] }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            contextLostCountRef.current += 1;
            setWebglContextLost(true);
            if (contextLostCountRef.current >= 2) {
              setPosterMode(true);
            }
          };
          const onRestored = () => {
            setWebglContextLost(false);
          };
          dom.addEventListener("webglcontextlost", onLost);
          dom.addEventListener("webglcontextrestored", onRestored);
        }}
      >
        <SceneRig governor={governorRef} />
      </Canvas>
    </div>
  );
}
