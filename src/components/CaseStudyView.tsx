"use client";

import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useLayoutEffect } from "react";
import type { CSSProperties } from "react";

import PigmentField from "~/components/PigmentField";
import Poster from "~/components/Poster";
import RevealText from "~/components/RevealText";
import TransitionLink from "~/components/TransitionLink";
import { projects } from "~/data/site";
import type { ProjectImage as ProjectImageData } from "~/data/site";
import { useFitText } from "~/hooks/useFitText";
import { gsap } from "~/lib/motion";
import { useStage } from "~/lib/stage";

/* ============================================================
   CASE STUDY
   Opens on a sculptural ribbon engraved in the project's colour,
   beneath the title, then runs as an editorial
   piece: narrative sections in an asymmetric grid, pull quotes
   in the serif italic, a results band, and a next-project row
   that hands you straight back into the transition.
   ============================================================ */

type ProjectImageProps = {
  image: ProjectImageData;
  className?: string;
  style?: CSSProperties;
  sizes?: string;
};

function ProjectImage({
  image,
  className = "",
  style,
  sizes = "100vw",
}: ProjectImageProps) {
  return (
    <Image
      className={className}
      style={style}
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
    />
  );
}

/** Two columns from the `lg` breakpoint up, one below it. */
const PAIR_SIZES = "(min-width: 62rem) 50vw, 100vw";
/** Three phone screenshots inside a 62rem measure. */
const SCREEN_SIZES = "(min-width: 62rem) 20rem, 32vw";

