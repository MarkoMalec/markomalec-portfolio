"use client";

import { useEffect, useState } from "react";

/** Single source of truth for the reduced-motion preference.
 *  Every animated system in the app asks this before doing anything.
 *
 *  It deliberately starts at `false` rather than reading the media query
 *  during render: the server has no preference to read, and a first client
 *  render that disagreed with the server's HTML would fail hydration. The
 *  real answer lands in the effect below, still before anything has moved. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return reduced;
}
