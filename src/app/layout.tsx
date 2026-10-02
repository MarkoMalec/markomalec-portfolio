import "~/styles/globals.css";

import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";

import AppShell from "~/components/AppShell";
import { SITE_URL } from "~/lib/seo";
import Script from "next/script";

const archivo = Archivo({
  subsets: ["latin"],
  // The width axis is part of the design system, not a generic stretch.
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  // The accent face is only ever set in italic.
  style: "italic",
  display: "swap",
  variable: "--font-instrument-serif",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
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
