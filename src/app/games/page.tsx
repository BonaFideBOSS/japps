import { Gamepad2 } from "lucide-react";
import { GameCatalog } from "@/components/game-catalog";
import { games } from "@/lib/games";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "All free browser games",
  description:
    "Browse free online games by category, player count or name. Find your next favorite game in the Japps arcade.",
  path: "/games",
  image: "/social/catalog.jpg",
});

export default function GamesPage() {
  return (
    <div className="page-width catalog-page">
      <div className="catalog-intro">
        <div>
          <h1>
            Find your next <em>favorite.</em>
          </h1>
          <p>Explore all the games in your pocket arcade.</p>
        </div>
        <div className="catalog-intro-icon" aria-hidden="true">
          <Gamepad2 strokeWidth={1.7} />
        </div>
      </div>
      <GameCatalog games={games} />
    </div>
  );
}