export default function CaseStudyView({ slug }: { slug: string }) {
  const { ready, reduced } = useStage();
  const project = projects.find((p) => p.slug === slug);
  const { ref: titleRef, fit: fitTitle } = useFitText<HTMLHeadingElement>({
    target: 0.98,
    max: 2.2,
  });

  useLayoutEffect(() => {
    fitTitle();
  }, [project?.title, fitTitle]);

  useGSAP(
    () => {
      if (!ready) return;

      gsap.fromTo(
        ".color-circle",
        {
          scale: 0,
        },
        {
          scale: 1,
          stagger: 0.1,
          duration: 1,
          ease: "elastic.out(1, 0.5)",
          scrollTrigger: {
            trigger: ".color-circles",
            start: "top 80%",
          },
        },
      );
    },
    { dependencies: [ready] },
  );

  // The route only renders known slugs; this is the guard for a stale import.
  if (!project) return null;

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length]!;
  const cs = project.caseStudy;
  const state = ready ? "is-revealed" : "";

  return (
    <article>
      <header className="border-rule mobile:min-h-[74svh] relative flex min-h-[88svh] overflow-hidden border-b">
        <div className="gap-s6 px-gutter mobile:gap-s5 relative z-1 grid w-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)_auto] pt-[calc(var(--nav-h)+var(--s-5))]">
          <div
            className={`[transform:translateY(28px)] opacity-0 [&.is-revealed]:[transform:none] [&.is-revealed]:opacity-100 [&.is-revealed]:[transition:opacity_var(--dur-slow)_var(--ease-out-expo)_120ms,transform_var(--dur-slow)_var(--ease-out-expo)_120ms] ${state}`}
          >
            <TransitionLink
              className="group font-site-mono text-site-micro tracking-site-caps text-secondary-ink wdth-reset ease-site-out-quart hover:text-minium inline-flex items-center gap-[0.6rem] leading-none font-normal uppercase transition-colors duration-[var(--dur-base)]"
              href="/#work"
              data-cursor="link"
            >
              <span
                className="ease-site-out-expo transition-transform duration-[var(--dur-base)] group-hover:-translate-x-1"
                aria-hidden="true"
              >
                ←
              </span>{" "}
              Selected work
            </TransitionLink>
          </div>

          <h1
            className="tracking-site-mega text-ink wdth-wide mobile:text-[calc(clamp(3.25rem,14vw,6.75rem)*var(--fit,1))] mobile:leading-[0.94] mobile:[&>span]:whitespace-normal mobile:[&>span]:[overflow-wrap:anywhere] mt-[clamp(1rem,3vh,2.5rem)] min-w-0 text-[calc(clamp(2.5rem,12vw,11rem)*var(--fit,1))] leading-[0.86] font-bold uppercase [&>span]:block [&>span]:whitespace-nowrap"
            ref={titleRef}
          >
            <RevealText delay={0.55} data-fit-line>
              {project.title}
            </RevealText>
          </h1>

          <PigmentField
            tint={project.tint}
            reduced={reduced}
            variant={index}
            index={project.index}
          />

          <div
            className={`-mx-gutter gap-s4 border-rule-strong bg-paper px-gutter pt-s4 pb-s5 font-site-mono text-site-micro tracking-site-caps text-secondary-ink wdth-reset flex [transform:translateY(28px)] flex-wrap justify-between border-t leading-none font-normal uppercase opacity-0 [&.is-revealed]:[transform:none] [&.is-revealed]:opacity-100 [&.is-revealed]:[transition:opacity_var(--dur-slow)_var(--ease-out-expo)_380ms,transform_var(--dur-slow)_var(--ease-out-expo)_380ms] ${state}`}
          >
            <span>
              <b className="text-minium font-normal">{project.index}</b>{" "}
              {project.discipline}
            </span>
            <span>{project.role}</span>
            <span>{project.year}</span>
          </div>
        </div>
      </header>

      <div className="px-gutter pt-s8 pb-section relative w-full">
        <p className="mb-s8 text-site-lead max-w-[24ch] leading-[1.34] tracking-[-0.02em] lg:ml-[33.33%] lg:max-w-[30ch]">
          <RevealText>{cs.lead}</RevealText>
        </p>

        <dl className="mb-s10 border-rule-strong font-site-mono text-site-micro tracking-site-caps wdth-reset lg:gap-x-s8 grid gap-0 border-t leading-none font-normal uppercase lg:grid-cols-2">
          {cs.meta.map(([term, value]) => (
            <div
              className="gap-s4 border-rule py-s4 mobile:grid-cols-[4.5rem_minmax(0,1fr)] grid grid-cols-[7rem_1fr] items-baseline border-b"
              key={term}
            >
              <dt className="text-tertiary-ink">
                <RevealText delay={0.055}>{term}</RevealText>
              </dt>
              <dd className="text-site-small mobile:leading-[1.5] mobile:[overflow-wrap:anywhere] leading-none tracking-normal normal-case">
                <RevealText delay={0.055}>
                  {typeof value === "object" ? (
                    <a
                      className="ease-site-out-quart hover:text-minium focus-visible:text-minium border-b border-current transition-colors duration-[var(--dur-base)]"
                      href={value.href}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="link"
                    >
                      {value.label}
                    </a>
                  ) : (
                    value
                  )}
                </RevealText>
              </dd>
            </div>
          ))}
          <div className="gap-s4 border-rule py-s4 mobile:grid-cols-[4.5rem_minmax(0,1fr)] grid grid-cols-[7rem_1fr] items-baseline border-b">
            <dt className="text-tertiary-ink">
              <RevealText delay={0.055}>Stack</RevealText>
            </dt>
            <dd className="text-site-small mobile:leading-[1.5] mobile:[overflow-wrap:anywhere] leading-none tracking-normal normal-case">
              <span className="gap-s2 flex flex-wrap">
                {project.stack.map((tech) => (
                  <span
                    className="border-rule-strong text-secondary-ink border px-[0.6rem] py-[0.35rem]"
                    key={tech}
                  >
                    <RevealText delay={0.055}>{tech}</RevealText>
                  </span>
                ))}
              </span>
            </dd>
          </div>
        </dl>

        {cs.sections.map((block, i) => {
          if (block.kind === "quote") {
            return (
              <blockquote
                className="mb-s9 border-rule py-s7 [&_p]:font-site-accent mobile:[&_p]:text-[clamp(2.125rem,7vw,3rem)] [&_cite]:mt-s5 [&_cite]:text-tertiary-ink border-y [&_cite]:block [&_cite]:not-italic lg:[&_cite]:ml-[25%] [&_p]:max-w-[22ch] [&_p]:text-[clamp(1.6rem,4vw,3.4rem)] [&_p]:leading-[1.14] [&_p]:tracking-[-0.02em] [&_p]:text-balance [&_p]:italic lg:[&_p]:ml-[25%]"
                key={`q${i}`}
              >
                <p>
                  <RevealText>&ldquo;{block.text}&rdquo;</RevealText>
                </p>
                <cite className="font-site-mono text-site-micro tracking-site-caps wdth-reset leading-none font-normal uppercase">
                  <RevealText delay={0.055}>{block.attrib}</RevealText>
                </cite>
              </blockquote>
            );
          }

          if (block.kind === "mediaGroup") {
            return (
              <figure
                className="mb-s9"
                data-tone={block.tone ?? "paper"}
                data-reveal
                key={`g${i}`}
              >
                <div className="gap-s4 grid lg:grid-cols-2">
                  {block.images.map((item) => (
                    <div
                      className="border-rule bg-paper-raised overflow-hidden border"
                      style={{ aspectRatio: item.aspect ?? "16 / 9" }}
                      key={item.src}
                    >
                      <ProjectImage
                        image={item}
                        className={`block h-full w-full ${item.fit === "contain" ? "object-contain" : "object-cover"}`}
                        sizes={PAIR_SIZES}
                      />
                    </div>
                  ))}
                </div>
                <figcaption className="mt-s3 font-site-mono text-site-micro text-tertiary-ink wdth-reset leading-none font-normal tracking-[0.06em] normal-case">
                  {block.caption}
                </figcaption>
              </figure>
            );
          }

          if (block.kind === "palette") {
            return (
              <section
                className="mb-s9 gap-s5 lg:gap-s8 grid lg:grid-cols-[3fr_8fr] lg:items-start"
                key={`p${i}`}
              >
                <div className="border-minium font-site-mono text-site-micro tracking-site-caps text-minium wdth-reset relative border-t pt-[0.6em] leading-none font-normal uppercase">
                  <RevealText>{block.label}</RevealText>
                </div>
                <div>
                  <h2 className="mb-s5 tracking-site-title mobile:text-[clamp(2rem,7vw,3rem)] max-w-[20ch] text-[clamp(1.65rem,3.4vw,3rem)] leading-[1.06] font-semibold text-balance">
                    <RevealText by="words">{block.title}</RevealText>
                  </h2>
                  <p className="text-site-body-lg leading-site-relaxed text-secondary-ink max-w-[var(--measure-wide)]">
                    <RevealText delay={0.055}>{block.body}</RevealText>
                  </p>

                  <div
                    className="color-circles my-s7 py-s4 isolate flex items-center"
                    aria-hidden="true"
                    data-reveal
                  >
                    {block.colors.map((color) => (
                      <span
                        className={`color-circle border-paper aspect-square flex-none rounded-full border-[3px] first:ml-0 ${
                          block.colors.length > 5
                            ? "mobile:-ml-[4vw] mobile:w-[18vw] -ml-[clamp(0.65rem,3vw,2rem)] w-[clamp(3.75rem,11vw,9rem)]"
                            : "mobile:-ml-[8vw] mobile:w-[24vw] -ml-[clamp(1rem,2.5vw,2.7rem)] w-[clamp(4.5rem,12vw,11rem)]"
                        }`}
                        style={{ backgroundColor: color.hex }}
                        key={color.hex}
                      />
                    ))}
                  </div>

                  <ul className="border-rule-strong grid border-t">
                    {block.colors.map((color) => (
                      <li
                        className="gap-s3 border-rule py-s4 mobile:grid-cols-[1.25rem_minmax(0,1fr)] mobile:[&>p]:col-start-2 grid grid-cols-[1.5rem_minmax(8rem,0.75fr)_minmax(0,1.25fr)] items-center border-b"
                        key={color.hex}
                      >
                        <span
                          className="border-rule-strong aspect-square w-4 rounded-full border"
                          style={{ backgroundColor: color.hex }}
                          aria-hidden="true"
                        />
                        <span>
                          <b className="text-site-body block font-semibold">
                            <RevealText>{color.name}</RevealText>
                          </b>
                          <small className="font-site-mono tracking-site-caps text-tertiary-ink wdth-reset mt-[0.2rem] block text-xs leading-none font-normal uppercase">
                            <RevealText>{color.hex}</RevealText>
                          </small>
                        </span>
                        <p className="text-site-body text-secondary-ink leading-[1.45]">
                          <RevealText>{color.role}</RevealText>
                        </p>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-s4 font-site-mono text-tertiary-ink wdth-reset max-w-[72ch] text-xs leading-[1.65] font-normal tracking-[0.04em] normal-case">
                    <RevealText>{block.note}</RevealText>
                  </p>
                </div>
              </section>
            );
          }

          if (block.kind === "typography") {
            return (
              <section
                className="mb-s9 gap-s5 lg:gap-s8 grid lg:grid-cols-[3fr_8fr] lg:items-start"
                key={`t${i}`}
              >
                <div className="border-minium font-site-mono text-site-micro tracking-site-caps text-minium wdth-reset relative border-t pt-[0.6em] leading-none font-normal uppercase">
                  <RevealText>{block.label}</RevealText>
                </div>
                <div>
                  <h2 className="mb-s5 tracking-site-title mobile:text-[clamp(2rem,7vw,3rem)] max-w-[20ch] text-[clamp(1.65rem,3.4vw,3rem)] leading-[1.06] font-semibold text-balance">
                    <RevealText by="words">{block.title}</RevealText>
                  </h2>
                  <p className="text-site-body-lg leading-site-relaxed text-secondary-ink max-w-[var(--measure-wide)]">
                    <RevealText delay={0.055}>{block.body}</RevealText>
                  </p>
                  <div className="mt-s7 border-rule-strong border-t">
                    {block.fonts.map((font, fontIndex) => (
                      <article
                        className="group border-rule py-s5 border-b"
                        data-voice={font.voice}
                        key={font.name}
                      >
                        <div className="gap-s4 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset flex justify-between leading-none font-normal uppercase">
                          <span>
                            <RevealText delay={(fontIndex + 1) * 0.055}>
                              {font.name}
                            </RevealText>
                          </span>
                          <span>
                            <RevealText delay={(fontIndex + 1) * 0.055}>
                              {font.styles}
                            </RevealText>
                          </span>
                        </div>
                        <div className="mt-s6 mb-s4 text-ink group-data-[voice=display]:font-site-display group-data-[voice=body]:font-site-display group-data-[voice=utility]:font-system group-data-[voice=editorial]:font-site-accent group-data-[voice=interface]:font-site-display group-data-[voice=body]:max-w-[18ch] group-data-[voice=body]:text-[clamp(1.8rem,3.8vw,3.5rem)] group-data-[voice=body]:leading-[1.05] group-data-[voice=body]:font-normal group-data-[voice=body]:tracking-[-0.035em] group-data-[voice=body]:[font-variation-settings:'wdth'_94] group-data-[voice=display]:text-[clamp(2.8rem,7.4vw,7rem)] group-data-[voice=display]:leading-[0.8] group-data-[voice=display]:font-bold group-data-[voice=display]:tracking-[-0.045em] group-data-[voice=display]:uppercase group-data-[voice=display]:[font-variation-settings:'wdth'_82] group-data-[voice=editorial]:max-w-[15ch] group-data-[voice=editorial]:text-[clamp(2.6rem,6.4vw,6rem)] group-data-[voice=editorial]:leading-[0.92] group-data-[voice=editorial]:tracking-[-0.035em] group-data-[voice=editorial]:italic group-data-[voice=interface]:text-[clamp(1.2rem,2.4vw,2rem)] group-data-[voice=interface]:leading-[1.3] group-data-[voice=interface]:font-semibold group-data-[voice=interface]:tracking-[0.08em] group-data-[voice=interface]:uppercase group-data-[voice=interface]:[font-variation-settings:'wdth'_96] group-data-[voice=utility]:text-[clamp(1.25rem,2.4vw,2rem)] group-data-[voice=utility]:font-bold group-data-[voice=utility]:tracking-[-0.025em]">
                          <RevealText delay={(fontIndex + 1) * 0.055}>
                            {font.sample}
                          </RevealText>
                        </div>
                        <p className="text-site-body text-secondary-ink max-w-[var(--measure)] leading-[1.55]">
                          <RevealText delay={(fontIndex + 1) * 0.055}>
                            {font.role}
                          </RevealText>
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (block.kind === "mobileShowcase") {
            return (
              <section
                className="mb-s9 mobile:-mx-gutter overflow-hidden p-[clamp(1.25rem,4vw,4rem)]"
                style={{
                  backgroundColor: block.background ?? "#383e32",
                  color: block.text ?? "#e1c7ac",
                }}
                key={`m${i}`}
              >
                <header
                  className="gap-s5 pt-s3 lg:gap-s8 grid border-t lg:grid-cols-[3fr_8fr]"
                  style={{
                    borderColor: `color-mix(in srgb, ${block.text ?? "#e1c7ac"} 34%, transparent)`,
                  }}
                >
                  <span
                    className="font-site-mono text-site-micro tracking-site-caps wdth-reset leading-none font-normal uppercase"
                    style={{
                      color: `color-mix(in srgb, ${block.text ?? "#e1c7ac"} 78%, transparent)`,
                    }}
                  >
                    <RevealText>{block.label}</RevealText>
                  </span>
                  <div>
                    <h2 className="tracking-site-title wdth-wide max-w-[14ch] text-[clamp(2.25rem,5.5vw,5.5rem)] leading-[0.94] font-bold uppercase">
                      <RevealText>{block.title}</RevealText>
                    </h2>
                    <p
                      className="mt-s4 text-site-body max-w-[var(--measure-wide)] leading-[1.6]"
                      style={{
                        color: `color-mix(in srgb, ${block.text ?? "#e1c7ac"} 82%, transparent)`,
                      }}
                    >
                      <RevealText delay={0.055}>{block.caption}</RevealText>
                    </p>
                  </div>
                </header>
                <div
                  className="mt-s8 mx-auto grid max-w-[62rem] grid-cols-3 items-start gap-[clamp(0.65rem,2.2vw,2rem)]"
                  data-reveal
                >
                  {block.images.map((item, imageIndex) => (
                    <ProjectImage
                      image={item}
                      className={`shadow-mobile block h-auto w-full border ${imageIndex === 1 ? "lg:mt-s7" : ""}`}
                      style={{
                        borderColor: `color-mix(in srgb, ${block.text ?? "#e1c7ac"} 25%, transparent)`,
                      }}
                      sizes={SCREEN_SIZES}
                      key={item.src}
                    />
                  ))}
                </div>
              </section>
            );
          }

          if (block.kind === "figure") {
            return (
              <figure className="mb-s9" data-reveal key={`f${i}`}>
                <div
                  className="border-rule bg-paper-raised overflow-hidden border"
                  style={{ aspectRatio: block.aspect ?? "16 / 9" }}
                >
                  {block.src ? (
                    <ProjectImage
                      image={block}
                      className="block h-full w-full object-cover"
                    />
                  ) : (
                    <Poster
                      tint={project.tint}
                      index={project.index}
                      title={block.caption}
                      variant={block.variant}
                    />
                  )}
                </div>
                <figcaption className="mt-s3 font-site-mono text-site-micro text-tertiary-ink wdth-reset leading-none font-normal tracking-[0.06em] normal-case">
                  {block.caption}
                </figcaption>
              </figure>
            );
          }

          return (
            <section
              className="mb-s9 gap-s5 lg:gap-s8 grid lg:grid-cols-[3fr_8fr] lg:items-start"
              key={`s${i}`}
            >
              <div className="border-minium font-site-mono text-site-micro tracking-site-caps text-minium wdth-reset relative border-t pt-[0.6em] leading-none font-normal uppercase">
                <RevealText>{block.label}</RevealText>
              </div>
              <div className="[&>p]:text-site-body-lg [&>p]:leading-site-relaxed [&>p]:text-secondary-ink [&>p+p]:mt-s5 [&>p]:max-w-[var(--measure-wide)]">
                <h2 className="mb-s5 tracking-site-title mobile:text-[clamp(2rem,7vw,3rem)] max-w-[20ch] text-[clamp(1.65rem,3.4vw,3rem)] leading-[1.06] font-semibold text-balance">
                  <RevealText by="words">{block.title}</RevealText>
                </h2>
                {block.body.map((para, pi) => (
                  <p key={pi}>
                    <RevealText delay={(pi + 1) * 0.055}>{para}</RevealText>
                  </p>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="bg-minium py-s8 text-paper" aria-label="Results">
        <div className="px-gutter w-full">
          <div className="gap-s6 grid auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))]">
            {cs.results.map(([label, value]) => (
              <div className="gap-s3 flex flex-col justify-between" key={label}>
                <div className="wdth-wide text-[clamp(1.85rem,2.6vw,3.25rem)] leading-none font-bold tracking-[-0.035em] text-balance tabular-nums">
                  <RevealText>{value}</RevealText>
                </div>
                <div className="font-site-mono text-site-micro tracking-site-caps text-paper wdth-reset leading-none font-normal uppercase">
                  <RevealText delay={0.055}>{label}</RevealText>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <nav className="border-rule border-t" aria-label="Next project">
        <div className="px-gutter w-full">
          <TransitionLink
            className="group gap-s2 py-s8 before:-inset-x-gutter before:bg-minium before:ease-site-out-expo hover:text-paper focus-visible:text-paper relative isolate grid before:absolute before:inset-y-0 before:z-[-1] before:origin-bottom before:scale-y-0 before:transition-transform before:duration-[var(--dur-slow)] before:content-[''] hover:before:origin-top hover:before:scale-y-100 focus-visible:before:origin-top focus-visible:before:scale-y-100"
            href={`/work/${next.slug}`}
            data-cursor="view"
            data-cursor-label="Next"
          >
            <span className="font-site-mono text-site-micro tracking-site-caps text-minium wdth-reset ease-site-out-quart leading-none font-normal uppercase transition-colors duration-[var(--dur-base)] group-hover:text-[rgba(240,237,230,0.75)]">
              Next project
            </span>
            <span className="text-site-title leading-site-title tracking-site-title wdth-normal ease-site-out-expo group-hover:wdth-wide mobile:[overflow-wrap:anywhere] font-semibold transition-[font-variation-settings,letter-spacing] duration-[var(--dur-slow)] group-hover:tracking-[-0.038em]">
              <RevealText>{next.title}</RevealText>
            </span>
            <span className="font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset leading-none font-normal uppercase transition-colors group-hover:text-[rgba(240,237,230,0.7)]">
              {next.discipline} &nbsp;/&nbsp; {next.year}
            </span>
          </TransitionLink>
        </div>
      </nav>

      {project.url && (
        <aside
          className={`text-paper ease-site-out-expo bg-ink/92 fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[calc(var(--z-nav)-2)] grid w-[min(calc(100vw-2rem),36rem)] -translate-x-1/2 translate-y-[150%] grid-cols-[auto_minmax(0,1fr)_auto] items-stretch gap-[0.9rem] border border-white/10 p-[0.4rem] opacity-0 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-[translate,opacity] delay-[1200ms] duration-[var(--dur-slow)] before:pointer-events-none before:absolute before:inset-x-0 before:-top-px before:h-px before:bg-[linear-gradient(90deg,transparent,var(--tint)_50%,transparent)] before:content-[''] [&.is-revealed]:translate-y-0 [&.is-revealed]:opacity-100 ${state}`}
          style={{ "--tint": project.tint } as CSSProperties}
          aria-label="Live site"
        >
          <span
            className="mobile:hidden relative aspect-square w-[3.25rem] overflow-hidden"
            style={{ backgroundColor: project.tint }}
            aria-hidden="true"
          >
            {project.cover && (
              <Image
                className="h-full w-full object-cover"
                src={project.cover.src}
                alt=""
                width={104}
                height={104}
                style={{ objectPosition: project.cover.position }}
              />
            )}
          </span>
          <span className="mobile:pl-[0.6rem] grid min-w-0 content-center gap-[0.45rem]">
            <span className="font-site-mono text-site-micro tracking-site-caps wdth-reset inline-flex items-center gap-[0.55rem] leading-none font-normal text-white/50 uppercase">
              <span
                className="after:animate-status-pulse relative size-[6px] flex-none rounded-full after:absolute after:inset-0 after:rounded-full after:bg-[inherit] after:content-['']"
                style={{ backgroundColor: project.tint }}
                aria-hidden="true"
              />
              Live site
            </span>
            <span className="truncate text-[0.95rem] leading-none font-medium tracking-[-0.01em]">
              {new URL(project.url).host}
            </span>
          </span>
          <a
            className="group bg-paper text-ink font-site-mono text-site-micro tracking-site-caps wdth-reset before:bg-minium before:ease-site-out-expo hover:text-paper focus-visible:text-paper relative isolate inline-flex items-center gap-[0.7rem] overflow-hidden px-[1.4rem] leading-none font-normal whitespace-nowrap uppercase transition-colors duration-[var(--dur-base)] before:absolute before:inset-0 before:z-[-1] before:origin-bottom before:scale-y-0 before:transition-transform before:duration-[var(--dur-slow)] before:content-[''] hover:before:origin-top hover:before:scale-y-100 focus-visible:before:origin-top focus-visible:before:scale-y-100"
            href={project.url}
            target="_blank"
            rel="noreferrer"
            data-cursor="link"
            data-cursor-stick
          >
            Visit site
            <span
              className="relative block size-[1em] overflow-hidden"
              aria-hidden="true"
            >
              <span className="ease-site-out-expo absolute inset-0 grid place-items-center transition-transform duration-[var(--dur-slow)] group-hover:translate-x-full group-hover:-translate-y-full">
                ↗
              </span>
              <span className="ease-site-out-expo absolute inset-0 grid -translate-x-full translate-y-full place-items-center transition-transform duration-[var(--dur-slow)] group-hover:translate-0">
                ↗
              </span>
            </span>
          </a>
        </aside>
      )}
    </article>
  );
}
