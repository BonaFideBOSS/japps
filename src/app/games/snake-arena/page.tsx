import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { SnakeArena } from "@/features/games/snake-arena/game";
import { getGame } from "@/lib/games";
import { gameMetadata } from "@/lib/seo";

const game = getGame("snake-arena");
export const metadata: Metadata = gameMetadata(game);

export default function Page() {
  return (
    <GamePage game={game}>
      <SnakeArena />
    </GamePage>
  );
}
