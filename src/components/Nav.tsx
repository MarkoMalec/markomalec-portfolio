"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";

import TransitionLink from "~/components/TransitionLink";
import { identity, nav as navItems, social } from "~/data/site";
import { EASE, gsap } from "~/lib/motion";
import { useStage } from "~/lib/stage";

const secondaryLinks = social.filter((item) => item.label !== "Email");

type ScrollTarget = 0 | HTMLElement;

export default function Nav() {
  const { lenisRef, pageShellRef, ready, reduced, scrollRef } = useStage();
  const [hidden, setHidden] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMenuMounted, setIsMenuMounted] = useState(false);
  const [time, setTime] = useState("");
  const lastY = useRef(0);
  const menuOpenRef = useRef(false);
  const isAnimating = useRef(false);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const overlayContentRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const labelTrackRef = useRef<HTMLSpanElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const previousOverflow = useRef({ html: "", body: "" });
  const pathname = usePathname();
  const onHome = pathname === "/";

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: identity.timeZone,
        hour12: false,
      }).format(new Date());

    setTime(format());
    const id = window.setInterval(() => setTime(format()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (menuOpenRef.current) return;
      const y = scrollRef?.current?.y ?? window.scrollY;
      setHidden(y > lastY.current && y > 480);
      lastY.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollRef]);

  const lockPage = useCallback(
    (lock: boolean) => {
      const shell = pageShellRef?.current;

      if (lock) {
        previousOverflow.current = {
          html: document.documentElement.style.overflow,
          body: document.body.style.overflow,
        };
        document.documentElement.style.overflow = "hidden";
        document.body.style.overflow = "hidden";
        shell?.setAttribute("inert", "");
        lenisRef?.current?.stop();
        return;
      }

      document.documentElement.style.overflow = previousOverflow.current.html;
      document.body.style.overflow = previousOverflow.current.body;
      shell?.removeAttribute("inert");
      lenisRef?.current?.start();
    },
    [lenisRef, pageShellRef],
  );

  const getAnimatedElements = useCallback(() => {
    const overlay = overlayRef.current;
    return {
      copy: overlay
        ? gsap.utils.toArray<HTMLElement>("[data-menu-copy]", overlay)
        : [],
      lines: overlay
        ? gsap.utils.toArray<HTMLElement>("[data-menu-line]", overlay)
        : [],
      shell: pageShellRef?.current,
    };
  }, [pageShellRef]);

  const closeMenu = useCallback(
    (onComplete?: () => void, immediate = false) => {
      if (!menuOpenRef.current && !isAnimating.current) {
        onComplete?.();
        return;
      }

      timeline.current?.kill();
      menuOpenRef.current = false;
      isAnimating.current = !immediate;
      setIsMenuOpen(false);

      const { copy, lines, shell } = getAnimatedElements();
      const finish = () => {
        gsap.set(lines, { y: "-110%" });
        gsap.set(copy, { opacity: 1 });
        gsap.set(mediaRef.current, { opacity: 0 });
        if (shell) gsap.set(shell, { clearProps: "transform,willChange" });
        lockPage(false);
        setIsMenuMounted(false);
        isAnimating.current = false;
        onComplete?.();
      };

      if (immediate || reduced) {
        gsap.set(overlayRef.current, {
          clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
        });
        gsap.set(overlayContentRef.current, { yPercent: -50, y: 0 });
        gsap.set(labelTrackRef.current, { yPercent: 0 });
        finish();
        return;
      }

      timeline.current = gsap
        .timeline({ onComplete: finish })
        .to(shell, { y: "0svh", duration: 1, ease: EASE.inOutExpo })
        .to(
          overlayRef.current,
          {
            clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
            duration: 1,
            ease: EASE.inOutExpo,
          },
          "<",
        )
        .to(
          overlayContentRef.current,
          { yPercent: -50, y: 0, duration: 1, ease: EASE.inOutExpo },
          "<",
        )
        .to(
          labelTrackRef.current,
          { yPercent: 0, duration: 1, ease: EASE.inOutExpo },
          "<",
        )
        .to(copy, { opacity: 0.25, duration: 0.8, ease: EASE.inOutExpo }, "<");
    },
    [getAnimatedElements, lockPage, reduced],
  );

  const openMenu = useCallback(() => {
    if (menuOpenRef.current || isAnimating.current) return;

    timeline.current?.kill();
    menuOpenRef.current = true;
    isAnimating.current = true;
    setHidden(false);
    setIsMenuMounted(true);
    setIsMenuOpen(true);
    lockPage(true);

    const { lines, shell } = getAnimatedElements();
    if (shell) gsap.set(shell, { willChange: "transform" });

    const finish = () => {
      isAnimating.current = false;
      overlayRef.current?.querySelector("a")?.focus({ preventScroll: true });
    };

    if (reduced) {
      gsap.set(overlayRef.current, {
        clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      });
      gsap.set(overlayContentRef.current, { yPercent: 0, y: 0 });
      gsap.set(labelTrackRef.current, { yPercent: -50 });
      gsap.set(mediaRef.current, { opacity: 1 });
      gsap.set(lines, { y: "0%" });
      if (shell) gsap.set(shell, { y: "100svh" });
      finish();
      return;
    }

    timeline.current = gsap
      .timeline({ onComplete: finish })
      .to(
        labelTrackRef.current,
        { yPercent: -50, duration: 1, ease: EASE.inOutExpo },
        0,
      )
      .to(shell, { y: "100svh", duration: 1, ease: EASE.inOutExpo }, 0)
      .to(
        overlayRef.current,
        {
          clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
          duration: 1,
          ease: EASE.inOutExpo,
        },
        0,
      )
      .to(
        overlayContentRef.current,
        { yPercent: 0, y: 0, duration: 1, ease: EASE.inOutExpo },
        0,
      )
      .to(
        mediaRef.current,
        { opacity: 1, duration: 0.7, ease: EASE.outQuart },
        0.35,
      )
      .to(
        lines,
        { y: "0%", duration: 1.25, ease: EASE.inOutExpo, stagger: 0.045 },
        0.08,
      );
  }, [getAnimatedElements, lockPage, reduced]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menuOpenRef.current) return;
      closeMenu(() => toggleRef.current?.focus({ preventScroll: true }));
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeMenu]);

  useEffect(
    () => () => {
      timeline.current?.kill();
      if (menuOpenRef.current) lockPage(false);
    },
    [lockPage],
  );

  const scrollTo = useCallback(
    (target: ScrollTarget) => {
      const lenis = lenisRef?.current;
      if (lenis)
        lenis.scrollTo(target, {
          offset: target === 0 ? 0 : -8,
          duration: 1.4,
        });
      else if (target === 0) window.scrollTo({ top: 0, behavior: "auto" });
      else target.scrollIntoView({ behavior: "auto" });
    },
    [lenisRef],
  );

  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onHome) {
      if (menuOpenRef.current) closeMenu();
      return;
    }
    event.preventDefault();
    if (menuOpenRef.current) closeMenu(() => scrollTo(0));
    else scrollTo(0);
  };

  const handleSectionClick = (
    event: MouseEvent<HTMLAnchorElement>,
    hash: string,
  ) => {
    if (!onHome) {
      closeMenu();
      return;
    }
    const target = document.querySelector<HTMLElement>(hash);
    if (!target) return;
    event.preventDefault();
    closeMenu(() => scrollTo(target));
  };

  const toggleMenu = () => {
    if (isAnimating.current) return;
    if (menuOpenRef.current) closeMenu();
    else openMenu();
  };

  return (
    <nav className="pointer-events-none" aria-label="Primary">
      <div
        className="gap-s5 px-gutter pointer-events-auto fixed inset-x-0 top-0 z-[var(--z-nav)] flex h-[var(--nav-h)] [transform:translateY(28px)] items-center justify-between text-white opacity-0 mix-blend-difference [transition:transform_var(--dur-slow)_var(--ease-out-expo)] data-[hidden=true]:[transform:translateY(-105%)]"
        data-hidden={hidden && !isMenuOpen}
        style={
          ready
            ? {
                opacity: 1,
                transform: "none",
                transition:
                  "opacity 700ms cubic-bezier(0.16,1,0.3,1) 700ms, transform 700ms cubic-bezier(0.16,1,0.3,1) 700ms",
              }
            : undefined
        }
      >
        <TransitionLink
          className="font-site-display wdth-wide text-2xl leading-none font-extrabold tracking-[-0.02em] text-white"
          href="/"
          onClick={handleHomeClick}
          data-cursor="link"
          data-cursor-exclusion
        >
          MM
          <span aria-hidden="true" className="text-minium">
            .
          </span>
        </TransitionLink>

        <button
          ref={toggleRef}
          className="group gap-s3 font-site-mono text-site-micro tracking-site-caps wdth-reset relative flex items-center leading-none font-normal text-white uppercase"
          type="button"
          aria-controls="primary-menu"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          onClick={toggleMenu}
          data-cursor="link"
        >
          <span className="h-[1em] overflow-hidden" aria-hidden="true">
            <span
              ref={labelTrackRef}
              className="flex flex-col will-change-transform"
            >
              <span>Menu</span>
              <span>Close</span>
            </span>
          </span>
          <span
            className="relative"
            data-cursor-magnetic
            data-cursor-stick="#tasty-hamburger"
            data-cursor-exclusion
            data-cursor-size="48"
          >
            <span className="absolute top-1/2 left-1/2 h-[300px] w-[250px] -translate-x-1/2 -translate-y-1/2"></span>
            <span
              id="tasty-hamburger"
              className="ease-site-out-quart relative grid size-11 place-items-center transition-colors duration-[var(--dur-base)]"
            >
              <span
                className={`ease-site-in-out-expo absolute h-[2px] w-7 bg-current transition-transform duration-[750ms] ${isMenuOpen ? "translate-y-0 scale-x-105 rotate-45" : "-translate-y-[3px]"}`}
              />
              <span
                className={`ease-site-in-out-expo absolute h-[2px] w-7 bg-current transition-transform duration-[750ms] ${isMenuOpen ? "translate-y-0 scale-x-105 -rotate-45" : "translate-y-[3px]"}`}
              />
            </span>
          </span>
        </button>
      </div>

      <div
        id="primary-menu"
        ref={overlayRef}
        className={`bg-ink text-paper fixed inset-0 z-[calc(var(--z-nav)-1)] overflow-hidden will-change-[clip-path] [clip-path:polygon(0%_0%,100%_0%,100%_0%,0%_0%)] ${isMenuMounted ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!isMenuMounted}
        data-cursor-exclusion
      >
        <div
          ref={overlayContentRef}
          className="relative flex h-[100svh] w-full [transform:translateY(-50%)] will-change-transform"
        >
          <div
            ref={mediaRef}
            className="bg-ink pointer-events-none absolute inset-x-0 bottom-0 h-[82%] min-w-0 overflow-hidden opacity-0 lg:relative lg:inset-auto lg:h-auto lg:flex-[2]"
          >
            <Image
              className="h-full w-full object-cover object-bottom opacity-45 mix-blend-lighten sm:max-w-[40%] lg:max-w-full lg:object-center lg:opacity-70"
              src="/assets/nav/paper-fold.webp"
              alt=""
              width={1024}
              height={1536}
              sizes="(min-width: 62rem) 45vw, 100vw"
            />
            <div
              className="from-ink via-ink/10 to-ink/85 absolute inset-0 bg-linear-to-b via-45% lg:hidden"
              aria-hidden="true"
            />
          </div>

          <div className="px-gutter pb-s6 lg:px-s6 relative flex min-w-0 flex-[3] flex-col pt-[calc(var(--nav-h)+var(--s-7))] lg:pt-[calc(var(--nav-h)+var(--s-6))]">
            <div className="gap-s8 md:gap-s6 my-auto grid items-end md:grid-cols-[3fr_2fr]">
              <ul className="gap-s1 flex flex-col" data-menu-copy>
                {navItems.map((item) => (
                  <li className="overflow-hidden" key={item.href}>
                    <TransitionLink
                      className="group wdth-normal inline-flex text-[clamp(3.75rem,7vw,5.25rem)] leading-[0.98] font-medium tracking-[-0.045em]"
                      href={`/${item.href}`}
                      onClick={(event) => handleSectionClick(event, item.href)}
                      tabIndex={isMenuMounted ? 0 : -1}
                      data-cursor-size="78px"
                      data-cursor-exclusion
                      data-cursor-icon="arrow-up-right"
                      data-cursor-icon-size="48px"
                      data-cursor-icon-color="black"
                    >
                      <span
                        className="ease-site-out-quart group-hover:text-minium block [transform:translateY(-110%)] transition-colors duration-[var(--dur-base)] will-change-transform"
                        data-menu-line
                      >
                        {item.label}
                      </span>
                    </TransitionLink>
                  </li>
                ))}
              </ul>

              <ul
                className="gap-x-s5 gap-y-s3 font-site-mono text-site-micro tracking-site-caps text-inverse-secondary wdth-reset md:gap-s3 tablet-down:text-paper/80 flex flex-wrap leading-none font-normal uppercase md:flex-col"
                data-menu-copy
              >
                {secondaryLinks.map((item) => (
                  <li className="overflow-hidden" key={item.href}>
                    <a
                      className="group inline-flex"
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={isMenuMounted ? 0 : -1}
                      data-cursor="link"
                    >
                      <span
                        className="ease-site-out-quart group-hover:text-paper block [transform:translateY(-110%)] transition-colors duration-[var(--dur-base)] will-change-transform"
                        data-menu-line
                      >
                        {item.label} ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="gap-s4 border-inverse-rule pt-s4 font-site-mono text-site-micro tracking-site-caps text-inverse-secondary wdth-reset tablet-down:text-paper/80 grid grid-cols-2 border-t leading-[1.5] font-normal uppercase"
              data-menu-copy
            >
              <p className="overflow-hidden">
                <span
                  className="block [transform:translateY(-110%)] will-change-transform"
                  data-menu-line
                >
                  {identity.location.split(",")[0]} {time}
                </span>
              </p>
              <p className="overflow-hidden text-right tracking-normal normal-case">
                <a
                  className="ease-site-out-quart hover:text-paper inline-block [transform:translateY(-110%)] transition-colors duration-[var(--dur-base)] will-change-transform"
                  href={`mailto:${identity.email}`}
                  tabIndex={isMenuMounted ? 0 : -1}
                  data-menu-line
                  data-cursor-icon="mail"
                  data-cursor-size="48px"
                  data-cursor-icon-color="black"
                  data-cursor-exclusion
                >
                  {identity.email}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
