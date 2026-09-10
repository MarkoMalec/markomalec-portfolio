"use client";

import Lenis from "lenis";
import { useEffect, useRef } from "react";

import { ScrollTrigger, gsap } from "~/lib/motion";
import type { ScrollState } from "~/lib/stage";

/**
 * Smooth scroll, plus a live read-out of scroll velocity that other
 * systems (the marquee) sample inside their own rAF loop. Exposed as a
 * ref rather than state so reading it never triggers a React render.
 */
export function useLenis(enabled = true) {
  const lenisRef = useRef<Lenis | null>(null);
  const scrollRef = useRef<ScrollState>({
    velocity: 0,
    direction: 1,
    progress: 0,
    y: 0,
  });

  useEffect(() => {
    if (!enabled) return undefined;

    const lenis = new Lenis({
      lerp: 0.085, // the weight — lower is heavier
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
      smoothWheel: true,
      autoRaf: false, // we drive the loop ourselves
    });
    lenisRef.current = lenis;

    const onScroll = (instance: Lenis) => {
      const state = scrollRef.current;
      state.velocity = instance.velocity;
      state.direction = instance.direction;
      state.progress = instance.progress;
      state.y = instance.scroll;
      ScrollTrigger.update();
    };
    lenis.on("scroll", onScroll);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
      scrollRef.current = {
        velocity: 0,
        direction: 1,
        progress: 0,
        y: window.scrollY,
      };
    };
  }, [enabled]);

  return { lenisRef, scrollRef };
}
