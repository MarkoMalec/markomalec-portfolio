import "~/styles/globals.css";

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import AppShell from "~/components/AppShell";
import { SITE_URL } from "~/lib/seo";
import Script from "next/script";

// Self-hosted (latin subset, from Fontsource) so the build never depends on
// Google Fonts, whose extensionless file URLs crash next/font/google in 15.5.
const archivo = localFont({
  // Variable on both weight and width: the width axis is part of the design
  // system, not a generic stretch.
  src: "../fonts/archivo-latin-wdth-normal.woff2",
  weight: "100 900",
  style: "normal",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  display: "swap",
  variable: "--font-archivo",
});

const instrumentSerif = localFont({
  // The accent face is only ever set in italic.
  src: "../fonts/instrument-serif-latin-400-italic.woff2",
  weight: "400",
  style: "italic",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  variable: "--font-instrument-serif",
});

const jetbrainsMono = localFont({
  src: [
    { path: "../fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/jetbrains-mono-latin-500-normal.woff2", weight: "500" },
  ],
  style: "normal",
  display: "swap",
  adjustFontFallback: false,
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Marko Malec — Web Developer from Zagreb",
    template: "%s",
  },
  description:
    "Marko Malec is a web developer from Zagreb building fast, accessible interfaces, design systems and thoughtful digital products.",
  applicationName: "Marko Malec",
  authors: [{ name: "Marko Malec", url: SITE_URL }],
  creator: "Marko Malec",
  icons: [{ rel: "icon", url: "/favicon.svg", type: "image/svg+xml" }],
};

export const viewport: Viewport = {
  themeColor: "#F0EDE6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <AppShell>{children}</AppShell>

        <noscript>
          {/* Reveals are opt-in animations layered over readable markup; with
              no JavaScript to run them, the markup is simply left alone. */}
          <style>{`
            [data-preloader] { display: none !important; }
            [data-reveal] { opacity: 1 !important; transform: none !important; }
          `}</style>
          <p style={{ fontFamily: "system-ui", padding: "2rem" }}>
            This portfolio uses JavaScript for its scroll and reveal behaviour.
            Reach Marko directly at info@markomalec.com.
          </p>
        </noscript>
        <Script
          src="https://app.smartsiteassistant.com/embed.js"
          data-key="pk_2eadfd06efeda9579190a488038fffb5"
          async
        ></Script>
      </body>
    </html>
  );
}
