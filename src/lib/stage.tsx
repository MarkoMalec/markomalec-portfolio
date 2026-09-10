"use client";

import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import type Lenis from "lenis";

/**
 * When the page is allowed to move, and how.
 *
 * Three separate things used to answer that question — the preloader's
 * `ready`, the route curtain's `phase`, and a `reduced` flag threaded down
 * through every section that might animate. They were always the same three
 * facts, so they are published once, here, and read wherever they are needed
 * instead of being handed down through components that do not care.
 *
 * `ready` is the single moment the stage is uncovered: the preloader lifting
 * on first paint, or the curtain sweeping off after a route swap. Motion
 * waits for it; nothing else does.
 *
 * `routeKey` changes on every navigation. A reveal watches it so that
 * arriving on a page looks the same whether the words are new or you are
 * returning to ones you have already read.
 *
 * The scroll handles ride along for the same reason. Under the App Router a
 * page is a child of the layout, so the shell cannot hand them down as props
 * — a marquee that reads scroll velocity has to be able to ask for it.
 */

/** Live scroll read-out, written by Lenis inside its own rAF loop. */
export type ScrollState = {
  velocity: number;
  direction: number;
  progress: number;
  y: number;
};

/** Deliberately structural: the hooks that produce these are still plain JS. */
type Handle<T> = { current: T | null };

export type Stage = {
  ready: boolean;
  reduced: boolean;
  routeKey: string;
  lenisRef: Handle<Lenis>;
  scrollRef: { current: ScrollState };
  pageShellRef: Handle<HTMLDivElement>;
};

const StageContext = createContext<Stage | null>(null);

/** Used outside a provider — a test, a story, a page rendered on its own.
 *  Nothing is gating motion, so nothing waits for a gate that will not come. */
const UNGATED: Stage = {
  ready: true,
  reduced: false,
  routeKey: "standalone",
  lenisRef: { current: null },
  scrollRef: { current: { velocity: 0, direction: 1, progress: 0, y: 0 } },
  pageShellRef: { current: null },
};

type StageProviderProps = Omit<Stage, "routeKey"> & {
  routeKey: string;
  children: ReactNode;
};

export function StageProvider({
  ready,
  reduced,
  routeKey,
  lenisRef,
  scrollRef,
  pageShellRef,
  children,
}: StageProviderProps) {
  const value = useMemo<Stage>(
    // Reduced motion never waits: there is nothing to wait for.
    () => ({
      ready: ready || reduced,
      reduced,
      routeKey,
      lenisRef,
      scrollRef,
      pageShellRef,
    }),
    [ready, reduced, routeKey, lenisRef, scrollRef, pageShellRef],
  );
  return (
    <StageContext.Provider value={value}>{children}</StageContext.Provider>
  );
}

export function useStage(): Stage {
  return useContext(StageContext) ?? UNGATED;
}
