"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { SplitText } from "gsap/SplitText";
import {
  gsap,
  ScrollTrigger,
  GSAPSplitText,
  scheduleRefresh,
  EASE,
  DUR,
} from "~/lib/motion";
import { useStage } from "~/lib/stage";

type RevealKind = "lines" | "words" | "chars";

type RevealVars = {
  delay: number;
  stagger: number | gsap.StaggerVars | undefined;
  duration: number | undefined;
  ease: string | gsap.EaseFunction;
  travel: number | undefined;
  start: string;
};

type RevealHandle = {
  tween: gsap.core.Tween | null;
  trigger: ScrollTrigger | null;
  armed: boolean;
  arm(): void;
  teardown(): void;
};

type RevealState = {
  markup: string;
  kind: RevealKind;
  routeKey: string;
  handle: RevealHandle | null;
};

type RevealTextProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  children?: ReactNode;
  /** Lines are the default; pass 'words' or 'chars' for deliberate effects. */
  by?: string;
  /** Seconds before the first cell moves. */
  delay?: number;
  /** Seconds between cells, or a GSAP stagger object for finer control. */
  stagger?: number | gsap.StaggerVars;
  duration?: number;
  ease?: string | gsap.EaseFunction;
  travel?: number;
  start?: string;
  className?: string;
};

/**
 * Masked text reveal.
 *
 * Write the text as children, exactly as you would write it inside the
 * heading itself:
 *
 *   <h2 className="statement">
 *     <RevealText by="words">
 *       I build the web the way it <em>should</em> feel — fast, quiet, exact.
 *     </RevealText>
 *   </h2>
 *
 * Nested markup is preserved. GSAP splits straight through an <em> or a
 * <span className="accent">, so those words keep their own colour and face
 * while riding the same stagger as the rest of the line.
 *
 * ── When it plays ────────────────────────────────────────────────────────
 * There is no `play` prop, because there was never more than one rule. Every
 * reveal waits for the same two things: the stage being uncovered — the
 * preloader on first paint, the curtain on every route change — and the text
 * being in view. A headline at the top of a freshly loaded page satisfies
 * both at once and runs immediately. One further down waits for the scroll.
 * A reload half way down the page animates what is on screen and leaves what
 * is above it at rest, because you are already reading that. Navigating away
 * and back replays it. Nothing to decide at the call site, and no arrival
 * route that behaves differently from the others.
 *
 * ── Who owns which DOM ───────────────────────────────────────────────────
 * React and GSAP cannot share a subtree. GSAP wraps every text node in two
 * spans, and React's next patch would go looking for a node that is no
 * longer where its fiber believes it is — the classic NotFoundError. So they
 * are given separate ground. React renders `children` into a *source* span
 * and may reconcile it as freely as it likes; the effect copies that markup
 * into a *stage* span built with plain DOM, which React has no fiber for and
 * will never touch, and GSAP carves that.
 *
 * The source is hidden only once a split has actually succeeded, so a throw,
 * an unregistered plugin or reduced motion all leave readable text on screen
 * rather than an empty box.
 */

/**
 * How far a cell sits below its mask before it rises, as a percentage of its
 * own height — yPercent measures against the cell, so 100 is exactly its own
 * height. It also has to clear the mask's descender padding, which is set in
 * em against a line-height below 1: the hero's 0.18em over a 0.78 leading is
 * another 23%, the statement's 0.16em over 0.92 is 17%. Anything less and the
 * top of a character shows through the padding before it starts to rise.
 */
const TRAVEL: Record<RevealKind, number> = {
  lines: 112,
  words: 124,
  chars: 128,
};

const STAGGER: Record<RevealKind, number | gsap.StaggerVars> = {
  lines: 0.11,
  words: { amount: 0.5, from: "start" },
  chars: 0.038,
};
const DURATION: Record<RevealKind, number> = {
  lines: 0.9,
  words: 0.9,
  chars: DUR.reveal,
};

const KINDS: Record<string, RevealKind> = {
  line: "lines",
  lines: "lines",
  word: "words",
  words: "words",
  char: "chars",
  chars: "chars",
  character: "chars",
  characters: "chars",
};

/**
 * Build the GSAP-owned half and return the handle the component holds.
 * Returns null if there was nothing to animate, having left the readable
 * source exactly as it found it.
 */
function attachTrigger(
  handle: RevealHandle,
  host: HTMLElement,
  vars: RevealVars,
) {
  handle.trigger?.kill();
  handle.trigger = null;
  if (!handle.armed || !handle.tween) return;

  // Text the reader has already scrolled past — a restored position, a back
  // navigation — is put at rest rather than replayed behind them.
  if (host.getBoundingClientRect().top < 0) {
    handle.tween.progress(1);
    return;
  }

  handle.trigger = ScrollTrigger.create({
    trigger: host,
    animation: handle.tween,
    start: vars.start,
    once: true,
    fastScrollEnd: true,
  });
}

