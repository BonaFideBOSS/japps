import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { DubaiDrive } from "@/features/games/dubai-drive/game";
import { getGame } from "@/lib/games";
import { gameMetadata } from "@/lib/seo";

const game = getGame("dubai-drive");
export const metadata: Metadata = gameMetadata(game);

export default function Page() {
  return (
    <GamePage game={game}>
      <DubaiDrive />
    </GamePage>
  );
}
