import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Info, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GameCard } from "@/components/game-card";
import { games, type Game } from "@/lib/games";

export function GamePage({ game, children }: { game: Game; children: ReactNode }) {
  return (
    <div className="page-width game-page" style={{ "--game-accent": game.accent } as React.CSSProperties}>
      <Link className="back-link" href="/#games"><ArrowLeft size={17} /> All games</Link>
      <div className="game-heading">
        <div>
          <div className="game-meta"><Badge variant="secondary">{game.category}</Badge><span><Users size={16} /> {game.players}</span></div>
          <h1>{game.title}</h1>
          <p>{game.description}</p>
        </div>
      </div>
      <section aria-label={`Play ${game.title}`}>{children}</section>
      <div className="how-to"><span className="how-icon"><Info size={22} /></span><div><h2>How to play</h2><p>{game.instructions}</p></div></div>
      <section className="more-games">
        <h2>More to play</h2>
        <div className="game-grid">{games.filter((entry) => entry.slug !== game.slug).slice(0, 3).map((entry) => <GameCard key={entry.slug} game={entry} />)}</div>
      </section>
    </div>
  );
}
