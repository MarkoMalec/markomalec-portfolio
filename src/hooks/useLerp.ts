"use client";

import { useEffect, useRef } from "react";

export type Point = { x: number; y: number };

/**
 * Lerped pointer follower. Writes transforms straight to the node inside a
 * rAF loop — never through React state, so it costs nothing per frame.
 * Returns a ref for the element and a ref holding the raw pointer position.
 */
export function useLerpFollow<T extends HTMLElement = HTMLDivElement>(
  factor = 0.14,
  enabled = true,
  map: ((point: Point) => Point) | null = null,
) {
  const elRef = useRef<T | null>(null);
  const target = useRef<Point>({ x: 0, y: 0 });
  const current = useRef<Point>({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return undefined;
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      const point = map
        ? map({ x: e.clientX, y: e.clientY })
        : { x: e.clientX, y: e.clientY };
      target.current.x = point.x;
      target.current.y = point.y;
    };

    const loop = () => {
      const c = current.current;
      const t = target.current;
      c.x += (t.x - c.x) * factor;
      c.y += (t.y - c.y) * factor;
      const el = elRef.current;
      if (el) {
        el.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0)`;
      }
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [factor, enabled, map]);

  return { elRef, target, current };
}
