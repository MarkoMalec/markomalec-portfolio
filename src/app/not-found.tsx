import type { Metadata } from "next";

import NotFoundView from "~/components/NotFoundView";
import { getSeo, toMetadata } from "~/lib/seo";

export const metadata: Metadata = toMetadata(getSeo("/404"));

export default function NotFound() {
  return <NotFoundView />;
}
