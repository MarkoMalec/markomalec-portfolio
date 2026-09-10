"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { identity } from "~/data/site";
import { useStage } from "~/lib/stage";

export default function Footer() {
  const { lenisRef } = useStage();

  const toTop = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const lenis = lenisRef?.current;
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <footer className="bg-ink pt-s7 pb-s6 text-inverse-tertiary [&_:focus-visible]:outline-paper">
      <div className="px-gutter w-full">
        <div className="gap-s5 border-inverse-rule pt-s5 font-site-mono text-site-micro tracking-site-caps wdth-reset flex flex-wrap items-end justify-between border-t leading-none font-normal uppercase">
          <p className="max-w-[46ch] leading-[1.9] tracking-normal normal-case">
            <span className="text-inverse-secondary">Built with</span> ❤️.
          </p>
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {identity.firstName}{" "}
            {identity.lastName}
          </p>
          <Link
            href="#top"
            className="gap-s2 text-inverse-secondary ease-site-out-quart hover:text-paper inline-flex items-center transition-colors duration-[var(--dur-base)]"
            onClick={toTop}
          >
            <span aria-hidden="true">↑</span> Back to top
          </Link>
        </div>
      </div>
    </footer>
  );
}
