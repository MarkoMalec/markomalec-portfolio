import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText as GSAPSplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(ScrollTrigger, GSAPSplitText, CustomEase);

/**
 * One easing vocabulary for the whole site.
 *
 * These are the exact curves behind the --ease-* custom properties in
 * tokens.css, re-expressed as GSAP eases. A cubic-bezier(x1, y1, x2, y2) is
 * the path "M0,0 C x1,y1 x2,y2 1,1". Because both sides read from the same
 * numbers, a GSAP tween and a CSS transition on neighbouring elements — the
 * hero name and the eyebrow above it, say — move with identical character
 * instead of merely similar ones.
 */
CustomEase.create("out-expo", "M0,0 C0.16,1 0.3,1 1,1");
CustomEase.create("out-quart", "M0,0 C0.25,1 0.5,1 1,1");
CustomEase.create("out-quint", "M0,0 C0.22,1 0.36,1 1,1");
CustomEase.create("in-out-expo", "M0,0 C0.87,0 0.13,1 1,1");

export const EASE = {
  outExpo: "out-expo",
  outQuart: "out-quart",
  outQuint: "out-quint",
  inOutExpo: "in-out-expo",
};

/** Durations in seconds, mirroring --dur-* in tokens.css. */
export const DUR = {
  fast: 0.22,
  base: 0.42,
  slow: 0.72,
  reveal: 1.05,
};

// Lenis, the text reveals and ScrollTrigger share a clock, including after a
// dropped frame. Lenis drives lenis.raf from gsap.ticker in useLenis, so
// smoothing a lag here would desynchronise scroll position from the tweens
// keyed to it.
gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Coalesced ScrollTrigger.refresh().
 *
 * Fonts landing, a headline refitting, a route swapping and every split
 * running its own measurement all want the same recalculation, and several
 * of them fire in the same frame. Requesting it through here collapses that
 * burst into one refresh per frame — refresh() re-measures every trigger on
 * the page, so calling it once per caller is the difference between a free
 * operation and a jank spike.
 */
let refreshFrame = 0;
export function scheduleRefresh() {
  cancelAnimationFrame(refreshFrame);
  refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
}

export { gsap, ScrollTrigger, GSAPSplitText, CustomEase };
