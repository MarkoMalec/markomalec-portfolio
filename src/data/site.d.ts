/**
 * Types for the site content in `site.js`.
 *
 * The content itself stays a plain module — it is edited far more often than
 * it is refactored, and a literal object is the least friction for that. This
 * declaration is what everything reading it gets to rely on.
 */

export type Identity = {
  firstName: string;
  lastName: string;
  role: string;
  /** Two lines of the hero name. Each is set at 15vw, so keep them short. */
  nameLines: readonly [string, string];
  location: string;
  timeZone: string;
  email: string;
  available: string;
  since: number;
};

export type NavItem = { label: string; href: string };

export type Manifesto = {
  note: string;
  principles: ReadonlyArray<readonly [string, string]>;
};

export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS aspect-ratio for the frame the image sits in. */
  aspect?: string;
  fit?: "cover" | "contain";
};

export type PaletteColor = { name: string; hex: string; role: string };

export type TypeSpecimen = {
  name: string;
  styles: string;
  role: string;
  sample: string;
  voice: "display" | "body" | "utility" | "editorial" | "interface";
};

export type NarrativeBlock = {
  kind: "section";
  label: string;
  title: string;
  body: string[];
};

export type FigureBlock = {
  kind: "figure";
  caption: string;
  aspect?: string;
  /** Absent for a generated poster, in which case `variant` picks the layout. */
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  variant?: number;
};

export type MediaGroupBlock = {
  kind: "mediaGroup";
  caption: string;
  images: ProjectImage[];
  tone?: string;
};

export type QuoteBlock = { kind: "quote"; text: string; attrib: string };

export type PaletteBlock = {
  kind: "palette";
  label: string;
  title: string;
  body: string;
  colors: PaletteColor[];
  note: string;
};

export type TypographyBlock = {
  kind: "typography";
  label: string;
  title: string;
  body: string;
  fonts: TypeSpecimen[];
};

export type MobileShowcaseBlock = {
  kind: "mobileShowcase";
  label: string;
  title: string;
  caption: string;
  images: ProjectImage[];
  background?: string;
  text?: string;
};

export type CaseStudyBlock =
  | NarrativeBlock
  | FigureBlock
  | MediaGroupBlock
  | QuoteBlock
  | PaletteBlock
  | TypographyBlock
  | MobileShowcaseBlock;

export type MetaValue = string | { label: string; href: string };

export type CaseStudy = {
  lead: string;
  meta: ReadonlyArray<readonly [string, MetaValue]>;
  sections: CaseStudyBlock[];
  results: ReadonlyArray<readonly [string, string]>;
};

export type Project = {
  id: string;
  slug: string;
  index: string;
  title: string;
  discipline: string;
  role: string;
  year: number | string;
  tint: string;
  summary: string;
  stack: string[];
  facts: ReadonlyArray<readonly [string, string]>;
  caseStudy: CaseStudy;
  /** Live site, when there is one to link to. */
  url?: string;
  /** Index-row artwork. Without it the row falls back to a generated poster. */
  cover?: { src: string; position: string; width: number; height: number };
};

export type Capability = { num: string; title: string; body: string };

export type About = {
  paragraphs: string[];
  now: ReadonlyArray<readonly [string, string]>;
};

export type SocialLink = { label: string; href: string; handle: string };

export type Colophon = { typefaces: string; built: string };

export const identity: Identity;
export const nav: NavItem[];
export const manifesto: Manifesto;
export const projects: Project[];
export const capabilities: Capability[];
export const about: About;
export const social: SocialLink[];
export const colophon: Colophon;
