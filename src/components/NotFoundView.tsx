import RevealText from "~/components/RevealText";
import TransitionLink from "~/components/TransitionLink";

export default function NotFoundView() {
  return (
    <section className="gap-s5 px-gutter py-section relative flex min-h-[72svh] w-full flex-col items-start justify-center pt-[calc(var(--nav-h)+var(--s-8))]">
      <p className="font-site-mono text-site-micro tracking-site-caps text-minium wdth-reset leading-none font-normal uppercase">
        Error 404
      </p>
      <h1 className="text-site-display leading-site-display tracking-site-display wdth-wide font-bold uppercase">
        <RevealText>
          That page isn&rsquo;t
          <br />
          in the index
        </RevealText>
      </h1>
      <p className="text-site-body-lg leading-site-relaxed text-secondary-ink max-w-[var(--measure-wide)]">
        The link may be old, or the case study may have been withdrawn at a
        client&rsquo;s request. The five that are public are all one click away.
      </p>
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
        Back to selected work
      </TransitionLink>
    </section>
  );
}
