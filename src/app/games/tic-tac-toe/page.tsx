import type { Metadata } from "next";
import { GamePage } from "@/components/game-page";
import { TicTacToe } from "@/features/games/tic-tac-toe/game";
import { getGame } from "@/lib/games";

const game = getGame("tic-tac-toe");
export const metadata: Metadata = { title: game.title, description: game.description };

export default function Page() {
  return <GamePage game={game}><TicTacToe /></GamePage>;
}
