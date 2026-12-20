import { ArrowLeft, Info, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { GameCard } from "@/components/game-card";
import { JsonLd } from "@/components/json-ld";
import { Badge } from "@/components/ui/badge";
import { type Game, games, playerLabel } from "@/lib/games";
import { siteUrl } from "@/lib/seo";

export function GamePage({
  game,
  children,
}: {
  game: Game;
  children: ReactNode;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.title,
    description: game.description,
    url: `${siteUrl}/games/${game.slug}`,
    image: `${siteUrl}${game.socialImage}`,
    genre: game.category,
    gamePlatform: "Web browser",
    gameMode: game.players.includes(2)
      ? ["SinglePlayer", "MultiPlayer"]
      : "SinglePlayer",
    isAccessibleForFree: true,
  };
  return (
    <div
      className="page-width game-page"
      style={{ "--game-accent": game.accent } as React.CSSProperties}
    >
      <JsonLd data={structuredData} />
      <Link className="back-link" href="/games">
        <ArrowLeft size={17} /> All games
      </Link>
      <div className="game-heading">
        <div>
          <div className="game-meta">
            <Badge variant="secondary">{game.category}</Badge>
            <span className="game-meta-players">
              <Users size={16} /> {playerLabel(game.players)}
            </span>
          </div>
          <h1>{game.title}</h1>
          <p>{game.description}</p>
        </div>
      </div>
      <section aria-label={`Play ${game.title}`}>{children}</section>
      <div className="how-to">
        <span className="how-icon">
          <Info size={22} />
        </span>
        <div>
          <h2>How to play</h2>
          <p>{game.instructions}</p>
        </div>
      </div>
      <section className="more-games">
        <h2>More to play</h2>
        <div className="game-grid">
          {games
            .filter((entry) => entry.slug !== game.slug)
            .slice(0, 3)
            .map((entry) => (
              <GameCard key={entry.slug} game={entry} />
            ))}
        </div>
      </section>
    </div>
  );
}
