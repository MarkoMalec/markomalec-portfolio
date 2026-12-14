"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import Curtain from "~/components/Curtain";
import Grain from "~/components/Grain";
import Nav from "~/components/Nav";
import Preloader from "~/components/Preloader";
import { projects } from "~/data/site";
import { useLenis } from "~/hooks/useLenis";
import { useReducedMotion } from "~/hooks/useReducedMotion";
import { useReveal } from "~/hooks/useReveal";
import { useRouteCurtain } from "~/hooks/useRouteCurtain";
import CursorProvider from "~/lib/cursorProvider";
import { RouteTransitionProvider } from "~/lib/routeTransition";
import { StageProvider } from "~/lib/stage";
import Footer from "~/sections/Footer";

/** What the curtain says while it is covering. */
function labelFor(href: string) {
  const path = href.split("#")[0] ?? "/";
  if (path === "/" || path === "") return "Index";
  if (path === "/work") return "Work";
  const slug = path.replace(/^\/work\//, "").replace(/\/$/, "");
  return (
    projects.find((project) => project.slug === slug)?.title ?? "Marko Malec"
  );
}

/** True only where a cursor can actually hover — settled after mount so the
 *  first client render matches the HTML the server produced. */
function usePointerFine() {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setFine(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return fine;
}

/**
 * Where an element sits in the document, read from layout rather than from a
 * rect. The page shell is still sliding back into place while the menu closes,
 * and a transform moves what `getBoundingClientRect` reports without moving
 * the layout the scroll position is measured against.
 */
function documentTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/**
 * Everything that outlives a route: smooth scroll, the grain, the preloader,
 * the curtain, the nav and the footer. It sits in the root layout, so a
 * navigation replaces only `children` — the scroll instance is never torn
 * down and rebuilt, and the nav never re-mounts mid-transition.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const { lenisRef, scrollRef } = useLenis(!reduced);
  const mainRef = useRef<HTMLElement | null>(null);
  const pageShellRef = useRef<HTMLDivElement | null>(null);
  const pointerFine = usePointerFine();

  // Jump the scroll while the screen is covered, never in view. A hash on the
  // incoming route (a nav link back to /#work) lands on its section instead
  // of the top.
  const onSwap = useCallback(
    (hash: string) => {
      const lenis = lenisRef.current;
      lenis?.resize();
      const target = hash ? document.querySelector<HTMLElement>(hash) : null;
      const y = target ? documentTop(target) : 0;

      // `force` because a link inside the open menu leaves Lenis stopped —
      // the page is locked behind the overlay — and the jump still has to
      // happen, under the curtain, before the menu has finished closing.
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    },
    [lenisRef],
  );

  const { phase, instant, ready, setReady, routeKey, destination, navigate } =
    useRouteCurtain({ reduced, onSwap });

  // Re-scan for reveals whenever the rendered route changes.
  useReveal({ scope: mainRef, reduced, ready, routeKey });

  const onLoaded = useCallback(() => setReady(true), [setReady]);

  return (
    <StageProvider
      ready={ready}
      reduced={reduced}
      routeKey={routeKey}
      lenisRef={lenisRef}
      scrollRef={scrollRef}
      pageShellRef={pageShellRef}
    >
      <RouteTransitionProvider navigate={navigate}>
        <CursorProvider enabled={pointerFine && !reduced}>
          <Analytics />
          <SpeedInsights />

          <a
            className="top-s4 left-s4 bg-ink font-site-mono text-site-micro tracking-site-caps text-paper wdth-reset fixed z-[200] [transform:translateY(calc(-100%_-_var(--s-6)))] px-[1.1rem] py-[0.7rem] leading-none font-normal uppercase [transition:transform_var(--dur-base)_var(--ease-out-expo)] focus-visible:[transform:translateY(0)]"
            href="#main-content"
          >
            Skip to content
          </a>

          <Preloader onDone={onLoaded} reduced={reduced} />
          <Grain />
          <Curtain
            phase={phase}
            instant={instant}
            label={labelFor(destination)}
          />

          <Nav />

          <div ref={pageShellRef} className="bg-paper relative">
            <main id="main-content" ref={mainRef}>
              {children}
            </main>
            <Footer />
          </div>
        </CursorProvider>
      </RouteTransitionProvider>
    </StageProvider>
  );
}
