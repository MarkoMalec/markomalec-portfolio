"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export const COVER_MS = 640;
export const REVEAL_MS = 780;

/** If a route never resolves, the curtain must not become a wall. */
const NAVIGATION_TIMEOUT_MS = 6000;

export type CurtainPhase = "idle" | "cover" | "reveal";

export type RouteCurtain = {
  phase: CurtainPhase;
  instant: boolean;
  ready: boolean;
  setReady: (ready: boolean) => void;
  /** Changes on every navigation, so reveals re-run on a page you return to. */
  routeKey: string;
  /** Where the curtain is headed — what it names while it covers. */
  destination: string;
  navigate: (href: string) => void;
};

type Options = {
  reduced: boolean;
  /** Runs while the screen is covered. Jump the scroll here, never in view. */
  onSwap: (hash: string) => void;
};

function splitHref(href: string) {
  const index = href.indexOf("#");
  if (index === -1) return { path: href, hash: "" };
  return { path: href.slice(0, index) || "/", hash: href.slice(index) };
}

/**
 * The page transition.
 *
 * The App Router swaps `children` the moment a navigation resolves, which
 * would tear the outgoing page away before the curtain had covered it. So the
 * click is intercepted instead: the curtain sweeps up over the page that is
 * still mounted, and only then is the navigation started. The route resolves
 * behind the cover, and the incoming page's own stagger runs as the curtain
 * sweeps off — the same choreography as first load, reused rather than
 * reimplemented.
 *
 * The curtain always travels upward: in from the bottom, out through the top,
 * which is the direction the preloader established. Returning it to its
 * waiting position afterwards has to be instant, or it would visibly slide
 * back down — hence `instant`, which kills the transition for one frame.
 *
 * A navigation this hook did not start — the back button, an external entry —
 * gets no curtain, because there is no moment left at which to raise one. It
 * still replays the page's reveals, so arriving always looks like arriving.
 */
export function useRouteCurtain({ reduced, onSwap }: Options): RouteCurtain {
  const pathname = usePathname();
  const router = useRouter();

  const [phase, setPhase] = useState<CurtainPhase>("idle");
  const [instant, setInstant] = useState(false);
  const [ready, setReady] = useState(false);
  const [destination, setDestination] = useState(pathname);
  const [routeSerial, setRouteSerial] = useState(0);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pending = useRef<{ path: string; hash: string } | null>(null);
  const settledPath = useRef(pathname);
  const phaseRef = useRef<CurtainPhase>("idle");
  const swap = useRef(onSwap);

  phaseRef.current = phase;
  swap.current = onSwap;

  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const after = useCallback((ms: number, run: () => void) => {
    timers.current.push(setTimeout(run, ms));
  }, []);

  /** Sweep the curtain off and hand the page back to its own choreography. */
  const reveal = useCallback(() => {
    clear();
    setPhase("reveal");
    setReady(true);
    after(REVEAL_MS + 40, () => {
      setInstant(true);
      setPhase("idle");
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setInstant(false)),
      );
    });
  }, [after, clear]);

  const navigate = useCallback(
    (href: string) => {
      const { path, hash } = splitHref(href);

      // Already here: there is no route to swap, only a place to scroll to.
      if (path === pathname) {
        swap.current(hash);
        return;
      }

      if (reduced) {
        // No curtain, but the scroll still has to land — Next is told not to
        // move it so that Lenis, where it is running, stays the only thing
        // that does.
        pending.current = { path, hash };
        setDestination(href);
        router.push(href, { scroll: false });
        return;
      }

      // A second click while the curtain is already working would restart the
      // choreography half way through its own timing.
      if (phaseRef.current === "cover") return;

      clear();
      pending.current = { path, hash };
      setDestination(href);
      setPhase("cover");

      after(COVER_MS, () => {
        // The incoming page must mount at rest; it is armed on the way out.
        setReady(false);
        router.push(href, { scroll: false });
        after(NAVIGATION_TIMEOUT_MS, () => {
          if (phaseRef.current !== "cover") return;
          pending.current = null;
          reveal();
        });
      });
    },
    [after, clear, pathname, reduced, reveal, router],
  );

  // Resolve the incoming anchor once its DOM — and its fitted type — exists.
  // This still runs under the curtain, before the new page paints.
  useLayoutEffect(() => {
    if (settledPath.current === pathname) return;
    settledPath.current = pathname;
    setRouteSerial((serial) => serial + 1);

    const intercepted = pending.current;
    pending.current = null;

    if (intercepted) {
      swap.current(intercepted.hash);
    } else {
      // Back, forward or a fresh entry: the browser owns the scroll position.
      setDestination(pathname);
    }

    if (reduced) {
      setReady(true);
      return;
    }

    if (phaseRef.current === "cover") {
      // One frame for the incoming page to settle, then release the curtain
      // and the page's stagger together.
      requestAnimationFrame(reveal);
      return;
    }

    // No curtain to lift — replay the reveals so arriving still reads as
    // arriving rather than as a page that was always there.
    setReady(false);
    requestAnimationFrame(() => setReady(true));
  }, [pathname, reduced, reveal]);

  useEffect(() => clear, [clear]);

  return {
    phase,
    instant,
    ready,
    setReady,
    routeKey: `${pathname}#${routeSerial}`,
    destination,
    navigate,
  };
}
