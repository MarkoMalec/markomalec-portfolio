"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";

import RevealText from "~/components/RevealText";
import { manifesto } from "~/data/site";
import { GSAPSplitText, gsap } from "~/lib/motion";

export default function Manifesto() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const note = section.querySelector("#manifesto-note");
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = new GSAPSplitText(note, {
          type: "words,chars",
          tag: "span",
          wordsClass: "precision-word",
          charsClass: "precision-char",
        });

        split.chars.forEach((character: Element) => {
          character.setAttribute("aria-hidden", "true");
        });

        gsap.set(split.chars, {
          autoAlpha: 0.1,
        });

        gsap.to(split.chars, {
          autoAlpha: 1,
          duration: 0.7,
          stagger: {
            each: 0.135,
            from: "start",
          },
          ease: "none",
          scrollTrigger: {
            trigger: note,
            start: "top bottom",
            end: "bottom 62%",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        });

        return () => {
          split.revert();
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(note, { color: "rgba(255, 255, 255, 1)" });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="py-section relative"
      aria-labelledby="manifesto-label"
    >
      <div className="px-gutter w-full">
        <div className="mb-s8 gap-s4 border-rule pb-s6 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset flex items-baseline border-b leading-none font-normal uppercase">
          <b className="text-minium font-normal">
            <RevealText>01</RevealText>
          </b>
          <span id="manifesto-label">
            <RevealText>Approach</RevealText>
          </span>
        </div>

        <div className="gap-y-s8 grid grid-cols-12 gap-x-[clamp(1rem,1.8vw,2rem)] [&>*]:min-w-0">
          <aside className="col-span-full lg:col-span-3">
            <ul className="font-site-mono text-site-micro tracking-site-caps wdth-reset leading-none font-normal uppercase">
              {manifesto.principles.map(([num, text], principleIndex) => (
                <li
                  className="gap-s3 border-rule py-s3 text-site-small text-secondary-ink grid grid-cols-[2.5rem_1fr] border-b leading-[1.45]"
                  key={num}
                >
                  <span className="text-minium">
                    <RevealText delay={principleIndex * 0.055}>
                      {num}
                    </RevealText>
                  </span>
                  <span className="tracking-normal normal-case">
                    <RevealText delay={principleIndex * 0.055}>
                      {text}
                    </RevealText>
                  </span>
                </li>
              ))}
            </ul>
          </aside>

          <div className="col-span-full lg:col-[5/span_8]">
            <h2 className="text-site-display leading-site-display tracking-site-display wdth-normal [&_em]:font-site-accent [&_em]:text-minium font-medium text-balance [&_.word-mask]:align-bottom [&_.word-mask]:[--mask-pad:0.16em] [&_em]:font-normal [&_em]:tracking-[-0.02em] [&_em]:italic">
              <div id="manifesto-note">
                I build the web the way it{" "}
                <em className="text-minium">should</em> feel — fast, quiet,
                exact.
              </div>
            </h2>
            <p className="mt-s7 text-site-body-lg leading-site-relaxed text-secondary-ink max-w-[var(--measure-wide)]">
              <RevealText>{manifesto.note}</RevealText>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
