import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CaseStudyView from "~/components/CaseStudyView";
import JsonLd from "~/components/JsonLd";
import { projects } from "~/data/site";
import { getSeo, toMetadata } from "~/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

/** Every case study is known at build time, so every one of them is HTML. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

/** A slug that is not in the list is not a page that can exist. */
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return toMetadata(getSeo(`/work/${slug}`));
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  if (!projects.some((project) => project.slug === slug)) notFound();

  return (
    <>
      <JsonLd data={getSeo(`/work/${slug}`).structuredData} />
      <CaseStudyView slug={slug} />
    </>
  );
}
