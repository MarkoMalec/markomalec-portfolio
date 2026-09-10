import type { MetadataRoute } from "next";

import { SITE_URL, getIndexableRoutes } from "~/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return getIndexableRoutes().map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === "/" ? "monthly" : "yearly",
    priority: route === "/" ? 1 : 0.8,
  }));
}
