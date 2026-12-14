import Image from "next/image";

import RevealText from "~/components/RevealText";
import { about, identity } from "~/data/site";

export default function About() {
  return (
    <section
      className="py-section relative"
      id="about"
      aria-labelledby="about-label"
    >
      <div className="px-gutter w-full">
        <div className="mb-s8 gap-s4 border-rule pb-s6 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset flex items-baseline border-b leading-none font-normal uppercase">
          <b className="text-minium font-normal">
            <RevealText>04</RevealText>
          </b>
          <span id="about-label">
            <RevealText>About</RevealText>
          </span>
        </div>

        <div className="gap-y-s8 grid grid-cols-12 gap-x-[clamp(1rem,1.8vw,2rem)] [&>*]:min-w-0">
          <figure
            className="col-span-full lg:col-span-5"
            data-reveal
            data-cursor-exclusion
          >
            <div className="border-rule [&_figcaption]:bottom-s4 [&_figcaption]:left-s4 [&_figcaption]:text-tertiary-ink bg-minium-deep relative aspect-[4/5] overflow-hidden border [&_figcaption]:absolute">
              <Image
                src="/assets/nav/paper-fold-transparent.webp"
                alt="Prisma company"
                width={1024}
                height={1536}
                sizes="(min-width: 62rem) 40vw, 100vw"
              />
            </div>
          </figure>

          <div className="[&>p]:text-site-body-lg [&>p]:leading-site-relaxed [&>p]:text-secondary-ink [&>p+p]:mt-s5 col-span-full lg:col-span-6 lg:col-start-7 [&>p]:max-w-[var(--measure-wide)]">
            <blockquote className="mb-s6 font-site-accent mobile:text-[clamp(2.125rem,7vw,3rem)] [&_.accent]:text-minium text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.14] tracking-[-0.02em] text-balance italic">
              <RevealText by="words">
                Good software feels like nothing at all.{" "}
                <span className="accent">That absence</span> is the whole craft.
              </RevealText>
            </blockquote>
            {about.paragraphs.map((para, i) => (
              <p key={i}>
                <RevealText delay={(i + 2) * 0.055}>{para}</RevealText>
              </p>
            ))}

            <ul className="mt-s7 gap-s3 border-rule pt-s5 font-site-mono text-site-micro tracking-site-caps wdth-reset grid border-t leading-none font-normal uppercase">
              {about.now.map(([term, value]) => (
                <li
                  className="gap-s4 border-rule pb-s3 text-site-small mobile:grid-cols-[5.5rem_minmax(0,1fr)] mobile:leading-[1.45] grid grid-cols-[8rem_1fr] items-baseline border-b"
                  key={term}
                >
                  <span className="text-tertiary-ink">
                    <RevealText delay={0.165}>{term}</RevealText>
                  </span>
                  <span className="text-primary-ink tracking-normal normal-case">
                    <RevealText delay={0.165}>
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
                  </span>
                </li>
              ))}
              <li className="gap-s4 pb-s3 text-site-small mobile:grid-cols-[5.5rem_minmax(0,1fr)] mobile:leading-[1.45] grid grid-cols-[8rem_1fr] items-baseline">
                <span className="text-tertiary-ink">
                  <RevealText delay={0.165}>Based in</RevealText>
                </span>
                <span className="text-primary-ink tracking-normal normal-case">
                  <RevealText delay={0.165}>{identity.location}</RevealText>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
