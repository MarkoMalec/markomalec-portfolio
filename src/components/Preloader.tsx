"use client";

import { useEffect, useRef, useState } from "react";
import { identity } from "~/data/site";

type PreloaderProps = {
  onDone?: () => void;
  reduced: boolean;
};

/**
 * The counter is not decorative theatre: it holds the hero's reveal until
 * fonts are ready, so the name never repaints at a different width.
 * With reduced motion it resolves immediately.
 */
export default function Preloader({ onDone, reduced }: PreloaderProps) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const firedRef = useRef(false);

  useEffect(() => {
    if (reduced) {
      setCount(100);
      setDone(true);
      onDone?.();
      return undefined;
    }

    let frame = 0;
    let value = 0;
    const start = performance.now();
    const minimum = 700;

    // Failsafe: if fonts never resolve (offline, blocked host, an off-screen
    // render), the curtain lifts anyway. Nothing may hide the page.
    const bail = window.setTimeout(() => {
      if (firedRef.current) return;
      firedRef.current = true;
      setCount(100);
      setDone(true);
      onDone?.();
    }, 1800);

    const fontsReady = document.fonts
      ? document.fonts.ready
      : Promise.resolve();
    let fontsDone = false;
    void fontsReady.then(() => {
      fontsDone = true;
    });

    const tick = (now: number) => {
      const elapsed = now - start;
      // Race to 92, then wait for fonts before completing.
      const ceiling = fontsDone && elapsed > minimum ? 100 : 92;
      value += (ceiling - value) * 0.09;
      setCount(Math.round(value));

      if (value > 99.4) {
        setCount(100);
        setDone(true);
        if (!firedRef.current) {
          firedRef.current = true;
          onDone?.();
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(bail);
    };
  }, [onDone, reduced]);

  return (
    <div
      className="bg-ink p-gutter text-paper ease-site-in-out-expo fixed inset-0 z-[var(--z-preloader)] grid grid-rows-[1fr_auto] transition-[clip-path] duration-[1.1s] [clip-path:inset(0_0_0_0)] data-[done=true]:pointer-events-none data-[done=true]:[clip-path:inset(0_0_100%_0)]"
      data-done={done}
      data-preloader
      aria-hidden="true"
    >
      <div className="font-site-accent text-paper self-center justify-self-start text-[clamp(2rem,6vw,5rem)] leading-none italic opacity-90">
        {identity.firstName.toLowerCase()}
      </div>
      <div className="gap-s5 border-inverse-rule pt-s4 flex items-end justify-between border-t">
        <span className="font-site-mono text-site-micro tracking-site-caps wdth-reset leading-none font-normal uppercase">
          {identity.role} — {identity.location}
        </span>
        <span className="font-site-display tracking-site-display wdth-wide text-[clamp(3rem,12vw,9rem)] leading-[0.85] font-bold tabular-nums">
          {String(count).padStart(3, "0")}
        </span>
      </div>
      <div
        className="bg-minium ease-site-out-quart absolute bottom-0 left-0 h-0.5 w-full origin-left transition-transform duration-[120ms]"
        style={{ transform: `scaleX(${count / 100})` }}
      />
    </div>
  );
}