function carve(
  host: HTMLElement,
  source: HTMLElement,
  markup: string,
  kind: RevealKind,
  vars: RevealVars,
): RevealHandle | null {
  // Interactive controls must remain the real, visible DOM. Cloning them
  // into an aria-hidden animation stage would create hidden focus targets.
  if (source.querySelector("a, button, input, select, textarea, [tabindex]"))
    return null;

  const stage = document.createElement("span");
  stage.setAttribute("data-reveal-stage", "");
  // Every cell is inside this, so hiding it once is the whole a11y story.
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML = markup;
  host.appendChild(stage);

  let split = null as SplitText | null;
  let context: gsap.Context | null = null;
  const handle: RevealHandle = {
    tween: null,
    trigger: null,
    armed: false,
    arm() {
      if (this.armed) return;
      this.armed = true;
      attachTrigger(this, host, vars);
    },
    teardown() {
      this.trigger?.kill();
      context?.revert();
      split?.revert();
      stage.remove();
      source.removeAttribute("data-accessible-only");
    },
  };

  try {
    context = gsap.context(() => {
      split = GSAPSplitText.create(stage, {
        type: kind,
        tag: "span",
        mask: kind, // wraps every cell in a clipping <span>
        linesClass: "line",
        charsClass: "char",
        wordsClass: "word",
        aria: "none", // handled on the host instead — see below
        // Line boundaries depend on the rendered width and loaded fonts.
        // SplitText rebuilds only line-based instances when either changes.
        autoSplit: kind === "lines",
        // eslint-disable-next-line @typescript-eslint/no-misused-promises
        onSplit(self: SplitText) {
          const cells = self[kind];
          if (!cells.length) return null;

          handle.trigger?.kill();
          handle.trigger = null;
          handle.tween = gsap.fromTo(
            cells,
            { yPercent: vars.travel ?? TRAVEL[kind] },
            {
              yPercent: 0,
              duration: vars.duration ?? DURATION[kind],
              ease: vars.ease,
              stagger: vars.stagger ?? STAGGER[kind],
              delay: vars.delay,
              paused: true,
              force3D: true,
              // Hand the cells back to the stylesheet once they have arrived,
              // so none carries a stale transform into a resize or a refit.
              clearProps: "transform",
            },
          );
          attachTrigger(handle, host, vars);
          scheduleRefresh();
          return handle.tween;
        },
      });
    }, stage);
  } catch {
    handle.tween = null;
  }

  if (!handle.tween) {
    context?.revert();
    split?.revert();
    stage.remove();
    return null;
  }

  // Only now, with something to look at, is it safe to take the plain copy
  // off screen.
  // Keep the unsplit source in the accessibility tree while taking it out of
  // the visual layout. The animated copy is aria-hidden, so readers hear the
  // same natural text without prohibited aria-label attributes on spans.
  source.setAttribute("data-accessible-only", "");

  return handle;
}

export default function RevealText({
  children,
  by = "lines",
  delay = 0,
  stagger,
  duration,
  ease = EASE.outExpo,
  travel,
  start = "top 88%",
  className = "",
  ...rest
}: RevealTextProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const sourceRef = useRef<HTMLSpanElement | null>(null);
  const stateRef = useRef<RevealState | null>(null);

  const { ready, reduced, routeKey } = useStage();
  const kind = KINDS[by] ?? "lines";

  // Tuning is read at carve time and never depended on. An inline object for
  // `stagger` is a new reference every render; through a ref it cannot
  // provoke a re-split, which would restart the animation mid-flight.
  const vars = useRef<RevealVars>({
    delay,
    stagger,
    duration,
    ease,
    travel,
    start,
  });
  vars.current = { delay, stagger, duration, ease, travel, start };

  // Deliberately dependency-free. What decides whether to re-carve is the
  // markup React has just committed — a fact about the DOM, which a
  // serialised `children` key can only ever approximate and which an inline
  // JSX child (a new object every render) would defeat. Comparing two strings
  // costs nothing and every path through here converges: unchanged markup
  // returns at the first branch, an armed reveal at the second.
  useLayoutEffect(() => {
    const host = hostRef.current;
    const source = sourceRef.current;
    if (!host || !source) return;

    const markup = reduced ? "" : source.innerHTML.trim();
    const previous = stateRef.current;
    const stale =
      previous?.markup !== markup ||
      previous?.kind !== kind ||
      previous?.routeKey !== routeKey;

    if (stale) {
      previous?.handle?.teardown();
      const handle = markup
        ? carve(host, source, markup, kind, vars.current)
        : null;
      stateRef.current = { markup, kind, routeKey, handle };
    }

    const handle = stateRef.current?.handle;
    if (!handle || handle.armed || !ready) return;
    handle.arm();
  });

  useEffect(
    () => () => {
      stateRef.current?.handle?.teardown();
      stateRef.current = null;
    },
    [],
  );

  return (
    <span
      className={className || undefined}
      ref={hostRef}
      data-reveal-text={kind}
      {...rest}
    >
      <span ref={sourceRef} data-reveal-source>
        {children}
      </span>
    </span>
  );
}
