import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { PingPong } from "@/features/games/ping-pong/game";
import { getGame } from "@/lib/games";
import { gameMetadata } from "@/lib/seo";

const game = getGame("ping-pong");
export const metadata: Metadata = gameMetadata(game);
export default function Page() {
  return (
    <GamePage game={game}>
      <PingPong />
    </GamePage>
  );
}
