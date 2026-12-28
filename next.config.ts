import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/sign-in", destination: "/login", permanent: false },
      { source: "/businesses", destination: "/business", permanent: false },
      { source: "/events", destination: "/whats-on", permanent: false },
    ];
  },
  cacheComponents: true,
  images: {
    /** Dev: load Unsplash URLs in the browser; prod optimizer may still proxy remote hosts. */
    unoptimized: process.env.NODE_ENV === "development",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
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
