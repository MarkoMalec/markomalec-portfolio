/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

import path from "node:path";
import { fileURLToPath } from "node:url";

import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,

  // There are lockfiles further up this machine's home directory; say plainly
  // which one is this project's, so file tracing starts in the right place.
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),

  // The design is built on a variable Archivo axis and hand-tuned optical
  // sizing; Next's default CSS handling is enough, but the image pipeline
  // should emit modern formats for the case-study photography.
  images: {
    formats: ["image/avif", "image/webp"],
    // The widest asset in the library is 2880px; anything above that is
    // upscaling a source we do not have.
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 1920, 2560, 2880],
    imageSizes: [96, 160, 220, 300, 420],
  },

  async headers() {
    return [
      {
        // Content-addressed artwork: the filenames change when the art does.
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/favicon.svg",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
    ];
  },
};

export default config;
