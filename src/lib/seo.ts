import type { Metadata } from "next";

import { identity, projects } from "~/data/site";
import type { Project } from "~/data/site";

const CONFIGURED_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";

export const SITE_URL = (
  CONFIGURED_SITE_URL || "https://markomalec.com"
).replace(/\/$/, "");

type SeoImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

const DEFAULT_IMAGE: SeoImage = {
  src: "/assets/nav/paper-fold.webp",
  width: 2880,
  height: 1622,
  alt: "Paper fold illustration by Marko Malec",
};

export type Seo = {
  path: string;
  title: string;
  description: string;
  canonical: string | null;
  robots: string;
  type: "website" | "article";
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  structuredData: Record<string, unknown> | null;
  valid: boolean;
};

function absoluteUrl(path?: string) {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function normalizePath(pathname = "/") {
  const path = pathname.split(/[?#]/, 1)[0] ?? "/";
  return path === "/" || path === "" ? "/" : path.replace(/\/+$/, "");
}

function truncateDescription(value: string, limit = 158) {
  if (value.length <= limit) return value;
  const shortened = value.slice(0, limit - 1);
  return `${shortened.slice(0, shortened.lastIndexOf(" "))}…`;
}

/** The first real photograph in a case study is its social card. */
function projectImage(project: Project): SeoImage {
  const fallbackAlt = `${project.title} case study by Marko Malec`;

  for (const block of project.caseStudy.sections) {
    if (block.kind === "figure" && block.src && block.width && block.height) {
      return {
        src: block.src,
        width: block.width,
        height: block.height,
        alt: block.alt ?? fallbackAlt,
      };
    }

    if (block.kind === "mediaGroup" || block.kind === "mobileShowcase") {
      const image = block.images.find(
        (item) => item.src && item.width && item.height,
      );
      if (image) {
        return {
          src: image.src,
          width: image.width,
          height: image.height,
          alt: image.alt || fallbackAlt,
        };
      }
    }
  }

  return DEFAULT_IMAGE;
}

function personSchema() {
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: `${identity.firstName} ${identity.lastName}`,
    url: SITE_URL,
    email: `mailto:${identity.email}`,
    jobTitle: identity.role,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Zagreb",
      addressCountry: "HR",
    },
    sameAs: [
      "https://github.com/markomalec",
      "https://www.linkedin.com/in/markomalec",
      "https://read.cv/markomalec",
    ],
  };
}

function homeStructuredData() {
  const person = personSchema();
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: `${identity.firstName} ${identity.lastName} — ${identity.role}`,
        inLanguage: "en",
        publisher: { "@id": person["@id"] },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: `${SITE_URL}/`,
        name: `${identity.firstName} ${identity.lastName} — ${identity.role} in Zagreb`,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": person["@id"] },
        inLanguage: "en",
      },
    ],
  };
}

function projectStructuredData(
  project: Project,
  pageUrl: string,
  image: SeoImage,
) {
  const person = personSchema();
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${project.title} — ${project.discipline}`,
        description: project.summary,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        mainEntity: { "@id": `${pageUrl}#case-study` },
      },
      {
        "@type": "CreativeWork",
        "@id": `${pageUrl}#case-study`,
        name: project.title,
        headline: `${project.title} — ${project.discipline}`,
        description: project.summary,
        url: pageUrl,
        image: {
          "@type": "ImageObject",
          url: absoluteUrl(image.src),
          width: image.width,
          height: image.height,
          caption: image.alt,
        },
        creator: { "@id": person["@id"] },
        dateCreated: String(project.year),
        genre: project.discipline,
        keywords: project.stack.join(", "),
        ...(project.url ? { sameAs: project.url } : {}),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Work",
            item: `${SITE_URL}/work`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}

function projectsStructuredData(pageUrl: string, description: string) {
  const person = personSchema();
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "Projects by Marko Malec",
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": person["@id"] },
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        mainEntity: { "@id": `${pageUrl}#list` },
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#list`,
        numberOfItems: projects.length,
        itemListElement: projects.map((project, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "CreativeWork",
            "@id": `${SITE_URL}/work/${project.slug}#case-study`,
            url: `${SITE_URL}/work/${project.slug}`,
            name: project.title,
            description: project.summary,
            genre: project.discipline,
            dateCreated: String(project.year),
            keywords: project.stack.join(", "),
            creator: { "@id": person["@id"] },
            ...(project.cover ? { image: absoluteUrl(project.cover.src) } : {}),
            ...(project.url ? { sameAs: project.url } : {}),
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
          { "@type": "ListItem", position: 2, name: "Work", item: pageUrl },
        ],
      },
    ],
  };
}

