import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/library.html", destination: "/games", permanent: true },
      { source: "/library", destination: "/games", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      {
        source: "/game/:slug(2048|tic-tac-toe|image-puzzle).html",
        destination: "/games/:slug",
        permanent: true,
      },
      {
        source: "/game/:slug(2048|tic-tac-toe|image-puzzle)",
        destination: "/games/:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
