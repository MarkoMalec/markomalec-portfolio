"use client";

import { useCallback, useRef } from "react";
import { identity } from "~/data/site";
import RevealText from "~/components/RevealText";
import { useFitText } from "~/hooks/useFitText";
import { useStage } from "~/lib/stage";
import HeroFluid from "~/components/HeroFluid";

/**
 * The name is the architecture. Two lines at 15vw, the second pushed a
 * column right so the block never resolves into a symmetrical slab, and a
 * serif lead ranged right against it.
 *
 * `ready` gates the whole entrance so it starts the instant the preloader
 * curtain lifts — not on a timer that guesses. The eyebrow, lead and foot
 * ride CSS transitions off `.is-revealed`; the name is split into masked
 * lines by RevealText. Both read the same easing curve, so the two systems
 * arrive with one voice rather than two.
 */
export default function Hero() {
  const { ready, reduced } = useStage();
  const [line1, line2] = identity.nameLines;
  const state = ready ? "is-revealed" : "";
  const heroRef = useRef<HTMLElement | null>(null);

  // How much vertical room the name may take: the viewport, less everything
  // else in the hero. Measured from the siblings rather than the hero's own
  // height, because `min-height: 100svh` makes that number circular.
  const roomPx = useCallback(() => {
    // Phones may grow beyond one screen; legible display type comes first.
    if (window.matchMedia("(max-width: 47.99em)").matches) return 0;
    const hero = heroRef.current;
    const top = hero?.querySelector<HTMLElement>(".hero__top");
    if (!hero || !top) return 0;
    const gap = parseFloat(getComputedStyle(top).rowGap) || 0;
    let siblings = gap * Math.max(0, top.children.length - 1);
    for (const child of top.children) {
      if (!child.classList.contains("hero__name"))
        siblings += (child as HTMLElement).offsetHeight;
    }
    const foot =
      hero.querySelector<HTMLElement>(".hero__foot")?.offsetHeight ?? 0;
    const cs = getComputedStyle(hero);
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    return window.innerHeight - siblings - foot - pad - 12;
  }, []);

  const { ref: nameRef } = useFitText<HTMLHeadingElement>({
    target: 0.99,
    max: 3,
    roomPx,
  });

  return (
    <header
      className="px-gutter pb-s6 short-screen:pt-[calc(var(--nav-h)+var(--s-3))] relative grid min-h-[100svh] w-full grid-cols-[minmax(0,1fr)] grid-rows-[1fr_auto] pt-[calc(var(--nav-h)+var(--s-6))]"
      id="top"
      ref={heroRef}
    >
      <HeroFluid targetRef={heroRef} enabled={ready && !reduced} />
      <div
        className={`hero__top gap-s7 mobile:gap-s6 mobile:pb-s7 short-screen:gap-s5 flex flex-col justify-center ${state}`}
      >
        <p
          className={`gap-x-s4 gap-y-s3 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset before:bg-minium mobile:ml-0 mobile:gap-s3 mobile:tracking-[0.08em] mobile:before:w-6 mobile:before:flex-none ml-[clamp(0px,8.33vw,9rem)] flex [transform:translateY(28px)] flex-wrap items-center leading-none font-normal uppercase opacity-0 before:h-px before:w-[clamp(2rem,6vw,6rem)] before:origin-left before:content-[''] [&.is-revealed]:[transform:none] [&.is-revealed]:opacity-100 [&.is-revealed]:[transition:opacity_var(--dur-slow)_var(--ease-out-expo)_260ms,transform_var(--dur-slow)_var(--ease-out-expo)_260ms] ${state}`}
        >
          <span>{identity.role}</span>
          <span aria-hidden="true">/</span>
          <span>Since {identity.since}</span>
          <span aria-hidden="true">/</span>
          <span>
            Owner of{" "}
            <a
              className="text-ink hover:text-minium transition-colors duration-[var(--dur-base)]"
              href={identity.studio.href}
              target="_blank"
              rel="noreferrer"
              data-cursor="link"
            >
              {identity.studio.label} ↗
            </a>
          </span>
        </p>

        <h1
          className="hero__name leading-site-mega tracking-site-mega wdth-wide text-[calc(var(--fs-mega)*var(--fit,1))] font-bold uppercase [&>span]:block [&>span]:whitespace-nowrap"
          ref={nameRef}
        >
          <RevealText delay={0.28} data-fit-line>
            {line1}
          </RevealText>
          <RevealText
            className="ml-[clamp(0px,8.33vw,9rem)]"
            delay={0.43}
            data-fit-line
          >
            {line2}
          </RevealText>
        </h1>

        <p
          className={`text-site-lead text-secondary-ink [&>em]:font-site-accent [&>em]:text-minium short-screen:text-[clamp(1.05rem,1.5vw,1.35rem)] ml-auto max-w-[30ch] [transform:translateY(28px)] text-right leading-[1.3] opacity-0 [&.is-revealed]:[transform:none] [&.is-revealed]:opacity-100 [&.is-revealed]:[transition:opacity_var(--dur-slow)_var(--ease-out-expo)_160ms,transform_var(--dur-slow)_var(--ease-out-expo)_160ms] [&>em]:text-[1.18em] [&>em]:tracking-[-0.015em] [&>em]:italic ${state}`}
        >
          Interfaces that are fast, accessible and <em>quietly</em> exact.
        </p>
      </div>

      <div
        className={`hero__foot gap-s5 border-rule pt-s4 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset grid [transform:translateY(28px)] grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] items-end border-t leading-none font-normal uppercase opacity-0 [&.is-revealed]:[transform:none] [&.is-revealed]:opacity-100 [&.is-revealed]:[transition:opacity_var(--dur-slow)_var(--ease-out-expo)_960ms,transform_var(--dur-slow)_var(--ease-out-expo)_960ms] [&>*:last-child]:justify-self-end [&>*:last-child]:text-right ${state}`}
      >
        <span className="inline-flex items-center gap-[0.6rem]">
          <span
            className="bg-minium after:animate-status-pulse after:bg-minium relative size-[7px] flex-none rounded-full after:absolute after:inset-0 after:rounded-full after:content-['']"
            aria-hidden="true"
          />
          {identity.available}
        </span>
        <span className="justify-self-center" aria-hidden="true">
          Scroll ↓
        </span>
        <span>{identity.location}</span>
      </div>
    </header>
  );
}
