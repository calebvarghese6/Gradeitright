import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Otherwise Turbopack infers the root from the nearest lockfile, which
    // is one level up in this monorepo-ish checkout — this repo is the root.
    root: path.join(__dirname),
  },
};

export default nextConfig;
