import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { ImagePuzzle } from "@/features/games/image-puzzle/game";
import { getGame } from "@/lib/games";
import { gameMetadata } from "@/lib/seo";

const game = getGame("image-puzzle");
export const metadata: Metadata = gameMetadata(game);

export default function Page() {
  return (
    <GamePage game={game}>
      <ImagePuzzle />
    </GamePage>
  );
}
