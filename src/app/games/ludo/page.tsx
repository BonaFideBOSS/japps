import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { Ludo } from "@/features/games/ludo/game";
import { getGame } from "@/lib/games";
import { gameMetadata } from "@/lib/seo";

const game = getGame("ludo");
export const metadata: Metadata = gameMetadata(game);

export default function Page() {
  return (
    <GamePage game={game}>
      <Ludo />
    </GamePage>
  );
}
