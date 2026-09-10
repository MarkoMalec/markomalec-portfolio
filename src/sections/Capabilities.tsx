import { capabilities } from "~/data/site";
import RevealText from "~/components/RevealText";

/**
 * Deliberately the densest band on the page. Everything around it is
 * generous, so the compression here reads as rhythm rather than clutter.
 */
export default function Capabilities() {
  return (
    <section
      className="bg-paper-sunk py-section relative"
      id="capabilities"
      aria-labelledby="cap-label"
    >
      <div className="px-gutter w-full">
        <div className="mb-s8 gap-s4 border-rule pb-s6 font-site-mono text-site-micro tracking-site-caps text-tertiary-ink wdth-reset flex items-baseline border-b leading-none font-normal uppercase">
          <b className="text-minium font-normal">
            <RevealText>03</RevealText>
          </b>
          <span>
            <RevealText>Capabilities</RevealText>
          </span>
        </div>

        <div className="gap-y-s8 grid grid-cols-12 gap-x-[clamp(1rem,1.8vw,2rem)] [&>*]:min-w-0">
          <div className="col-span-full lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:col-span-4 lg:self-start">
            <h2
              id="cap-label"
              className="text-site-title leading-site-display tracking-site-display wdth-normal [&_em]:font-site-accent [&_em]:text-minium font-medium text-balance [&_.word-mask]:align-bottom [&_.word-mask]:[--mask-pad:0.16em] [&_em]:font-normal [&_em]:tracking-[-0.02em] [&_em]:italic"
            >
              <RevealText by="words">What I build</RevealText>
            </h2>
          </div>

          <div className="col-span-full lg:col-[6/span_7]">
            {capabilities.map((cap) => (
              <article
                className="gap-s4 border-rule py-s5 mobile:grid-cols-[1.5rem_minmax(0,1fr)] mobile:gap-s3 mobile:py-s6 [&_h3]:mb-s2 mobile:[&_h3]:text-[clamp(1.5rem,5.3vw,2rem)] mobile:[&_p]:text-lg [&_p]:text-secondary-ink grid grid-cols-[3rem_1fr] items-baseline border-b [&_h3]:text-[clamp(1.15rem,1.7vw,1.5rem)] [&_h3]:leading-[1.2] [&_h3]:font-semibold [&_h3]:tracking-[-0.02em] [&_p]:max-w-[60ch] [&_p]:text-[clamp(1.0625rem,1.25vw,1.125rem)] [&_p]:leading-[1.6]"
                key={cap.num}
              >
                <span className="font-site-mono text-site-micro tracking-site-caps text-minium wdth-reset leading-none font-normal uppercase">
                  <RevealText start="top bottom">{cap.num}</RevealText>
                </span>
                <div>
                  <h3>
                    <RevealText start="top bottom">{cap.title}</RevealText>
                  </h3>
                  <p>
                    <RevealText delay={0.055} start="top bottom">
                      {cap.body}
                    </RevealText>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
