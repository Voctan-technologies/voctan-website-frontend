import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the old names of the Solutions page: Industries until 28 Dec 2026, Usage until 30 Dec 2026
  redirects: () => [
    ...["/industries", "/usage"].map((source) => ({ source, destination: "/solutions", permanent: true })),
    // My dubs and New dub are one page since 31 December; ?id= comes along (links in emails)
    { source: "/dub/jobs", destination: "/dub", permanent: false },
  ],
  cacheComponents: true,
  partialPrefetching: true,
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
