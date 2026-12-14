import type { Metadata } from "next";
import Image from "next/image";

import JsonLd from "~/components/JsonLd";
import Poster from "~/components/Poster";
import RevealText from "~/components/RevealText";
import TransitionLink from "~/components/TransitionLink";
import { identity, projects } from "~/data/site";
import { getSeo, toMetadata } from "~/lib/seo";

const seo = getSeo("/work");

export const metadata: Metadata = toMetadata(seo);

const CARD_SIZES = "(max-width: 47.99em) 100vw, 46vw";

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={seo.structuredData} />
      <section
        className="px-gutter pb-section pt-[calc(var(--nav-h)+var(--s-8))]"
        aria-labelledby="projects-title"
      >
        <header className="mb-s8 gap-s5 border-rule-strong pb-s6 flex flex-col border-b">
          <p className="gap-s4 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset flex items-baseline leading-none font-normal uppercase">
            <b className="text-minium font-normal">Index</b>
            <span>{String(projects.length).padStart(2, "0")} case studies</span>
          </p>
          <h1
            id="projects-title"
            className="text-site-display leading-site-display tracking-site-display wdth-wide font-bold uppercase"
          >
            <RevealText>All projects</RevealText>
          </h1>
          <p className="text-site-body-lg leading-site-relaxed text-secondary-ink max-w-[var(--measure-wide)]">
            Selected work by {identity.firstName} {identity.lastName}, an
            independent web developer in Zagreb: brand websites, e-commerce, a
            booking platform for salons and an AI assistant platform for
            agencies. Each project was designed and built end to end, from the
            first sketch to production.
          </p>
        </header>

        <ul className="gap-y-s8 mobile:gap-y-s7 grid gap-x-[6vw] md:grid-cols-2 md:pb-[7vw]">
          {projects.map((project, i) => (
            <li
              key={project.id}
              className="group outline-minium relative flex flex-col outline-offset-[6px] has-[a[data-card-link]:focus-visible]:outline-2 md:even:translate-y-[7vw]"
            >
              <h2 className="mt-s4 tracking-site-title flex items-center justify-between gap-4 text-[clamp(1.6rem,2.4vw,2.9rem)] leading-[1.05] font-semibold">
                <TransitionLink
                  href={`/work/${project.slug}`}
                  className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                  data-card-link
                  data-cursor-exclusion
                  data-cursor-size="95px"
                  data-cursor-icon-size="70px"
                  data-icon-stroke-width="1"
                  data-cursor-icon="arrow-up-right"
                  data-cursor-icon-color="#000"
                >
                  {project.title}
                  <span className="sr-only"> — case study</span>
                </TransitionLink>
                <span
                  className="ease-site-out-expo shrink-0 text-[0.8em] transition-transform duration-[var(--dur-base)] group-hover:translate-x-1 group-hover:-translate-y-1"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </h2>

              {/* Image comes first visually, after the heading in the DOM. */}
              <div className="bg-paper-sunk relative order-first aspect-[1.38] overflow-hidden">
                {project.cover ? (
                  <Image
                    className="ease-site-out-expo object-cover transition-transform duration-1000 motion-safe:group-hover:scale-105"
                    src={project.cover.src}
                    alt=""
                    fill
                    sizes={CARD_SIZES}
                    priority={i < 2}
                    style={{ objectPosition: project.cover.position }}
                  />
                ) : (
                  <Poster
                    tint={project.tint}
                    index={project.index}
                    title={project.title}
                    variant={i}
                  />
                )}
                <span
                  className="bg-ink/40 ease-site-out-quart group-hover:bg-paper group-hover:text-ink absolute right-[clamp(0.9rem,1.5vw,1.5rem)] bottom-[clamp(0.9rem,1.5vw,1.5rem)] grid aspect-square w-[clamp(2.4rem,3.6vw,4rem)] place-items-center rounded-full border border-white/40 text-xl text-white backdrop-blur-md transition-[background,color,rotate] duration-[var(--dur-base)] motion-safe:group-hover:rotate-90"
                  aria-hidden="true"
                >
                  +
                </span>
              </div>

              <p className="mt-s2 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset leading-[1.6] font-normal uppercase">
                <span className="text-minium">{project.index}</span>
                <span aria-hidden="true"> / </span>
                <span className="sr-only">, </span>
                {project.discipline}
                <span aria-hidden="true"> / </span>
                <span className="sr-only">, </span>
                <time dateTime={String(project.year)}>{project.year}</time>
              </p>
              <p className="mt-s3 text-site-body leading-site-body text-secondary-ink max-w-[var(--measure-wide)]">
                {project.summary}
              </p>
              {project.url && (
                <a
                  className="mt-s3 font-site-mono text-site-micro tracking-site-caps text-secondary-ink wdth-reset hover:text-minium relative z-10 self-start leading-none font-normal uppercase underline-offset-4 transition-colors hover:underline"
                  href={project.url}
                  target="_blank"
                  rel="noopener"
                  data-cursor="link"
                >
                  {new URL(project.url).hostname} ↗
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
