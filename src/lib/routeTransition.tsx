"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";

/**
 * The one thing a link needs from the shell: permission to postpone.
 *
 * `navigate` covers the screen first and pushes the route afterwards, so the
 * page a visitor is looking at is never torn out from under them mid-click.
 * Outside a provider it is null, and links fall back to ordinary navigation —
 * which is exactly right for a page rendered on its own.
 */
type Navigate = (href: string) => void;

const RouteTransitionContext = createContext<Navigate | null>(null);

export function RouteTransitionProvider({
  navigate,
  children,
}: {
  navigate: Navigate;
  children: ReactNode;
}) {
  return (
    <RouteTransitionContext.Provider value={navigate}>
      {children}
    </RouteTransitionContext.Provider>
  );
}

export function useRouteNavigate(): Navigate | null {
  return useContext(RouteTransitionContext);
}
