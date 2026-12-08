"use client";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS } from "@/config/chapters";
import {
  computeRailPosition,
  interpolateTimeOfDay,
  measureChapterBounds,
  type MeasuredChapter,
} from "./rail";
import { useUIStore } from "@/stores/uiStore";

gsap.registerPlugin(ScrollTrigger);

export class ScrollEngine {
  private lenis: Lenis | null = null;
  private sections: MeasuredChapter[] = [];
  private tickerFn: ((time: number) => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private hashTimer: number | null = null;
  private destroyed = false;

  public init(): void {
    if (typeof window === "undefined") return;
    this.remeasure();

    const reduced = useUIStore.getState().reducedMotion;
    if (!reduced) {
      this.startLenis();
    }

    const onScroll = () => {
      if (this.destroyed) return;
      this.syncRailFromScroll(window.scrollY);
      ScrollTrigger.update();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", this.handleResize, { passive: true });

    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.remeasure());
      this.resizeObserver.observe(document.body);
    }

    // Handle initial hash route
    if (window.location.hash) {
      const slug = window.location.hash.replace(/^#/, "");
      const target = CHAPTERS.find((c) => c.slug === slug);
      if (target) {
        window.requestAnimationFrame(() => this.scrollToChapter(target.index, true));
      }
    }

    this.syncRailFromScroll(window.scrollY);
  }

  private startLenis(): void {
    if (this.lenis) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    this.lenis = lenis;

    lenis.on("scroll", () => {
      ScrollTrigger.update();
      this.syncRailFromScroll(window.scrollY);
    });

    this.tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(this.tickerFn);
    gsap.ticker.lagSmoothing(0);
  }

  private stopLenis(): void {
    if (this.tickerFn) {
      gsap.ticker.remove(this.tickerFn);
      this.tickerFn = null;
    }
    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
  }

  public syncModalAndMotion(modalOpenCount: number, reducedMotion: boolean): void {
    if (reducedMotion) {
      this.stopLenis();
      return;
    }
    if (!this.lenis) {
      this.startLenis();
    }
    if (modalOpenCount > 0) {
      this.lenis?.stop();
    } else {
      this.lenis?.start();
    }
  }

  private handleResize = (): void => {
    this.remeasure();
    this.syncRailFromScroll(window.scrollY);
    ScrollTrigger.refresh();
  };

  public remeasure(): void {
    if (typeof window === "undefined") return;
    this.sections = measureChapterBounds(window.innerHeight);
  }

  private syncRailFromScroll(scrollY: number): void {
    if (this.sections.length === 0) {
      this.remeasure();
    }
    const rail = computeRailPosition(scrollY, this.sections);
    const tod = interpolateTimeOfDay(rail);
    const store = useUIStore.getState();
    store.setRailProgress(rail, tod);

    const nextIdx = Math.max(0, Math.min(CHAPTERS.length - 1, Math.floor(Math.max(0, rail))));
    if (nextIdx !== store.activeChapterIndex) {
      store.setActiveChapterIndex(nextIdx);
      const ch = CHAPTERS[nextIdx];
      if (ch) {
        store.announce(`Chapter ${ch.index + 1}: ${ch.title}`);
        this.scheduleHashUpdate(ch.slug);
      }
    }
  }

  private scheduleHashUpdate(slug: string): void {
    if (this.hashTimer) window.clearTimeout(this.hashTimer);
    this.hashTimer = window.setTimeout(() => {
      if (window.location.hash !== `#${slug}`) {
        window.history.replaceState(null, "", `#${slug}`);
      }
    }, 280);
  }

  public scrollToChapter(index: number, immediate = false): void {
    const ch = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, index))];
    if (!ch) return;
    const el = document.getElementById(ch.slug);
    if (!el) return;

    const top = el.getBoundingClientRect().top + window.scrollY;
    const reduced = useUIStore.getState().reducedMotion;

    if (immediate || reduced || !this.lenis) {
      window.scrollTo({ top, behavior: "auto" });
      this.syncRailFromScroll(top);
    } else {
      this.lenis.scrollTo(top, { duration: 1.1 });
    }
  }

  public destroy(): void {
    this.destroyed = true;
    this.stopLenis();
    if (this.hashTimer) window.clearTimeout(this.hashTimer);
    this.resizeObserver?.disconnect();
    window.removeEventListener("resize", this.handleResize);
  }
}
