"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent } from "react";

import Poster from "~/components/Poster";
import RevealText from "~/components/RevealText";
import TransitionLink from "~/components/TransitionLink";
import { FEATURED_COUNT, projects } from "~/data/site";
import type { Project } from "~/data/site";
import { useLerpFollow } from "~/hooks/useLerp";
import type { Point } from "~/hooks/useLerp";
import { useStage } from "~/lib/stage";

// The preview never occupies more than a slim lane, on either layout.
const PREVIEW_SIZES = "(max-width: 61.99em) 44vw, 300px";

type ProjectPreviewProps = {
  project: Project;
  loading?: "eager" | "lazy";
};

function ProjectPreview({ project, loading = "eager" }: ProjectPreviewProps) {
  return project.cover ? (
    <Image
      className="block h-full w-full object-cover"
      src={project.cover.src}
      alt=""
      width={project.cover.width}
      height={project.cover.height}
      sizes={PREVIEW_SIZES}
      loading={loading}
      style={{ objectPosition: project.cover.position }}
    />
  ) : (
    <Poster
      tint={project.tint}
      index={project.index}
      title={project.title}
      variant={projects.findIndex((p) => p.id === project.id)}
    />
  );
}

function setFillDirection(event: PointerEvent<HTMLLIElement>) {
  const row = event.currentTarget;
  const { top, height } = row.getBoundingClientRect();
  row.style.setProperty(
    "--work-fill-origin",
    event.clientY < top + height / 2 ? "0%" : "100%",
  );
}

const featured = projects.slice(0, FEATURED_COUNT);

