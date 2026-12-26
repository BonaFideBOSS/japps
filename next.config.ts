import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/** A stamp of what all files of a folder hold. */
function stampOf(folder: string) {
  const hash = createHash("sha1");
  const files = readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  for (const file of files) hash.update(file).update(readFileSync(file));
  return hash.digest("hex").slice(0, 10);
}

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_DUBAI_DATA: stampOf(join("public", "dubai")) },
  async headers() {
    return [
      {
        // The stamp in the address changes with the map, so the file never does.
        source: "/dubai/:file*",
        has: [{ type: "query", key: "v" }],
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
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
