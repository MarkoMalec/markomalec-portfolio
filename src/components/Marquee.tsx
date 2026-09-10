"use client";

import { useEffect, useRef } from "react";

import { useStage } from "~/lib/stage";

// Spring used to smooth raw scroll velocity. Deliberately overdamped —
// damping > 2 * sqrt(stiffness) — so the smoothed value coasts to rest
// without ever crossing zero. An underdamped spring would overshoot, and
// that overshoot is what snaps a marquee back the other way just as the
// scroll settles.
const STIFFNESS = 400;
const DAMPING = 50;
const SUB_STEP = 1 / 240; // s — explicit Euler stays stable at this size

// Scroll velocity (px/s) mapped onto a boost factor, then capped: a
// trackpad flick can report absurd instantaneous values.
const VELOCITY_SCALE = 1 / 200;
const MAX_FACTOR = 8;

// Below this the reading is noise, not a decision — hold the last direction.
const FLIP_THRESHOLD = 0.02;

const clamp = (min: number, max: number, v: number) =>
  Math.min(max, Math.max(min, v));

// Fold a value back into [min, max) so the track loops without drifting.
const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

type MarqueeProps = {
  items: string[];
  speed?: number;
};

/**
 * A band that drifts on its own and reacts to scroll velocity: scroll down
 * and it accelerates, scroll up and it reverses. The motion is tied to the
 * user's own input, which is what stops it reading as decoration.
 */
export default function Marquee({ items, speed = 0.045 }: MarqueeProps) {
  const { reduced, scrollRef } = useStage();
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return undefined;

    // One copy's width — the distance after which the track repeats.
    let width = 0;
    const measure = () => {
      const copy = track.firstElementChild as HTMLElement | null;
      width = (copy ? copy.offsetWidth : 0) || track.scrollWidth / 2 || 0;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);

    // Lenis' smoothed position when it is running, the raw one otherwise.
    const readY = () => scrollRef?.current?.y ?? window.scrollY;

    let offset = 0;
    let lastY = readY();
    let smoothed = 0; // spring position: scroll velocity in px/s
    let springV = 0; // the spring's own velocity
    let direction = -1; // latched; -1 drifts left
    let last = performance.now();
    let frame = 0;

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = clamp(1, 48, now - last);
      last = now;
      const t = dt / 1000;

      // Raw velocity, differentiated from position rather than read off
      // Lenis, so it stays in px/s regardless of frame rate.
      const y = readY();
      const raw = (y - lastY) / t;
      lastY = y;

      // Integrate the spring in fixed sub-steps; a single 48ms step would
      // blow up at this damping.
      let remaining = t;
      while (remaining > 0) {
        const h = Math.min(SUB_STEP, remaining);
        springV += (STIFFNESS * (raw - smoothed) - DAMPING * springV) * h;
        smoothed += springV * h;
        remaining -= h;
      }

      const factor = clamp(-MAX_FACTOR, MAX_FACTOR, smoothed * VELOCITY_SCALE);

      // Direction is latched, not recomputed: it only turns on a decisive
      // reading and then holds, so easing out of a scroll leaves the band
      // travelling the way that scroll sent it.
      if (factor > FLIP_THRESHOLD) direction = -1;
      else if (factor < -FLIP_THRESHOLD) direction = 1;

      if (!width) return;

      // Idle drift, scaled by how hard the page is being scrolled.
      offset = wrap(
        -width,
        0,
        offset + direction * speed * dt * (1 + Math.abs(factor)),
      );
      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    };

    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [speed, reduced, scrollRef]);

  const group = (key: string) => (
    <div
      className="wdth-wide flex items-center gap-[clamp(1.5rem,4vw,3.5rem)] pr-[clamp(1.5rem,4vw,3.5rem)] text-[clamp(1.5rem,3.6vw,3.25rem)] leading-none font-bold tracking-[-0.03em] whitespace-nowrap uppercase"
      key={key}
    >
      {items.map((word, i) => (
        <span
          className="inline-flex items-center gap-[inherit]"
          key={`${key}-${i}`}
        >
          {word}
          <svg
            className="ml-[1em] h-auto w-[clamp(0.75rem,1.6vw,1.4rem)] flex-none opacity-80"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 2v20M2 12h20"
              stroke="currentColor"
              strokeWidth="2.4"
            />
          </svg>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="border-minium-deep bg-minium text-paper relative overflow-hidden border-y py-[clamp(0.6rem,1.5vw,1.1rem)] select-none"
      aria-hidden="true"
    >
      <div
        className="flex w-max will-change-transform motion-reduce:!transform-none"
        ref={trackRef}
      >
        {group("a")}
        {group("b")}
      </div>
    </div>
  );
}
