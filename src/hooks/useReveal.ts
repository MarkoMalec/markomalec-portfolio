"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger, scheduleRefresh, EASE } from "~/lib/motion";

type RevealOptions = {
  scope: { current: HTMLElement | null };
  reduced: boolean;
  ready: boolean;
  routeKey: string;
};

/** Small, once-per-visit entrances for media and non-text blocks. Text owns
 * its reveal through components/RevealText.jsx, so this deliberately steps
 * around it rather than animating the same content a second time. */
export function useReveal({ scope, reduced, ready, routeKey }: RevealOptions) {
  const completed = useRef<{ routeKey: string; nodes: WeakSet<Element> }>({
    routeKey,
    nodes: new WeakSet(),
  });

  useLayoutEffect(() => {
    const root = scope.current;
    if (!root) return undefined;
    if (completed.current.routeKey !== routeKey) {
      completed.current = { routeKey, nodes: new WeakSet() };
    }

    const seen = completed.current.nodes;
    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (reduced) {
      nodes.forEach((node) => seen.add(node));
      return undefined;
    }
    if (!ready) return undefined;

    const animations = new Map<Element, gsap.core.Tween>();
    const context = gsap.context(() => {
      nodes.forEach((node) => {
        // Restored scroll positions and in-progress reading stay undisturbed.
        if (seen.has(node) || node.getBoundingClientRect().top < 0) return;
        // RevealText already choreographs this content.
        if (
          node.hasAttribute("data-reveal-text") ||
          node.querySelector("[data-reveal-text]")
        )
          return;

        const heading = node.matches("h2, h3, blockquote");
        const compact = window.matchMedia("(max-width: 47.99em)").matches;
        const tween = gsap.fromTo(
          node,
          { opacity: 0, y: heading ? (compact ? 16 : 22) : 12 },
          {
            opacity: 1,
            y: 0,
            duration: heading ? 0.85 : 0.7,
            ease: EASE.outQuart,
            delay: Math.min(Number(node.dataset.delay) || 0, 3) * 0.055,
            paused: true,
            clearProps: "opacity,transform",
            onComplete: () => seen.add(node),
          },
        );
        animations.set(node, tween);
        ScrollTrigger.create({
          trigger: node,
          animation: tween,
          start: "top 92%",
          end: "bottom top",
          toggleActions: "play none none none",
          once: true,
          fastScrollEnd: true,
        });
      });
    }, root);

    // Recalculate after fonts, fitted titles, images or route layout settle.
    // Transforms don't resize the content, so this never runs on each tick.
    let disposed = false;
    const refresh = () => {
      if (disposed) return;
      scheduleRefresh();
    };
    const resizeObserver = new ResizeObserver(refresh);
    resizeObserver.observe(root);
    void document.fonts?.ready.then(refresh);
    document.fonts?.addEventListener("loadingdone", refresh);
    refresh();

    // A keyboard jump must expose the focused link without waiting for motion.
    const onFocus = (event: FocusEvent) => {
      const node = (event.target as Element | null)?.closest("[data-reveal]");
      if (node) animations.get(node)?.progress(1);
    };
    root.addEventListener("focusin", onFocus);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      document.fonts?.removeEventListener("loadingdone", refresh);
      root.removeEventListener("focusin", onFocus);
      context.revert();
    };
  }, [scope, reduced, ready, routeKey]);
}
