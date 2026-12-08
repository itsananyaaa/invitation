"use client";

import React, { useEffect, useRef, useState } from "react";
import { useUIStore } from "@/stores/uiStore";

export function LiveRegion() {
  const announcement = useUIStore((s) => s.liveAnnouncement);
  const [throttled, setThrottled] = useState("");
  const lastEmitRef = useRef(0);

  useEffect(() => {
    if (!announcement) return;
    const now = Date.now();
    const elapsed = now - lastEmitRef.current;
    if (elapsed >= 700) {
      lastEmitRef.current = now;
      setThrottled(announcement);
      return;
    }
    const timer = window.setTimeout(() => {
      lastEmitRef.current = Date.now();
      setThrottled(announcement);
    }, 700 - elapsed);
    return () => window.clearTimeout(timer);
  }, [announcement]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
      data-testid="live-region"
    >
      {throttled}
    </div>
  );
}
