# Marko Malec — Portfolio

A personal portfolio for a web developer. **Next.js 15 (App Router)** + React 19,
[Tailwind CSS 4](https://tailwindcss.com), [Lenis](https://lenis.dev) for smooth
scroll and [GSAP](https://gsap.com) for the scroll-triggered text entrances.

Ported from the original Vite + React Router build. The design is unchanged —
what moved is where the work happens: the head is rendered, not written by an
effect; every route is HTML at build time; the fonts and images are served by
the framework.

---

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export of every route
npm run preview  # build, then serve it
npm run check    # lint + typecheck
```

`NEXT_PUBLIC_SITE_URL` sets the origin behind every canonical URL, Open Graph
tag, sitemap entry and JSON-LD `@id`. It defaults to `https://markomalec.com`.

## Routing

| Route          | File                          | Rendering                          |
| -------------- | ----------------------------- | ---------------------------------- |
| `/`            | `app/page.tsx`                | Static                             |
| `/work/[slug]` | `app/work/[slug]/page.tsx`    | Static, one page per project       |
| 404            | `app/not-found.tsx`           | Static                             |
| `/sitemap.xml` | `app/sitemap.ts`              | Generated from the project list    |
| `/robots.txt`  | `app/robots.ts`               | Generated                          |

`generateStaticParams` enumerates the case studies and `dynamicParams = false`
turns any other slug into a real 404 — there is no such thing as a project that
is not in `data/site.js`.

### The shell

`app/layout.tsx` renders `components/AppShell.tsx` around `children`. Smooth
scroll, the grain, the preloader, the curtain, the nav and the footer all live
there, so a navigation replaces only the page: the Lenis instance is never torn
down and rebuilt, and the nav never re-mounts mid-transition.

`lib/stage.tsx` publishes what the shell knows — `ready`, `reduced`, `routeKey`
and the scroll handles — as context. A page is a child of the layout and cannot
be handed props, so a marquee that reads scroll velocity asks for it instead.

### The page transition

The App Router swaps `children` the moment a navigation resolves, which would
tear the outgoing page away before the curtain had covered it. So the click is
intercepted instead — `components/TransitionLink.tsx` over
`hooks/useRouteCurtain.ts`:

1. Click. Nothing navigates yet; the outgoing page stays mounted and visible.
2. The curtain sweeps up over it (640ms), naming where you are going.
3. Under cover, `router.push` runs and the scroll jumps — never in view.
4. The curtain sweeps off through the top (780ms) while the incoming page runs
   the _same_ staggered reveal as first load. One choreography, reused.

It is a real `next/link`, so it still prefetches, and a modified click — new
tab, middle button — does what the browser promises. A handler that has already
called `preventDefault` keeps its own behaviour: that is how the nav's in-page
section links stay in-page.

Back and forward get no curtain, because there is no moment left at which to
raise one; they still replay the page's reveals. Under
`prefers-reduced-motion` the whole mechanism is bypassed.

## SEO

`lib/seo.ts` is the single source: one `getSeo(path)` describing a page, and
`toMetadata()` turning it into the App Router's `Metadata`. Titles,
descriptions, canonicals, Open Graph, Twitter cards and JSON-LD are all emitted
with the HTML — a crawler sees them without running a line of JavaScript.

## Fonts and images

Three families, three jobs — Archivo (variable, with its `wdth` axis), Instrument
Serif italic and JetBrains Mono — self-hosted and preloaded through `next/font`.
The display face is measured and refitted at runtime (`hooks/useFitText.js`), so
a face that arrived at a different width would visibly re-solve the headline;
the generated metric-matched fallbacks keep that from happening.

Photography goes through `next/image` with real intrinsic dimensions and
`sizes`, so each viewport gets a correctly sized AVIF or WebP.

## Editing the content

**Everything you need to change lives in one file: `src/data/site.js`.** No copy
is hard-coded in a component. `src/data/site.d.ts` is the contract that file
answers to.

## What is still plain JSX

The components carried over from the Vite build are still `.jsx`/`.js` and are
scheduled for conversion; `checkJs` is off for that reason. Everything written
for this project is TypeScript.
