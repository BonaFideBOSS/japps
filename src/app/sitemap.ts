import type { MetadataRoute } from "next";
import { games } from "@/lib/games";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    { url: `${siteUrl}/games` },
    ...games.map((game) => ({ url: `${siteUrl}/games/${game.slug}` })),
  ];
}
