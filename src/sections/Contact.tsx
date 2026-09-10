"use client";

import { identity, social } from "~/data/site";
import { useFitText } from "~/hooks/useFitText";
import RevealText from "~/components/RevealText";

export default function Contact() {
  const { ref: mailRef, boxRef: mailBoxRef } = useFitText<
    HTMLAnchorElement,
    HTMLDivElement
  >({
    target: 0.96,
    max: 1,
  });
  const [mailbox, domain] = identity.email.split("@");
  return (
    <section
      className="bg-ink py-section text-inverse-primary [&_:focus-visible]:outline-paper relative"
      id="contact"
      aria-labelledby="contact-label"
    >
      <div className="px-gutter w-full">
        <div className="mb-s8 gap-s4 border-inverse-rule pb-s6 font-site-mono text-site-micro tracking-site-caps text-inverse-tertiary wdth-reset flex items-baseline border-b leading-none font-normal uppercase">
          <b className="font-normal text-[#ed6a4a]">
            <RevealText>05</RevealText>
          </b>
          <span id="contact-label">
            <RevealText>Contact</RevealText>
          </span>
        </div>

        <h2 className="mb-s6 text-site-display tracking-site-display text-paper wdth-wide mobile:text-[clamp(3rem,10.8vw,5.25rem)] mobile:leading-[0.96] mobile:wdth-normal [&_em]:font-site-accent [&_em]:text-minium leading-[0.9] font-bold uppercase [&_em]:font-normal [&_em]:tracking-[-0.02em] [&_em]:normal-case [&_em]:italic">
          <RevealText by="words">
            Let&rsquo;s build
            <br />
            something <em>properly</em>
          </RevealText>
        </h2>

        <p className="mb-s8 text-site-lead text-inverse-secondary [&_em]:font-site-accent [&_em]:text-paper max-w-[26ch] leading-[1.3] [&_em]:italic">
          <RevealText delay={0.055}>
            Open to studio collaborations, product work and the occasional
            rescue&nbsp;job.
          </RevealText>
        </p>

        <div className="block w-full" ref={mailBoxRef}>
          <a
            className="group text-paper wdth-wide narrow-down:text-[clamp(1.1rem,7.4vw,2.4rem)] narrow-down:whitespace-normal narrow-down:[overflow-wrap:anywhere] relative -ml-[0.14em] inline-block max-w-full overflow-hidden px-[0.14em] pt-[0.1em] pb-[0.14em] text-[calc(clamp(1.45rem,5.9vw,5.5rem)*var(--fit,1))] leading-[1.05] font-bold tracking-[-0.035em] whitespace-nowrap uppercase"
            href={`mailto:${identity.email}`}
            data-cursor="link"
            ref={mailRef}
            data-cursor-exclusion
            data-cursor-size="95px"
            data-cursor-icon-size="70px"
            data-icon-stroke-width="1"
            data-cursor-icon="arrow-up-right"
            data-cursor-icon-color="#000"
          >
            <span
              className="bg-minium ease-site-out-expo absolute inset-0 z-0 origin-bottom scale-y-0 transition-transform duration-[var(--dur-slow)] group-hover:origin-top group-hover:scale-y-100 group-focus-visible:origin-top group-focus-visible:scale-y-100"
              aria-hidden="true"
            />
            <RevealText
              className="ease-site-out-expo relative z-1 block transition-transform duration-[var(--dur-slow)] group-hover:-translate-y-[0.02em] group-focus-visible:-translate-y-[0.02em]"
              delay={0.11}
              data-fit-line
            >
              {mailbox}@<wbr />
              {domain}
            </RevealText>
          </a>
        </div>

        <ul className="mt-s8 border-inverse-rule font-site-mono text-site-micro tracking-site-caps wdth-reset border-t leading-none font-normal uppercase">
          {social.map((item) => (
            <li key={item.label}>
              <a
                className="group gap-s5 border-inverse-rule py-s4 text-inverse-secondary ease-site-out-quart hover:text-paper mobile:flex-wrap mobile:gap-s3 mobile:leading-[1.4] flex items-center justify-between border-b transition-colors duration-[var(--dur-base)]"
                href={item.href}
                target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                data-cursor-exclusion
                data-cursor-size="55px"
                data-icon-stroke-width="1"
                data-cursor-icon="arrow-up-right"
                data-cursor-icon-color="#000"
              >
                <span>
                  <RevealText delay={0.165}>{item.label}</RevealText>
                </span>
                <span className="gap-s3 inline-flex items-center">
                  <span className="tracking-normal normal-case">
                    <RevealText delay={0.165}>{item.handle}</RevealText>
                  </span>
                  <span
                    className="ease-site-out-expo transition-transform duration-[var(--dur-base)] group-hover:translate-x-1 group-hover:-translate-y-1"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
