import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { ChessGame } from "@/features/games/chess/game";
import { getGame } from "@/lib/games";
import { gameMetadata } from "@/lib/seo";

const game = getGame("chess");
export const metadata: Metadata = gameMetadata(game);

export default function Page() {
  return (
    <GamePage game={game}>
      <ChessGame />
    </GamePage>
  );
}
