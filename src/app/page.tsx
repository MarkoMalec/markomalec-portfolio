import type { Metadata } from "next";

import JsonLd from "~/components/JsonLd";
import Marquee from "~/components/Marquee";
import { getSeo, toMetadata } from "~/lib/seo";
import About from "~/sections/About";
import Capabilities from "~/sections/Capabilities";
import Contact from "~/sections/Contact";
import Hero from "~/sections/Hero";
import Manifesto from "~/sections/Manifesto";
import Work from "~/sections/Work";

const seo = getSeo("/");

export const metadata: Metadata = toMetadata(seo);

const MARQUEE = ["Selected Work", "2019 — 2026", "Front-End", "Zagreb"];

export default function HomePage() {
  return (
    <>
      <JsonLd data={seo.structuredData} />
      <Hero />
      <Marquee items={MARQUEE} />
      <Manifesto />
      <Work />
      <Capabilities />
      <About />
      <Contact />
    </>
  );
}
