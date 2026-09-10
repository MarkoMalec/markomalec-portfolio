"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";

import type { HeroFluidSimulation } from "~/components/HeroFluidSimulation";

type HeroFluidProps = {
  targetRef: RefObject<HTMLElement | null>;
  enabled?: boolean;
};

// The original ink-inversion effect, confined to the existing hero.
const CONFIG = {
  simResolution: 256,
  dyeResolution: 1024,
  curl: 50,
  pressureIterations: 40,
  velocityDissipation: 0.95,
  dyeDissipation: 0.95,
  splatRadius: 0.3,
  forceStrength: 8.5,
  pressureDecay: 0.75,
  threshold: 1.0,
  edgeSoftness: 0.0,
  inkColor: 0xffffff,
};

export default function HeroFluid({
  targetRef,
  enabled = true,
}: HeroFluidProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const target = targetRef.current;
    if (!canvas || !target || !enabled) return undefined;

    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let simulation = undefined as HeroFluidSimulation | undefined;
    let disposed = false;
    let generation = 0;

    const sync = async () => {
      const request = ++generation;
      simulation?.dispose();
      simulation = undefined;
      if (!pointer.matches) return;
      try {
        // Load the simulation and Three.js only for an enabled mouse effect.
        const { HeroFluidSimulation } =
          await import("~/components/HeroFluidSimulation");
        if (!disposed && request === generation) {
          simulation = new HeroFluidSimulation(canvas, target, CONFIG);
        }
      } catch (error) {
        // The existing hero is the fallback; it needs no replacement artwork.
        if (!disposed && process.env.NODE_ENV !== "production")
          console.warn("[HeroFluid]", error);
      }
    };

    const onPointerChange = () => void sync();

    void sync();
    pointer.addEventListener("change", onPointerChange);
    return () => {
      disposed = true;
      generation++;
      pointer.removeEventListener("change", onPointerChange);
      simulation?.dispose();
    };
  }, [targetRef, enabled]);

  return (
    <canvas
      ref={canvasRef}
      className="hover-none:hidden pointer-events-none absolute inset-0 z-2 block h-full w-full mix-blend-difference motion-reduce:hidden pointer-coarse:hidden"
      aria-hidden="true"
    />
  );
}
