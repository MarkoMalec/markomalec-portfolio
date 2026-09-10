/* ============================================================
   SITE CONTENT
   ------------------------------------------------------------
   Muha Balboa and BeBest Energy are production content. The remaining
   projects and their metrics are placeholders that demonstrate the layout
   and should be replaced with Marko's real work before publishing.
   ============================================================ */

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

/** Artwork the library holds. */
type FigureImageBlock = {
  kind: "figure";
  caption: string;
  aspect?: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  variant?: never;
};

/** No source image, so `variant` picks a generated poster layout. */
type FigurePosterBlock = {
  kind: "figure";
  caption: string;
  aspect?: string;
  src?: never;
  alt?: never;
  width?: never;
  height?: never;
  variant?: number;
};

export type FigureBlock = FigureImageBlock | FigurePosterBlock;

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

export const identity: Identity = {
  firstName: "Marko",
  lastName: "Malec",
  role: "Web Developer",
  // Two lines of the hero name. Keep each short — they are set at 15vw.
  nameLines: ["Marko", "Malec"],
  location: "Zagreb, HR",
  timeZone: "Europe/Zagreb",
  email: "info@markomalec.com",
  available: "Available for work — Q1 2027",
  since: 2019,
};

export const nav: NavItem[] = [
  { label: "Work", href: "#work" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export const manifesto: Manifesto = {
  // The statement itself lives in sections/Manifesto.jsx: it carries inline
  // markup, and markup belongs in JSX rather than in a string a component has
  // to trust and inject.
  note: "Most of what makes an interface good is invisible: the request that never fires, the layout that never shifts, the focus ring that lands exactly where your hand expects it. I spend my time there. The visible part — the type, the motion, the restraint — is what is left once the invisible part is right.",
  principles: [
    ["01", "Performance is a design decision, not a cleanup task."],
    ["02", "Accessible by construction. Never retrofitted."],
    ["03", "Motion earns its place or it is deleted."],
    ["04", "Ship less, finish it properly."],
  ],
};

export const projects: Project[] = [
  {
    id: "muha-balboa",
    slug: "muha-balboa",
    caseStudy: {
      lead: "Twenty years around combat sports, six years of coaching and one direct promise: arrive as you are, leave a little stronger. Muha Balboa turns that attitude into a focused digital home for a trainer and the Ghetto3D boxing team.",
      meta: [
        ["Client", "Muha Balboa / Ghetto3D"],
        ["Role", "Creative direction, design & development"],
        ["Timeline", "2026"],
        ["Team", "Independent project"],
        [
          "Live site",
          { label: "muhabalboa.com ↗", href: "https://muhabalboa.com" },
        ],
      ],
      sections: [
        {
          kind: "section",
          label: "Problem",
          title: "A fighter’s confidence without the usual gym clichés",
          body: [
            "Combat-sports websites often reach for the same shorthand: fluorescent accents, anonymous athletes and promises shouted in all caps. Muha’s reputation was built differently — through time in the sport, direct coaching and a gym culture where the ego stays outside.",
            "The experience therefore had to hold two audiences at once. It needed enough edge to feel credible to active fighters, yet enough warmth to make a complete beginner comfortable taking the first step. It also had to introduce Muha the trainer and Ghetto3D the team without reducing either one to a biography or a logo.",
          ],
        },
        {
          kind: "figure",
          src: "/assets/work/muhabalboa/muhabalboa1.webp",
          alt: "Muha Balboa homepage with oversized sand typography over boxing footage",
          width: 2880,
          height: 1622,
          caption:
            "Opening round — immediate identity, motion and a clear human presence",
        },
        {
          kind: "section",
          label: "Approach",
          title: "Build the page like a training session",
          body: [
            "The one-page structure follows the rhythm of a round: setup, acceleration, recovery, repeat. Each section carries a single idea, expressed through short Croatian copy, oversized typography and documentary imagery from the gym. Visitors meet Muha, understand the Ghetto3D attitude, choose a training path and reach the contact point without leaving the flow.",
            "Motion supplies tempo rather than decoration. The opening film establishes atmosphere; tickers and velocity text create momentum; masked reveals and a circular menu mark transitions; and the draggable gallery slows the pace long enough for the real training culture to come through.",
          ],
        },
        {
          kind: "mediaGroup",
          caption:
            "Choosing a round — direct service language instead of a conventional sales grid",
          images: [
            {
              src: "/assets/work/muhabalboa/muhabalboa7.webp",
              alt: "Muha Balboa training section headed What are we doing today",
              width: 2880,
              height: 1622,
            },
            {
              src: "/assets/work/muhabalboa/muhabalboa6.webp",
              alt: "Four Muha Balboa training options arranged as an editorial menu",
              width: 2880,
              height: 1622,
            },
          ],
        },
        {
          kind: "palette",
          label: "Colour system",
          title: "Warm enough to invite. Strong enough to fight.",
          body: "Sand and ink carry most of the experience, replacing sterile white and absolute black with a warmer, more tactile contrast. Ring Green grounds photography and long dark sections; Fight Red is held back for active moments, emphasis and the lines that need to land hardest. Warm Tan bridges the intro into the main page, keeping the system physical without imitating a literal boxing gym.",
          colors: [
            {
              name: "Warm Sand",
              hex: "#E1C7AC",
              role: "Primary ground and light typography",
            },
            {
              name: "Ink Black",
              hex: "#1F1F1F",
              role: "Display type, navigation and dark sections",
            },
            {
              name: "Fight Red",
              hex: "#C44536",
              role: "Emphasis, progress and interaction",
            },
            {
              name: "Ring Green",
              hex: "#383E32",
              role: "Secondary ground and image overlays",
            },
            {
              name: "Warm Tan",
              hex: "#CEA780",
              role: "Intro and transitional surfaces",
            },
          ],
          note: "Pure black and white are reserved for media masks, shadows and small icon details. The menu progress ring is normalized to the primary #C44536 red so the system keeps one intentional signal colour.",
        },
        {
          kind: "mediaGroup",
          tone: "dark",
          caption:
            "Ghetto3D — an attitude explained in words, then owned at full scale",
          images: [
            {
              src: "/assets/work/muhabalboa/muhabalboa8.webp",
              alt: "Ghetto3D story section with the statement It is not an address, it is an attitude",
              width: 2880,
              height: 1622,
            },
            {
              src: "/assets/work/muhabalboa/muhabalboa9.webp",
              alt: "Oversized Ghetto3D Boxing Team wordmark on an ink-black background",
              width: 2880,
              height: 1622,
            },
          ],
        },
        {
          kind: "typography",
          label: "Typography",
          title: "Impact, then control",
          body: "The typography works as a two-part rhythm. Pilat Condensed brings the compression and force of a fight poster; Inter Tight keeps the smaller voice precise, contemporary and easy to scan. A neutral system sans is used only inside the moving marquee, where clarity matters more than brand theatre.",
          fonts: [
            {
              name: "Pilat Condensed",
              styles: "Heavy / Bold",
              role: "Oversized headlines, navigation, statements and calls to action",
              sample: "ONE MORE ROUND",
              voice: "display",
            },
            {
              name: "Inter Tight",
              styles: "Variable",
              role: "Body copy, labels, metadata, controls and supporting text",
              sample: "Technique. Focus. Timing.",
              voice: "body",
            },
            {
              name: "System sans",
              styles: "Utility",
              role: "The main scrolling marquee",
              sample: "BOXING · FITNESS · HIIT",
              voice: "utility",
            },
          ],
        },
        {
          kind: "mediaGroup",
          caption:
            "Experience as proof — the coach, the work and the moments between rounds",
          images: [
            {
              src: "/assets/work/muhabalboa/muhabalboa10.webp",
              alt: "Muha Balboa portrait beside a statement about twenty years in combat sports",
              width: 2880,
              height: 1620,
            },
            {
              src: "/assets/work/muhabalboa/muhabalboa5.webp",
              alt: "Dark documentary training gallery with boxing and MMA photographs",
              width: 2880,
              height: 1622,
            },
          ],
        },
        {
          kind: "section",
          label: "Build",
          title: "A cinematic surface with a lightweight core",
          body: [
            "Astro renders the essential story as resilient HTML, while focused interactive components take over only where the experience needs movement. GSAP and ScrollTrigger choreograph the hero, section reveals, menu transitions and horizontal moments without turning the page into one monolithic animation.",
            "The interface keeps the same hierarchy on smaller screens instead of collapsing into a generic mobile layout. Type scales down, content reorders and the gallery becomes swipe-first, but the pace and visual confidence remain intact. Reduced-motion and keyboard-friendly controls keep the expressive layer from becoming a barrier.",
          ],
        },
        {
          kind: "mobileShowcase",
          label: "Responsive direction",
          title: "Same corner. Smaller canvas.",
          caption:
            "Training paths, documentary gallery and the final contact remain direct on mobile — without losing the oversized type or the visual rhythm.",
          images: [
            {
              src: "/assets/work/muhabalboa/muhabalboa2.webp",
              alt: "Mobile Muha Balboa training menu",
              width: 780,
              height: 1688,
            },
            {
              src: "/assets/work/muhabalboa/muhabalboa3.webp",
              alt: "Mobile Muha Balboa documentary gallery",
              width: 780,
              height: 1688,
            },
            {
              src: "/assets/work/muhabalboa/muhabalboa4.webp",
              alt: "Mobile Muha Balboa footer and contact area",
              width: 780,
              height: 1688,
            },
          ],
        },
        {
          kind: "quote",
          text: "The site needed to hit hard without ever making a beginner feel small.",
          attrib: "Marko Malec",
        },
        {
          kind: "figure",
          src: "/assets/work/muhabalboa/muhabalboa11.webp",
          alt: "Muha Balboa contact section inviting visitors to message Ghetto3D",
          width: 2880,
          height: 1620,
          caption:
            "The last round becomes the first step — one clear invitation to get in touch",
        },
        {
          kind: "section",
          label: "Outcome",
          title: "A site that behaves like the coach it represents",
          body: [
            "The finished experience is direct, demanding and approachable in equal measure. Four training paths turn a broad offer into clear starting points, while the 12-part gallery gives the claims a documentary backbone instead of relying on polished campaign imagery alone.",
            "Most importantly, the final call to action does not overcomplicate the relationship. Visitors are invited to send a message, explain what they want to train and choose the right tempo together — the same personal approach the site establishes from its first frame.",
          ],
        },
      ],
      results: [
        ["Experience", "One continuous story"],
        ["Training paths", "4 clear entries"],
        ["Gallery", "12 training moments"],
        ["Delivery", "Design + development"],
      ],
    },
    index: "01",
    title: "Muha Balboa",
    discipline: "Brand Website",
    year: "2026",
    role: "Design & Development",
    tint: "#C44536",
    url: "https://muhabalboa.com",
    cover: {
      src: "/assets/work/muhabalboa/muhabalboa10.webp",
      position: "left center",
      width: 2880,
      height: 1620,
    },
    summary:
      "A cinematic one-page identity for Muha Balboa and Ghetto3D Boxing Team — balancing the credibility of twenty years in combat sports with an invitation that feels equally open to beginners, recreational athletes and active fighters.",
    facts: [
      ["Client", "Muha Balboa / Ghetto3D Boxing Team"],
      ["Scope", "Creative direction, UX/UI, motion and development"],
      ["Audience", "Beginners, recreational athletes and fighters"],
      ["Format", "Responsive one-page brand experience"],
    ],
    stack: ["Astro 5", "React", "Tailwind CSS", "GSAP", "Vercel"],
  },
  {
    id: "bebest-energy",
    slug: "bebest-energy",
    caseStudy: {
      lead: "A functional energy drink given the restraint of a luxury object. BeBest Energy brings identity, packaging, motion and commerce together around one thought: every stronger version of you begins as a reflection.",
      meta: [
        ["Client", "BeBest Energy"],
        ["Role", "Brand identity, art direction, UX/UI & development"],
        ["Timeline", "2026"],
        ["Team", "Independent end-to-end project"],
        [
          "Live site",
          { label: "bebestenergy.com ↗", href: "https://bebestenergy.com" },
        ],
      ],
      sections: [
        {
          kind: "section",
          label: "Problem",
          title: "Energy without the visual noise",
          body: [
            "The energy category is built to compete at a glance. Most brands answer with brighter cans, harder claims and increasingly aggressive visual language. BeBest needed to communicate performance without joining that noise — premium enough to feel considered, functional enough to feel credible and human enough to belong in a daily routine.",
            "The challenge was larger than designing a website around a finished product. The identity had to work as a small monogram in navigation, a confident mark on a 330 ml can, a campaign system at billboard scale and a clear commercial interface in two languages. Every part needed to feel like the same brand before a customer read a single ingredient.",
          ],
        },
        {
          kind: "figure",
          src: "/assets/work/bebestenergy/bebestenergy1.webp",
          alt: "BeBest Energy homepage with blueberries reflected in a dark liquid surface",
          width: 2880,
          height: 1620,
          caption:
            "The opening image establishes the brand promise before it explains the product",
        },
        {
          kind: "section",
          label: "Strategy",
          title: "Turn self-improvement into a visual system",
          body: [
            "The line ‘Fuel the best version of you’ gave the work its centre. Instead of treating it as campaign copy, I used it to shape the entire brand: one version meeting another, present effort meeting future potential, product meeting reflection.",
            "That idea allowed performance to be expressed with control. The tone stays ambitious but never frantic. The audience expands naturally from training to work, long drives and demanding days, while the product remains the same calm object at the centre of every scene.",
          ],
        },
        {
          kind: "mediaGroup",
          caption:
            "One product, several kinds of performance — focus, movement and the long day between them",
          images: [
            {
              src: "/assets/work/bebestenergy/bebestenergy2.webp",
              alt: "BeBest Energy product introduction with Wild Blueberry Focus can",
              width: 2880,
              height: 1620,
            },
            {
              src: "/assets/work/bebestenergy/bebestenergy3.webp",
              alt: "Lifestyle image of a driver drinking BeBest Energy",
              width: 2880,
              height: 1620,
            },
          ],
        },
        {
          kind: "section",
          label: "Identity",
          title: "The logo balances before the brand moves",
          body: [
            "The BB monogram is constructed around a shared vertical axis. Two closely related letterforms meet as a compact, symmetrical sign: Be and Best held in the same structure. The repetition reads as progress rather than duplication — the first state becoming the second without losing itself.",
            "That symmetry gives the identity practical range. The monogram remains recognizable when the full name disappears, holds its own on the narrow face of the can and becomes a quiet anchor inside navigation. Gold turns the mark into a point of light, while the black and navy fields give it enough silence to feel assured rather than ornamental.",
          ],
        },
        {
          kind: "mediaGroup",
          tone: "dark",
          caption:
            "Reflection moves from concept to image-making, giving the product a consistent physical world",
          images: [
            {
              src: "/assets/work/bebestenergy/bebestenergy10.webp",
              alt: "BeBest Energy can resting on dark reflective water",
              width: 1774,
              height: 1900,
              aspect: "1774 / 1900",
            },
            {
              src: "/assets/work/bebestenergy/bebestenergy11.webp",
              alt: "Two BeBest Energy cans suspended over a mirrored navy surface",
              width: 1650,
              height: 1776,
              aspect: "1650 / 1776",
            },
          ],
        },
        {
          kind: "section",
          label: "Brand behaviour",
          title: "Reflection is not an effect. It is the idea.",
          body: [
            "Reflection became the connective tissue between identity, photography and interface. Sometimes it is literal: a can meeting the water below it, typography folding across an invisible horizon, a second product hovering beneath the first. Sometimes it is conceptual: the person you are today facing the version you are working toward.",
            "Because the device comes from the brand promise, it can repeat without becoming decoration. It gives still imagery movement, makes black surfaces feel dimensional and creates a recognizable atmosphere even when the logo is small. The symmetry of the monogram and the symmetry of the reflection speak the same visual language.",
          ],
        },
        {
          kind: "figure",
          src: "/assets/work/bebestenergy/bebestenergy4.webp",
          alt: "A reflection of a better you set in large serif typography with mirrored letterforms",
          width: 2880,
          height: 1620,
          caption:
            "A reflection of a better you — the campaign thought made visible",
        },
        {
          kind: "palette",
          label: "Colour system",
          title: "Night, metal and one measured gold",
          body: "Energy Black creates the immersive canvas; Blueberry Navy carries flavour, focus and cooler depth. BeBest Gold belongs to the identity itself, while Soft Gold is allowed to come forward for actions and selected states. Silver Mist keeps long-form information clear, and Soft Black separates controls and cards without breaking the dark atmosphere.",
          colors: [
            {
              name: "Energy Black",
              hex: "#000000",
              role: "Primary ground and dark media canvas",
            },
            {
              name: "Blueberry Navy",
              hex: "#182946",
              role: "Panels, cart, artwork and alternate grounds",
            },
            {
              name: "BeBest Gold",
              hex: "#BBA067",
              role: "Identity, borders, links and selection",
            },
            {
              name: "Soft Gold",
              hex: "#D3BA83",
              role: "Calls to action, icons and active details",
            },
            {
              name: "Silver Mist",
              hex: "#EAEEF2",
              role: "Headlines and primary body copy",
            },
            {
              name: "Soft Black",
              hex: "#131313",
              role: "Cards, controls and elevated surfaces",
            },
          ],
          note: "The gold is deliberately rationed. When every detail tries to look premium, nothing does; its value comes from appearing only where the brand speaks or the interface asks for action.",
        },
        {
          kind: "typography",
          label: "Typography",
          title: "Editorial energy, not shouting",
          body: "Fraunces gives BeBest the expressive range of an editorial serif rather than the bluntness expected from an energy drink. Its light display cuts and italic shifts create softness, contrast and reflection inside the headlines. Plus Jakarta Sans takes over wherever the brand needs precision: ingredients, navigation, prices, forms and the entire purchase journey.",
          fonts: [
            {
              name: "Fraunces",
              styles: "Variable · Roman / Italic",
              role: "Hero statements, section headings, product titles and editorial contrast",
              sample: "Fuel the best version of you",
              voice: "editorial",
            },
            {
              name: "Plus Jakarta Sans",
              styles: "300–900 · Roman / Italic",
              role: "Body copy, navigation, labels, buttons, forms, prices and product detail",
              sample: "NATURAL CAFFEINE · NO SUGAR · NO CRASH",
              voice: "interface",
            },
          ],
        },
        {
          kind: "figure",
          src: "/assets/work/bebestenergy/bebestenergy13.webp",
          alt: "BeBest Energy can surrounded by ingredient and benefit information",
          width: 2272,
          height: 1658,
          aspect: "2272 / 1658",
          caption:
            "The brand system makes functional information feel considered rather than clinical",
        },
        {
          kind: "section",
          label: "Commerce",
          title: "Let the atmosphere sell. Let the shop stay simple.",
          body: [
            "The editorial homepage is designed to create desire, but the webshop has a different responsibility: answer practical questions and remove friction. The product page brings pack size, price and add-to-cart forward, then supports the decision with ingredients, nutrition, delivery options and a concise FAQ.",
            "A persistent cart connects the two modes without forcing the entire website to look transactional. The drawer keeps quantities, delivery and age confirmation close at hand; Croatian and English routes preserve the same hierarchy; and the checkout endpoint turns the immersive brand surface into a complete purchase path.",
          ],
        },
        {
          kind: "mediaGroup",
          caption:
            "A restrained interface layer — compact navigation, persistent cart and a brand-led ending",
          images: [
            {
              src: "/assets/work/bebestenergy/bebestenergy6.webp",
              alt: "BeBest Energy menu and product page interface",
              width: 2880,
              height: 1620,
            },
            {
              src: "/assets/work/bebestenergy/bebestenergy5.webp",
              alt: "BeBest Energy footer with oversized navy wordmark",
              width: 2880,
              height: 1622,
            },
          ],
        },
        {
          kind: "mobileShowcase",
          label: "Responsive commerce",
          title: "The product stays the hero.",
          caption:
            "On mobile, the same system becomes more immediate: product first, navigation within reach and the brand promise carried through every narrow composition.",
          background: "#000000",
          text: "#EAEEF2",
          images: [
            {
              src: "/assets/work/bebestenergy/bebestenergy7.webp",
              alt: "Mobile BeBest Energy product introduction",
              width: 780,
              height: 1688,
            },
            {
              src: "/assets/work/bebestenergy/bebestenergy8.webp",
              alt: "Mobile BeBest Energy navigation menu",
              width: 780,
              height: 1688,
            },
            {
              src: "/assets/work/bebestenergy/bebestenergy9.webp",
              alt: "Mobile BeBest Energy homepage with reflected blueberries",
              width: 780,
              height: 1688,
            },
          ],
        },
        {
          kind: "quote",
          text: "The reflection is not there to make the product look expensive. It makes the promise of becoming better visible.",
          attrib: "Marko Malec",
        },
        {
          kind: "figure",
          src: "/assets/work/bebestenergy/bebestenergy12.webp",
          alt: "BeBest Energy outdoor campaign shown on a city billboard",
          width: 2506,
          height: 1700,
          aspect: "2506 / 1700",
          caption:
            "Built to leave the screen — the identity remains clear at environmental scale",
        },
        {
          kind: "section",
          label: "Outcome",
          title: "One idea, carried all the way through",
          body: [
            "BeBest now has more than a visual style. It has a repeatable brand behaviour: symmetry in the mark, reflection in the image world, restraint in the palette and editorial contrast in the typography. Those decisions connect the can, the campaign and the interface without making them mechanically identical.",
            "The website completes that system rather than simply displaying it. Brand story, functional benefits, distributor interest and direct-to-consumer commerce live inside one coherent experience — giving a new product the presence of a brand that already knows exactly what it wants to become.",
          ],
        },
      ],
      results: [
        ["Brand system", "Identity → pack → screen"],
        ["Commerce", "2 pack sizes, one flow"],
        ["Product story", "130 mg · sugar free · 10 kcal"],
        ["Languages", "Croatian + English"],
      ],
    },
    index: "02",
    title: "BeBest Energy",
    discipline: "Brand & E-commerce",
    year: "2026",
    role: "Branding, Design & Build",
    tint: "#BBA067",
    url: "https://bebestenergy.com",
    cover: {
      src: "/assets/work/bebestenergy/bebestenergy-fronthover.webp",
      position: "center center",
      width: 1264,
      height: 1846,
    },
    summary:
      "A complete identity and direct-to-consumer experience for a premium functional energy drink — connecting a symmetrical BB monogram, a reflection-led image world, packaging, campaign art direction and a bilingual webshop.",
    facts: [
      ["Client", "BeBest Energy"],
      ["Scope", "Strategy, identity, packaging direction, website and webshop"],
      ["Product", "Wild Blueberry Focus · 130 mg natural caffeine"],
      ["Delivery", "Bilingual direct-to-consumer experience"],
    ],
    stack: ["Astro 6", "Tailwind CSS", "GSAP", "Serverless Checkout", "Vercel"],
  },
  {
    id: "kadar",
    slug: "kadar",
    caseStudy: {
      lead: "An independent film magazine was assembling each issue by hand in a shared document. It took a full day and broke every time two editors typed at once.",
      meta: [
        ["Client", "Kadar Magazine"],
        ["Role", "Front-end architecture"],
        ["Timeline", "Feb – Jun 2025"],
        ["Team", "2 engineers"],
      ],
      sections: [
        {
          kind: "section",
          label: "Problem",
          title: "The layout lived in someone's head",
          body: [
            "Kadar publishes six issues a year, each around forty pieces. Assembly happened in a shared word processor: an editor pasted copy, another applied styles by hand, and the house typographic rules — the specific pull-quote treatment, the drop cap on features only, the em-dash convention — existed as a two-page PDF that nobody opened.",
            "The result was an issue that took a day to assemble and looked subtly different every time, plus a reading experience on the web that was whatever the CMS theme happened to do.",
          ],
        },
        {
          kind: "section",
          label: "Approach",
          title: "Encode the house style as blocks",
          body: [
            "Instead of a general-purpose editor, Kadar has exactly the blocks the magazine uses: standfirst, body, pull quote, still, credit block, interview turn. Each one carries the house typographic rules with it, so an editor cannot produce an off-style pull quote by accident because there is no way to express one.",
            "The reading experience was designed against the print issue rather than against other websites. No infinite scroll, no interstitials, no autoplay, no related-content rail. A piece ends, and then there is one link to the next piece in the issue.",
            "The editor is collaborative but deliberately not real-time character-by-character — pieces are locked at the block level while someone is in them, which matched how the team already worked and avoided a category of conflict resolution nobody wanted to debug.",
          ],
        },
        {
          kind: "quote",
          text: "They did not need a better word processor. They needed a smaller one that only knew how to make their magazine.",
          attrib: "Marko Malec",
        },
        {
          kind: "figure",
          caption: "Block set — the six shapes an issue is made of",
          variant: 2,
        },
        {
          kind: "section",
          label: "Outcome",
          title: "Forty minutes, not a day",
          body: [
            "Issue assembly went from roughly a working day to forty minutes, and the typographic drift disappeared entirely because it was no longer possible to introduce.",
            "Average reading time per piece rose 34% across the two issues after launch. The editors attribute most of that to removing the related-content rail, which is the kind of finding that is hard to argue with and easy to forget.",
          ],
        },
      ],
      results: [
        ["Issue assembly", "1 day → 40 min"],
        ["Reading time", "+34%"],
        ["Blocks in the system", "6"],
        ["Typographic drift", "Structurally impossible"],
      ],
    },
    index: "03",
    title: "Kadar",
    discipline: "Editorial Platform",
    year: "2025",
    role: "Front-End Architecture",
    tint: "#3E3A8C",
    summary:
      "An independent film magazine was assembling each issue by hand in a shared document. Kadar gave them a block-based editor with real typographic control and a reading experience that respects long-form attention — no infinite scroll, no interstitials, no autoplay.",
    facts: [
      ["Client", "Kadar Magazine"],
      ["Scope", "Editor architecture, reading experience, type system"],
      ["Result", "Issue assembly: one day → forty minutes"],
      ["Team", "Two engineers, five months"],
    ],
    stack: ["React", "ProseMirror", "Vite", "PostgreSQL", "Fly.io"],
  },
  {
    id: "tellus",
    slug: "tellus",
    caseStudy: {
      lead: "Eleven agricultural sites, 1.2 million sensor readings a day, and agronomists who needed to spot an anomaly within ten seconds of opening the page.",
      meta: [
        ["Client", "Agricultural research institute"],
        ["Role", "Front-end and data visualisation"],
        ["Timeline", "Sep – Nov 2024"],
        ["Team", "Solo front-end"],
      ],
      sections: [
        {
          kind: "section",
          label: "Problem",
          title: "The brief asked for a dashboard",
          body: [
            "The institute runs soil and canopy sensors across eleven sites, streaming roughly 1.2 million readings a day. The existing tool drew every series it had — forty-one charts on one page — and took eleven seconds to become interactive.",
            "Watching agronomists use it made the actual job obvious. Nobody was reading forty-one charts. They were scanning for the one line that had left its expected band, and the tool made that the hardest thing to see.",
          ],
        },
        {
          kind: "figure",
          caption: "Deviation band — expected range against live reading",
          variant: 3,
        },
        {
          kind: "section",
          label: "Approach",
          title: "Draw the deviation, not the data",
          body: [
            "The page now opens on a single band per site showing where each sensor sits relative to its expected range for the season. Anything inside the band is drawn quietly; anything outside is drawn in the accent and sorted to the top. The forty-one charts still exist, one click down, for when someone needs the underlying series.",
            "Rendering moved from SVG to canvas with a decimation pass, so a full year of readings draws in one frame rather than producing forty thousand DOM nodes. Live updates arrive over a WebSocket and are batched to one repaint per animation frame — the sensors report far faster than a human can read.",
            "Half the charts were deleted. That was the most useful commit in the project.",
          ],
        },
        {
          kind: "quote",
          text: "They asked for a dashboard. What they needed was for one specific line to become impossible to miss.",
          attrib: "Marko Malec",
        },
        {
          kind: "section",
          label: "Outcome",
          title: "Ten seconds to the anomaly",
          body: [
            "Time-to-interactive dropped from 11s to 1.3s, and in supervised testing agronomists identified the seeded anomaly in a median of 8 seconds against 47 seconds on the previous tool.",
            "1.2 million points a day now render at 60fps on the institute's five-year-old laptops, which was the real hardware constraint all along.",
          ],
        },
      ],
      results: [
        ["Time to interactive", "11s → 1.3s"],
        ["Anomaly spotted in", "47s → 8s (median)"],
        ["Points/day", "1.2M at 60fps"],
        ["Charts removed", "21 of 41"],
      ],
    },
    index: "04",
    title: "Tellus",
    discipline: "Climate Dashboard",
    year: "2024",
    role: "Front-End & Data Viz",
    tint: "#2C6E49",
    summary:
      "A sensor network across eleven agricultural sites streaming 1.2 million readings a day. The brief asked for a dashboard; what the agronomists actually needed was to notice an anomaly within ten seconds of opening the page. We designed for that, and cut the chart count by half.",
    facts: [
      ["Client", "Agricultural research institute"],
      ["Scope", "Data visualisation, streaming architecture, alerts"],
      ["Result", "1.2M points/day rendered at 60fps"],
      ["Team", "Solo front-end, three months"],
    ],
    stack: ["React", "D3", "WebSockets", "Canvas", "Vite"],
  },
  {
    id: "portfolio",
    slug: "portfolio",
    caseStudy: {
      lead: "A developer’s portfolio has to make a visual argument in seconds, then earn that confidence through speed, clarity, and detail. This one turns the interface itself into the proof.",
      meta: [
        ["Client", "Self-initiated"],
        ["Role", "Creative direction, design & development"],
        ["Timeline", "2026"],
        ["Team", "Independent project"],
        [
          "Live site",
          { label: "markomalec.com ↗", href: "https://markomalec.com" },
        ],
      ],
      sections: [
        {
          kind: "section",
          label: "Challenge",
          title: "Make restraint feel unmistakable",
          body: [
            "A personal portfolio is judged twice: once in the first few seconds, and again when someone slows down. The first judgment is emotional — does this person have a point of view? The second is forensic — does the work hold up when I look closely?",
            "That created a useful contradiction. The site needed enough character to be remembered, but enough restraint for the projects to remain the reason to stay. Every section had to do one clear job: establish identity, express a point of view, show the work, explain the practice, reveal the person, or open a conversation.",
          ],
        },
        {
          kind: "figure",
          src: "/assets/work/portfolio/portfolio-hero.webp",
          alt: "Portfolio home page with the oversized Marko Malec wordmark above a warm paper background",
          width: 2880,
          height: 2000,
          aspect: "36 / 25",
          caption:
            "The opening frame makes the name the composition. Navigation and status stay quiet until they are needed.",
        },
        {
          kind: "section",
          label: "Direction",
          title: "Let typography carry the identity",
          body: [
            "The visual system begins with scale, spacing, and a narrow palette rather than ornamental UI. Archivo supplies the structural voice: wide, compressed, heavy, and exact. Instrument Serif interrupts it at key moments with a more human cadence, while JetBrains Mono handles labels and metadata with deliberate neutrality.",
            "The home page reads like an editorial sequence. The name opens at architectural scale; the manifesto slows the pace; project rows compress five stories into a decisive index; the contact line ends with the largest and simplest invitation on the page. The rhythm changes, but the underlying grid never does.",
          ],
        },
        {
          kind: "mediaGroup",
          images: [
            {
              src: "/assets/work/portfolio/portfolio-approach.webp",
              alt: "Portfolio manifesto with large black type and an approach index",
              width: 2880,
              height: 1800,
              aspect: "8 / 5",
            },
            {
              src: "/assets/work/portfolio/portfolio-work.webp",
              alt: "Selected Work index with a red active project row and floating project preview",
              width: 2880,
              height: 1800,
              aspect: "8 / 5",
            },
          ],
          caption:
            "A consistent grid links two different energies: a slow manifesto and a responsive project index.",
        },
        {
          kind: "palette",
          label: "Visual system",
          title: "Paper, ink, and one decisive signal",
          body: "Warm neutrals give the interface the tactility of a printed object without imitating paper literally. Minium red is reserved for moments that need a pulse: active work, section markers, cursor feedback, and results. Because the accent is scarce, it stays meaningful.",
          colors: [
            {
              name: "Warm paper",
              hex: "#F0EDE6",
              role: "The main canvas; softer and more tactile than pure white.",
            },
            {
              name: "Warm ink",
              hex: "#14110F",
              role: "Primary type, dark surfaces, and the strongest contrast.",
            },
            {
              name: "Minium",
              hex: "#C8320F",
              role: "Interaction, emphasis, and the project-by-project colour field.",
            },
            {
              name: "Sunk paper",
              hex: "#E6E2D8",
              role: "Subtle depth behind quiet interface regions.",
            },
            {
              name: "Raised paper",
              hex: "#F6F4EF",
              role: "A restrained lift for media and contained surfaces.",
            },
          ],
          note: "Minium red clears WCAG AA for normal text on warm paper at 4.58:1. The palette stays intentionally small so scale, type, and motion can do the expressive work.",
        },
        {
          kind: "section",
          label: "Interaction",
          title: "Motion carries hierarchy",
          body: [
            "The entrance sequence reveals structure before spectacle: utility, wordmark, supporting information, then the live surface behind it. Page transitions use the same logic at route level, covering the view before content changes and resolving anchors while the screen is protected.",
            "Selected Work is the most concentrated expression of the system. A project row reads instantly in its resting state; on pointer devices, its colour field enters from the same edge as the cursor and a large image follows the gesture. On touch screens, the corresponding image appears as each row crosses the reading zone, with enough of it held inside the viewport to remain legible while its right edge can breathe beyond the frame.",
          ],
        },
        {
          kind: "figure",
          src: "/assets/work/portfolio/portfolio-menu.webp",
          alt: "Full-screen portfolio menu with a folded paper texture and large navigation links",
          width: 2880,
          height: 1800,
          aspect: "8 / 5",
          caption:
            "The menu becomes a destination of its own: spatial, direct, and built from the same paper-and-ink vocabulary.",
        },
        {
          kind: "section",
          label: "Engineering",
          title: "The expressive layer has to disappear gracefully",
          body: [
            "The site is built with React and Vite around a small set of durable primitives: a shared stage for loading and motion state, a route curtain, semantic reveal text, fluid type fitting, and reusable project data. A font-aware preloader prevents the opening composition from reflowing, while a short failsafe keeps a slow asset from holding the page hostage.",
            "Animation never owns essential content. Reveal effects preserve a readable semantic source; focus states stay visible; keyboard navigation follows the visual order; and reduced-motion users receive an immediate, equivalent layout. The custom cursor is additive and only appears where a fine pointer exists.",
            "WebGL is treated as an enhancement. The fluid hero and pigment fields pause when they leave the viewport, cap pixel density, and yield to static fallbacks when the device or preference calls for it. Each public route is also prerendered with its own title, description, canonical URL, and social image, so the experience remains discoverable before JavaScript runs.",
          ],
        },
        {
          kind: "mobileShowcase",
          label: "Responsive direction",
          title: "SAME VOICE. DIFFERENT RHYTHM.",
          caption:
            "The mobile layout keeps the scale and confidence of the desktop composition, then changes the choreography for touch: tighter reading lengths, viewport-led previews, and an overlay that becomes a full vertical scene.",
          background: "#14110F",
          text: "#F0EDE6",
          images: [
            {
              src: "/assets/work/portfolio/portfolio-mobile-hero.webp",
              alt: "Mobile portfolio home page with oversized Marko Malec typography",
              width: 780,
              height: 1688,
            },
            {
              src: "/assets/work/portfolio/portfolio-mobile-work.webp",
              alt: "Mobile Selected Work section with the Portfolio project preview in view",
              width: 780,
              height: 1688,
            },
            {
              src: "/assets/work/portfolio/portfolio-mobile-menu.webp",
              alt: "Mobile full-screen portfolio navigation",
              width: 780,
              height: 1688,
            },
          ],
        },
        {
          kind: "quote",
          text: "The portfolio could not simply claim that detail matters. Every transition, focus state, and loading decision had to make the claim visible.",
          attrib: "Marko Malec",
        },
        {
          kind: "figure",
          src: "/assets/work/portfolio/portfolio-contact.webp",
          alt: "Dark contact section with an oversized invitation to build something meaningful",
          width: 2880,
          height: 1800,
          aspect: "8 / 5",
          caption:
            "The final screen removes every detour and turns contact into the clearest gesture on the site.",
        },
        {
          kind: "section",
          label: "Outcome",
          title: "A portfolio that behaves like the work it represents",
          body: [
            "The finished site forms one continuous argument: identity, point of view, proof, capability, person, and invitation. Each section changes the pace without breaking the visual language, and every project can borrow its own colour and imagery while still belonging to the same editorial system.",
            "More than a gallery, the portfolio is a working demonstration of the practice behind it — expressive where expression has a purpose, quiet where the content needs room, and exact in the details people feel before they notice them.",
          ],
        },
      ],
      results: [
        ["Experience", "One continuous narrative"],
        ["Responsive range", "Touch → wide screen"],
        ["Accessibility", "Reduced-motion equivalent"],
        ["Delivery", "Design + development"],
      ],
    },
    index: "05",
    title: "Portfolio",
    discipline: "Personal Portfolio",
    year: "2026",
    role: "Creative Direction & Build",
    tint: "#C8320F",
    url: "https://markomalec.com",
    cover: {
      src: "/assets/nav/paper-fold.webp",
      position: "center bottom",
      width: 1024,
      height: 1536,
    },
    summary:
      "A self-initiated portfolio where visual direction, interaction, performance, and accessibility work as one system — making the interface itself the proof.",
    facts: [
      ["Client", "Self-initiated"],
      ["Scope", "Creative direction, product design, development"],
      ["Focus", "Editorial identity, motion, accessibility, performance"],
      ["Team", "Independent design and build"],
    ],
    stack: [
      "React 19",
      "Vite 8",
      "Tailwind CSS 4",
      "GSAP",
      "Lenis",
      "Three.js",
    ],
  },
];

export const capabilities: Capability[] = [
  {
    num: "01",
    title: "Interface Engineering",
    body: "React and TypeScript interfaces that stay clear, reliable and easy to extend as your product grows.",
  },
  {
    num: "02",
    title: "Motion & Interaction",
    body: "Considered motion that guides attention and makes every interaction feel responsive.",
  },
  {
    num: "03",
    title: "Performance",
    body: "Fast loading and fluid browsing, built in from the first screen and tested on real devices.",
  },
  {
    num: "04",
    title: "Accessibility",
    body: "Interfaces that work with keyboards, screen readers and reduced motion, so more people can use them comfortably.",
  },
  {
    num: "05",
    title: "Design Systems",
    body: "Reusable components and clear guidelines that keep teams aligned as the product evolves.",
  },
  {
    num: "06",
    title: "Architecture & Delivery",
    body: "Dependable foundations, automated checks and straightforward releases that make shipping easier.",
  },
];

export const about: About = {
  // The pull quote lives in sections/About.jsx — see the note on
  // manifesto.statement above.
  paragraphs: [
    "I am a web developer based in Zagreb, working with studios, cultural institutions and product teams who care how a thing is made. Seven years in, mostly front-end, increasingly the parts of the back-end that decide whether the front-end can be fast.",
    "I like briefs with a real constraint in them — a museum tablet from 2014, an editor who ships at midnight, a warehouse with no signal. Constraints are where the interesting decisions live.",
  ],
  now: [
    ["Currently", "Full stack, Saleswizard"],
    ["Learning", "Rust, slowly and badly"],
    ["Off screen", "film, photography, RC"],
  ],
};

export const social: SocialLink[] = [
  {
    label: "GitHub",
    href: "https://github.com/markomalec",
    handle: "@markomalec",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/markomalec",
    handle: "in/markomalec",
  },
  {
    label: "Read.cv",
    href: "https://read.cv/markomalec",
    handle: "markomalec",
  },
  {
    label: "Email",
    href: "mailto:info@markomalec.com",
    handle: "info@markomalec.com",
  },
];

export const colophon: Colophon = {
  typefaces: "Archivo (variable), Instrument Serif, JetBrains Mono",
  built: "React 19 · Vite 7 · Lenis",
};
