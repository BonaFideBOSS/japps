import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { Solitaire } from "@/features/games/solitaire/game";
import { getGame } from "@/lib/games";
import { gameMetadata } from "@/lib/seo";

const game = getGame("solitaire");
export const metadata: Metadata = gameMetadata(game);

export default function Page() {
  return (
    <GamePage game={game}>
      <Solitaire />
    </GamePage>
  );
}
