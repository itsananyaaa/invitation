"use client";

import { useEffect } from "react";
import { useUIStore } from "@/stores/uiStore";

export function useReducedMotionSync(): void {
  const setReducedMotion = useUIStore((s) => s.setReducedMotion);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches, false);

    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches, false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setReducedMotion]);
}
