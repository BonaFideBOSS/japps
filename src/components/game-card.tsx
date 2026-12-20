import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Circle, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Game } from "@/lib/games";

export function GameCard({ game }: { game: Game }) {
  const artworkClass = typeof game.artwork === "string" ? game.artwork : "cover";
  return (
    <Link href={`/games/${game.slug}`} prefetch={false} className="game-card-link">
      <Card className="catalog-card">
        <div className={`game-art art-${artworkClass}`} aria-hidden="true">
          {game.artwork === "numbers" && (
            <div className="cover-numbers">
              {[2, 4, 16, 8, 128, 64, 32, 256, 2048].map((value, index) => (
                <span key={value} className={`cover-number cover-number-${index}`}>{value}</span>
              ))}
            </div>
          )}
          {game.artwork === "marks" && (
            <div className="cover-marks">
              {["X", "", "O", "O", "X", "", "", "O", "X"].map((mark, index) => (
                <span key={index} className={mark === "X" ? "cover-x" : "cover-o"}>
                  {mark === "X" ? <X strokeWidth={4} /> : mark === "O" ? <Circle strokeWidth={4} /> : null}
                </span>
              ))}
            </div>
          )}
          {game.artwork === "image" && (
            <div className="cover-puzzle">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((piece) => (
                <span key={piece} style={{ backgroundPosition: `${(piece % 3) * 50}% ${Math.floor(piece / 3) * 50}%` }} />
              ))}
            </div>
          )}
          {typeof game.artwork === "object" && <Image src={game.artwork.src} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" className="game-cover-image" unoptimized />}
          <span className="art-sparkle sparkle-one">✦</span>
          <span className="art-sparkle sparkle-two">✧</span>
          <Badge className="art-badge">{game.category}</Badge>
        </div>
        <div className="catalog-card-body">
          <div>
            <h3>{game.title}</h3>
            <p>{game.description}</p>
            <span className="player-label"><Users size={15} /> {game.players}</span>
          </div>
          <span className="card-arrow" aria-hidden="true"><ArrowUpRight size={22} /></span>
        </div>
      </Card>
    </Link>
  );
}