export function getSeo(pathname = "/"): Seo {
  const path = normalizePath(pathname);
  const project = projects.find((item) => `/work/${item.slug}` === path);

  if (path === "/") {
    const image = DEFAULT_IMAGE;
    return {
      path,
      title: "Marko Malec — Web Developer in Zagreb",
      description:
        "Marko Malec is a web developer in Zagreb building fast, accessible interfaces, design systems and thoughtful digital products.",
      canonical: `${SITE_URL}/`,
      robots: "index, follow, max-image-preview:large",
      type: "website",
      image: absoluteUrl(image.src),
      imageWidth: image.width,
      imageHeight: image.height,
      imageAlt: image.alt,
      structuredData: homeStructuredData(),
      valid: true,
    };
  }

  if (path === "/work") {
    const image = projectImage(projects[0]!);
    const canonical = `${SITE_URL}${path}`;
    const description =
      "Case studies by Marko Malec, web developer in Zagreb: brand websites, e-commerce, a booking platform and an AI SaaS product, designed and built end to end.";
    return {
      path,
      title: "Work — All Projects & Case Studies | Marko Malec",
      description,
      canonical,
      robots: "index, follow, max-image-preview:large",
      type: "website",
      image: absoluteUrl(image.src),
      imageWidth: image.width,
      imageHeight: image.height,
      imageAlt: image.alt,
      structuredData: projectsStructuredData(canonical, description),
      valid: true,
    };
  }

  if (project) {
    const image = projectImage(project);
    const canonical = `${SITE_URL}${path}`;
    return {
      path,
      title: `${project.title} — ${project.discipline} | Marko Malec`,
      description: truncateDescription(project.summary),
      canonical,
      robots: "index, follow, max-image-preview:large",
      type: "article",
      image: absoluteUrl(image.src),
      imageWidth: image.width,
      imageHeight: image.height,
      imageAlt: image.alt,
      structuredData: projectStructuredData(project, canonical, image),
      valid: true,
    };
  }

  return {
    path,
    title: "Page Not Found | Marko Malec",
    description: "The requested page could not be found.",
    canonical: null,
    robots: "noindex, nofollow",
    type: "website",
    image: absoluteUrl(DEFAULT_IMAGE.src),
    imageWidth: DEFAULT_IMAGE.width,
    imageHeight: DEFAULT_IMAGE.height,
    imageAlt: DEFAULT_IMAGE.alt,
    structuredData: null,
    valid: false,
  };
}

/**
 * The same facts, expressed the way the App Router wants them. Everything the
 * old hand-rolled `<Seo>` effect wrote into `document.head` is now emitted
 * during the render that produces the HTML, so a crawler sees it without
 * running a line of JavaScript.
 */
export function toMetadata(seo: Seo): Metadata {
  const indexable = seo.robots.startsWith("index");

  return {
    title: seo.title,
    description: seo.description,
    authors: [{ name: "Marko Malec" }],
    ...(seo.canonical ? { alternates: { canonical: seo.canonical } } : {}),
    robots: {
      index: indexable,
      follow: indexable,
      "max-image-preview": indexable ? "large" : undefined,
      googleBot: {
        index: indexable,
        follow: indexable,
        "max-image-preview": indexable ? "large" : undefined,
      },
    },
    openGraph: {
      type: seo.type,
      siteName: "Marko Malec",
      locale: "en_US",
      title: seo.title,
      description: seo.description,
      url: seo.canonical ?? SITE_URL,
      images: [
        {
          url: seo.image,
          width: seo.imageWidth,
          height: seo.imageHeight,
          alt: seo.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [{ url: seo.image, alt: seo.imageAlt }],
    },
  };
}

export function getIndexableRoutes() {
  return ["/", "/work", ...projects.map((project) => `/work/${project.slug}`)];
}
