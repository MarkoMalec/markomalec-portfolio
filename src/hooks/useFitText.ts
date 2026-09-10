"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

type FitTextOptions = {
  target?: number;
  min?: number;
  max?: number;
  roomPx?: (() => number) | null;
  enabled?: boolean;
};

/**
 * Measure-and-fit for display type.
 *
 * A hand-tuned `clamp()` only fills the viewport for the exact typeface it
 * was tuned against — change the face, or lose it to a fallback, and the
 * headline either overflows or leaves a gap. This measures the rendered text
 * instead and solves for the multiplier that makes the widest line land on
 * `target` of its own available width.
 *
 * Each line is measured with a Range (the element is a block, so its own
 * width tells you nothing about the text inside it), and the smallest of the
 * per-line ratios wins so every line fits. It runs once fonts are ready and
 * again on resize — never mid-scroll — so it costs one layout, not a frame
 * budget, and produces no CLS because it settles behind the preloader.
 */
export function useFitText<
  T extends HTMLElement = HTMLElement,
  B extends HTMLElement = HTMLElement,
>({
  target = 0.98,
  min = 0.35,
  max = 2,
  roomPx = null,
  enabled = true,
}: FitTextOptions = {}) {
  const ref = useRef<T | null>(null);
  // Optional constraint box. A shrink-to-fit element (an inline-block link)
  // sizes itself to its own text, so it cannot tell you what it must fit
  // inside — point this at the block that sets the real limit.
  const boxRef = useRef<B | null>(null);

  const fit = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const lines = Array.from(
      el.querySelectorAll<HTMLElement>("[data-fit-line]"),
    );
    if (lines.length === 0) return;

    // Measure at the unscaled size, so the result never compounds.
    el.style.setProperty("--fit", "1");

    let ratio = Infinity;
    const range = document.createRange();
    for (const line of lines) {
      // An inline line — a RevealText host inside a heading — reports a
      // clientWidth of zero, so fall back to the block that contains it.
      const available = boxRef.current
        ? boxRef.current.clientWidth
        : line.clientWidth || (line.parentElement?.clientWidth ?? 0);
      range.selectNodeContents(line);
      const textWidth = range.getBoundingClientRect().width;
      if (!available || !textWidth) continue;
      ratio = Math.min(ratio, (available * target) / textWidth);
    }
    range.detach?.();

    // Width is not the only constraint: on a wide, short viewport a headline
    // that fills the line pushes everything under it past the fold. `roomPx`
    // reports how much vertical space is actually left once the rest of the
    // section has taken its share, so the cap adapts instead of guessing at a
    // fixed fraction of the viewport.
    if (typeof roomPx === "function") {
      const room = roomPx();
      const height = el.getBoundingClientRect().height;
      if (room > 0 && height > 0) ratio = Math.min(ratio, room / height);
    }

    if (!Number.isFinite(ratio)) ratio = 1;
    el.style.setProperty("--fit", String(Math.min(max, Math.max(min, ratio))));
  }, [target, min, max, roomPx]);

  useLayoutEffect(() => {
    if (!enabled) return undefined;
    fit();

    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };

    const ro = new ResizeObserver(schedule);
    if (ref.current) ro.observe(ref.current);
    window.addEventListener("resize", schedule);
    if (document.fonts) void document.fonts.ready.then(schedule);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [fit, enabled]);

  return { ref, boxRef, fit };
}
