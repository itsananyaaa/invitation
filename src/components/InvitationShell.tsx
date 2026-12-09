"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { CHAPTERS } from "@/config/chapters";
import { audioManager } from "@/engine/audio";
import { useReducedMotionSync } from "@/engine/reducedMotion";
import { ScrollEngine } from "@/engine/scrollSync";
import { useUIStore } from "@/stores/uiStore";
import { SkipLink } from "@/components/a11y/SkipLink";
import { LiveRegion } from "@/components/a11y/LiveRegion";
import { GlobalDemoBanner } from "@/components/ui/DemoBadge";
import { ChapterNav } from "@/components/ChapterNav";
import { MuteToggle } from "@/components/MuteToggle";
import { QualityBadge } from "@/components/QualityBadge";
import { JasminePetalOverlay } from "@/components/JasminePetalOverlay";

import { OpeningChapter } from "@/chapters/01-Opening";
import { ArrivalChapter } from "@/chapters/02-Arrival";
import { ThresholdChapter } from "@/chapters/03-Threshold";
import { HeritageHallChapter } from "@/chapters/04-HeritageHall";
import { OurStoryChapter } from "@/chapters/05-OurStory";
import { MuhurthamChapter } from "@/chapters/06-Muhurtham";
import { CelebrationsChapter } from "@/chapters/07-Celebrations";
import { VenueChapter } from "@/chapters/08-Venue";
import { SadyaChapter } from "@/chapters/09-Sadya";
import { RSVPChapter } from "@/chapters/10-RSVP";
import { BlessingsChapter } from "@/chapters/11-Blessings";
import { FinaleChapter } from "@/chapters/12-Finale";

const PersistentCanvas = dynamic(
  () => import("@/scenes/PersistentCanvas").then((m) => m.PersistentCanvas),
  { ssr: false }
);

const ScrollVideoStage = dynamic(
  () => import("@/scenes/ScrollVideoStage").then((m) => m.ScrollVideoStage),
  { ssr: false }
);

export function InvitationShell() {
  useReducedMotionSync();

  const engineRef = useRef<ScrollEngine | null>(null);
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const muted = useUIStore((s) => s.muted);
  const modalOpenCount = useUIStore((s) => s.modalOpenCount);
  const reducedMotion = useUIStore((s) => s.reducedMotion);

  useEffect(() => {
    audioManager.mountYouTubePlayer(ytHostRef.current);

    // Attempt optimistic music start on load/refresh if permitted by browser autoplay policy
    const store = useUIStore.getState();
    if (!store.muted) {
      audioManager.tryAutoStartOnLoad();
    }

    // Retry cleanly on ANY interaction anywhere on the page until YouTube confirms unmuted playback
    const onTrustedGesture = () => {
      const current = useUIStore.getState();
      if (current.muted) return;
      if (!current.audioUnlocked || !audioManager.isActivelyPlayingUnmuted()) {
        current.unlockAudio();
        audioManager.unlockAndSync(false);
      }
    };

    window.addEventListener("pointerdown", onTrustedGesture, { capture: true, passive: true });
    window.addEventListener("mousedown", onTrustedGesture, { capture: true, passive: true });
    window.addEventListener("click", onTrustedGesture, { capture: true, passive: true });
    window.addEventListener("touchstart", onTrustedGesture, { capture: true, passive: true });
    window.addEventListener("keydown", onTrustedGesture, { capture: true, passive: true });

    const engine = new ScrollEngine();
    engineRef.current = engine;
    engine.init();

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (useUIStore.getState().modalOpenCount > 0) return;

      const idx = useUIStore.getState().activeChapterIndex;
      if (e.key === "PageDown" || e.key === "j") {
        e.preventDefault();
        engine.scrollToChapter(Math.min(CHAPTERS.length - 1, idx + 1));
      } else if (e.key === "PageUp" || e.key === "k") {
        e.preventDefault();
        engine.scrollToChapter(Math.max(0, idx - 1));
      } else if (e.key === "Home") {
        e.preventDefault();
        engine.scrollToChapter(0);
      } else if (e.key === "End") {
        e.preventDefault();
        engine.scrollToChapter(CHAPTERS.length - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onTrustedGesture, { capture: true });
      window.removeEventListener("mousedown", onTrustedGesture, { capture: true });
      window.removeEventListener("click", onTrustedGesture, { capture: true });
      window.removeEventListener("touchstart", onTrustedGesture, { capture: true });
      window.removeEventListener("keydown", onTrustedGesture, { capture: true });
      window.removeEventListener("keydown", onKeyDown);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioManager.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    engineRef.current?.syncModalAndMotion(modalOpenCount, reducedMotion);
  }, [modalOpenCount, reducedMotion]);

  const scrollToChapter = (index: number) => {
    engineRef.current?.scrollToChapter(index);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <SkipLink />
      <LiveRegion />
      <GlobalDemoBanner />

      {/* Persistent WebGL Canvas (or Poster Mode fallback) */}
      <PersistentCanvas />
      <ScrollVideoStage />
      <JasminePetalOverlay />

      {/* Continuous Background Classical Music (YouTube Sitar & Flute — real viewport dimensions prevent browser suspension) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 z-0 h-[113px] w-[200px] overflow-hidden opacity-[0.005]"
      >
        <div ref={ytHostRef} />
      </div>

      {/* Top-right sound control */}
      <header className="fixed right-3 top-3 z-40 flex items-center gap-2 safe-top">
        <MuteToggle />
      </header>

      {/* Semantic HTML Chapters in reading order */}
      <main id="main-content" className="relative z-10 w-full">
        <OpeningChapter onEnter={() => scrollToChapter(1)} />
        <ArrivalChapter />
        <ThresholdChapter />
        <HeritageHallChapter />
        <OurStoryChapter />
        <MuhurthamChapter />
        <CelebrationsChapter />
        <VenueChapter />
        <SadyaChapter />
        <RSVPChapter />
        <BlessingsChapter />
        <FinaleChapter onReturnBeginning={() => scrollToChapter(0)} />
      </main>

      <ChapterNav onSelectChapter={scrollToChapter} />
      <QualityBadge />
    </div>
  );
}
