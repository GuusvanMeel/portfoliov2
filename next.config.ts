import type { NextConfig } from "next";
import { hiddenAddresses, pinballIsOnline } from "./config/games";
import { pictureHosts } from "./config/pictureHosts"; // relative: this file runs outside the app

// Cypress coverage builds instrument the code with SWC; normal and production builds never do.
const isCoverageBuild = process.env.CYPRESS_COVERAGE === "true";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: pictureHosts().map((hostname) => ({ protocol: "https", hostname })),
  },

  // Before the files in public/, or they would still be found.
  rewrites: async () => ({
    beforeFiles: hiddenAddresses(pinballIsOnline),
    afterFiles: [],
    fallback: [],
  }),

  allowedDevOrigins: ["192.168.2.19"],

  ...(isCoverageBuild && {
    experimental: {
      swcPlugins: [["swc-plugin-coverage-instrument", {}]],
    },
  }),
};

export default nextConfig;
