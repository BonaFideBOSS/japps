import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { Game2048 } from "@/features/games/2048/game";
import { getGame } from "@/lib/games";
import { gameMetadata } from "@/lib/seo";

const game = getGame("2048");
export const metadata: Metadata = gameMetadata(game);

export default function Page() {
  return (
    <GamePage game={game}>
      <Game2048 />
    </GamePage>
  );
}
