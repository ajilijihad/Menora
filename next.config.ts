import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Off on purpose: when on, Next ignores full prefetches, so dashboard pages
  // could not be loaded into the browser before the click.
  partialPrefetching: false,
  experimental: {
    // Root layout lives under [locale], so unmatched URLs need a full-document 404.
    globalNotFound: true,
    // How long (seconds) the browser may reuse a dashboard page it already has.
    // Server actions that call revalidatePath clear it immediately.
    staleTimes: {
      dynamic: 300,
      static: 300,
    },
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
