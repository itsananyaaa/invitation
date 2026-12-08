import type { WorldId } from "@/config/chapters";
import { CHAPTERS } from "@/config/chapters";
import * as THREE from "three";

export const ALL_WORLDS: readonly WorldId[] = [
  "dawn",
  "threshold",
  "heritage-hall",
  "courtyard",
  "diorama",
  "sadya",
  "night",
];

export interface WorldLifecycleState {
  mounted: boolean;
  visible: boolean;
  warmed: boolean;
}

/**
 * Computes which worlds should be mounted (active + next + retention window),
 * and which single world (or active pair during cross-chapter transition) is visible.
 */
export function computeWorldWindow(activeChapterIndex: number): {
  activeWorld: WorldId;
  mountedWorlds: Set<WorldId>;
  visibleWorlds: Set<WorldId>;
} {
  const safeIdx = Math.max(0, Math.min(CHAPTERS.length - 1, activeChapterIndex));
  const activeWorld = CHAPTERS[safeIdx]!.world;

  const mountedWorlds = new Set<WorldId>([activeWorld]);
  const visibleWorlds = new Set<WorldId>([activeWorld]);

  // Mount & warm next chapter's world (and retain previous 1 chapter's world)
  if (safeIdx + 1 < CHAPTERS.length) {
    mountedWorlds.add(CHAPTERS[safeIdx + 1]!.world);
  }
  if (safeIdx + 2 < CHAPTERS.length) {
    mountedWorlds.add(CHAPTERS[safeIdx + 2]!.world);
  }
  if (safeIdx - 1 >= 0) {
    mountedWorlds.add(CHAPTERS[safeIdx - 1]!.world);
  }

  return { activeWorld, mountedWorlds, visibleWorlds };
}

/**
 * Disposes unshared GPU geometries, materials, and textures owned by an unmounting world group.
 */
export function disposeObject3DTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach(disposeMaterial);
    } else if (mat) {
      disposeMaterial(mat);
    }
  });
}

function disposeMaterial(mat: THREE.Material): void {
  const record = mat as unknown as Record<string, unknown>;
  for (const val of Object.values(record)) {
    if (val && typeof val === "object" && "isTexture" in val) {
      const tex = val as THREE.Texture;
      tex.dispose();
    }
  }
  mat.dispose();
}