export default function Work() {
  const { reduced } = useStage();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [scrollPreviews, setScrollPreviews] = useState(false);
  const [scrollActiveId, setScrollActiveId] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const media = window.matchMedia(
      "(max-width: 61.99em), (hover: none), (pointer: coarse)",
    );
    const update = () => {
      setScrollPreviews(media.matches);
      setActiveId(null);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!scrollPreviews) {
      setScrollActiveId(null);
      return undefined;
    }

    const rows = Array.from(listRef.current!.children) as HTMLElement[];
    let observer!: IntersectionObserver;

    const observe = () => {
      observer?.disconnect();
      // A one-pixel reading line selects exactly one row in either scroll
      // direction. Pixel margins avoid percentage margins resolving to width.
      const line = Math.round(window.innerHeight * 0.55);
      observer = new IntersectionObserver(
        () => {
          const row = rows.find((item) => {
            const rect = item.getBoundingClientRect();
            return rect.top <= line && rect.bottom > line;
          });
          setScrollActiveId(row?.dataset.projectId ?? null);
        },
        {
          rootMargin: `-${line}px 0px -${window.innerHeight - line - 1}px 0px`,
        },
      );
      rows.forEach((row) => observer.observe(row));
    };

    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, [scrollPreviews]);

  // The preview trails the pointer vertically but is held in a lane on the
  // right, so it never lands on top of the title you are reading.
  const peekMap = useMemo(
    () =>
      ({ x, y }: Point): Point => {
        const w = window.innerWidth;
        return { x: Math.min(Math.max(x + 200, w * 0.54), w - 190), y };
      },
    [],
  );
  const { elRef: peekRef } = useLerpFollow(
    0.11,
    !reduced && !scrollPreviews,
    peekMap,
  );
  const activeProject = projects.find((p) => p.id === activeId) ?? null;

  return (
    <section
      className="py-section tablet-down:overflow-x-clip hover-none:overflow-x-clip relative pointer-coarse:overflow-x-clip"
      id="work"
      aria-labelledby="work-label"
    >
      <div className="w-full">
        <div className="px-gutter mb-s5 gap-s4 pb-s4 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset flex items-baseline leading-none font-normal uppercase">
          <b className="text-minium font-normal">
            <RevealText>02</RevealText>
          </b>
          <span id="work-label">
            <RevealText>Selected Work</RevealText>
          </span>
          <span className="ml-auto">
            <RevealText>{`${featured.length} of ${projects.length} projects`}</RevealText>
          </span>
        </div>

        <ul className="border-rule-strong" ref={listRef}>
          {featured.map((project) => {
            const isActive = activeId === project.id;
            return (
              <li
                className="group relative"
                key={project.id}
                data-active={isActive}
                data-project-id={project.id}
                onPointerEnter={(event) => {
                  if (scrollPreviews || event.pointerType === "touch") return;
                  setFillDirection(event);
                  setActiveId(project.id);
                }}
                onPointerLeave={(event) => {
                  if (scrollPreviews || event.pointerType === "touch") return;
                  setFillDirection(event);
                  setActiveId((c) => (c === project.id ? null : c));
                }}
              >
                <TransitionLink
                  className="px-gutter border-rule gap-s4 ease-site-out-expo before:bg-minium before:ease-site-out-expo group-data-[active=true]:text-paper mobile:grid-cols-[1.5rem_minmax(0,1fr)] mobile:items-baseline mobile:gap-s3 relative isolate grid w-full grid-cols-[4rem_1fr_auto] items-center border-b px-0 py-[clamp(1.1rem,2.6vw,2.1rem)] text-left transition-[padding] duration-[var(--dur-slow)] group-data-[active=true]:px-[clamp(0.75rem,2vw,2rem)] before:absolute before:inset-0 before:z-[-1] before:[transform-origin:50%_var(--work-fill-origin,0%)] before:scale-y-0 before:transition-transform before:duration-[var(--dur-slow)] before:content-[''] group-data-[active=true]:before:scale-y-100"
                  href={`/work/${project.slug}`}
                  onFocus={() => setActiveId(project.id)}
                  onBlur={() =>
                    setActiveId((c) => (c === project.id ? null : c))
                  }
                  data-cursor-exclusion
                  data-cursor-size="95px"
                  data-cursor-icon-size="70px"
                  data-icon-stroke-width="1"
                  data-cursor-icon="arrow-up-right"
                  data-cursor-icon-color="#000"
                >
                  <span className="font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset ease-site-out-quart leading-none font-normal uppercase tabular-nums transition-colors duration-[var(--dur-base)] group-data-[active=true]:text-[rgba(240,237,230,0.75)]">
                    {project.index}
                  </span>
                  <RevealText by="chars">
                    <span className="text-site-title leading-site-title tracking-site-title wdth-normal ease-site-out-expo group-data-[active=true]:wdth-wide mobile:[overflow-wrap:anywhere] font-semibold transition-[font-variation-settings,letter-spacing] duration-[var(--dur-slow)] group-data-[active=true]:tracking-[-0.038em]">
                      {project.title}
                    </span>
                  </RevealText>
                  <span className="sr-only"> — {project.discipline}, </span>
                  <span className="gap-s4 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset ease-site-out-quart mobile:col-start-2 mobile:justify-between flex items-center leading-none font-normal uppercase transition-colors duration-[var(--dur-base)] group-data-[active=true]:text-[rgba(240,237,230,0.75)]">
                    <span className="tablet-down:hidden">
                      {project.discipline}
                    </span>
                    <span>{project.year}</span>
                    <span
                      className="ease-site-out-expo inline-block transition-transform duration-[var(--dur-base)] group-data-[active=true]:translate-x-1 group-data-[active=true]:-translate-y-1"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </span>
                </TransitionLink>

                {scrollPreviews && (
                  <div
                    className="pointer-events-none absolute top-1/2 right-0 z-20 w-[clamp(150px,44vw,220px)] translate-x-[35%] -translate-y-1/2 scale-95 rotate-[5deg] opacity-0 [transition:opacity_220ms_var(--ease-out-quart),translate_420ms_var(--ease-out-expo),rotate_420ms_var(--ease-out-expo),scale_420ms_var(--ease-out-expo)] data-[visible=true]:translate-x-[15%] data-[visible=true]:scale-100 data-[visible=true]:rotate-[-4deg] data-[visible=true]:opacity-100 motion-reduce:scale-100 motion-reduce:rotate-0 motion-reduce:data-[visible=true]:rotate-0"
                    data-mobile-preview
                    data-visible={scrollActiveId === project.id}
                    aria-hidden="true"
                  >
                    <div className="shadow-peek aspect-[4/5] overflow-hidden">
                      <ProjectPreview project={project} loading="lazy" />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="px-gutter mt-s7 flex">
          <TransitionLink
            className="group border-ink font-site-mono text-site-micro tracking-site-caps wdth-reset ease-site-out-quart hover:bg-ink hover:text-paper inline-flex items-center gap-[0.8rem] border px-[1.6rem] py-[1.1rem] leading-none font-normal uppercase transition-colors duration-[var(--dur-base)]"
            href="/work"
            data-cursor="link"
          >
            View all {projects.length} projects
            <span
              className="ease-site-out-expo transition-transform duration-[var(--dur-base)] group-hover:translate-x-1"
              aria-hidden="true"
            >
              →
            </span>
          </TransitionLink>
        </div>
      </div>

      {/* cursor-trailing preview — decorative, desktop only */}
      <div
        className="shadow-peek tablet-down:hidden hover-none:hidden pointer-events-none fixed top-0 left-0 z-40 aspect-[4/5] w-[clamp(190px,19vw,300px)] [transform-origin:50%_50%] [translate:-50%_-50%] [scale:0.88] [rotate:-3.5deg] overflow-hidden opacity-0 will-change-transform [transition:opacity_var(--dur-base)_var(--ease-out-quart),scale_var(--dur-slow)_var(--ease-out-expo),rotate_var(--dur-slow)_var(--ease-out-expo)] data-[visible=true]:[scale:1] data-[visible=true]:[rotate:-1.5deg] data-[visible=true]:opacity-100 pointer-coarse:hidden"
        ref={peekRef}
        data-visible={Boolean(activeProject)}
        aria-hidden="true"
      >
        {activeProject && <ProjectPreview project={activeProject} />}
      </div>
    </section>
  );
}
