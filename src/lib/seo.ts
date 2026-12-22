import type { Metadata } from "next";
import type { Game } from "@/lib/games";

export const siteUrl = "https://japps.almir.info";
export const siteTitle = "Japps — Free browser games | Your pocket arcade";
export const siteDescription =
  "Play free browser games instantly on Japps. Discover colorful puzzles, strategy games, and casual games for one to four players.";

interface PageDetails {
  title: string;
  description: string;
  path: string;
  image: string;
}

export function pageMetadata({
  title,
  description,
  path,
  image,
}: PageDetails): Metadata {
  const socialTitle = path === "/" ? title : `${title} | Japps`;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Japps",
      locale: "en_US",
      title: socialTitle,
      description,
      url: path,
      images: [{ url: image, width: 1200, height: 630, alt: socialTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [{ url: image, alt: socialTitle }],
    },
  };
}

export function gameMetadata(game: Game): Metadata {
  return pageMetadata({
    title: `Play ${game.title} online`,
    description: game.description,
    path: `/games/${game.slug}`,
    image: game.socialImage,
  });
}
