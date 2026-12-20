export type GameCategory = "Puzzle" | "Strategy";

export interface Game {
  slug: string;
  title: string;
  category: GameCategory;
  description: string;
  instructions: string;
  players: string;
  artwork: "numbers" | "marks" | "image" | { src: string };
  accent: string;
}

export const games = [
  {
    slug: "2048",
    title: "2048",
    category: "Puzzle",
    description: "Slide, stack and merge your way to the magic number.",
    instructions: "Use the arrow keys, WASD, or swipe the board. Tiles with the same number merge when they collide. Reach 2048 and keep going for a high score!",
    players: "1 player",
    artwork: "numbers",
    accent: "#f7c967",
  },
  {
    slug: "tic-tac-toe",
    title: "Tic-Tac-Toe",
    category: "Strategy",
    description: "Three in a row. One winner. Challenge a friend!",
    instructions: "Take turns placing X and O. Get three matching marks in a row, column or diagonal to win. If the board fills up, it’s a draw.",
    players: "2 players",
    artwork: "marks",
    accent: "#b4a3ff",
  },
  {
    slug: "image-puzzle",
    title: "Image Puzzle",
    category: "Puzzle",
    description: "Piece together a picture, one clever swap at a time.",
    instructions: "Choose a picture and shuffle its tiles. Tap two tiles to swap them, or drag one tile onto another. Recreate the reference image to win.",
    players: "1 player",
    artwork: "image",
    accent: "#7ce6bd",
  },
] as const satisfies readonly Game[];

export function getGame(slug: string): Game {
  const game = games.find((entry) => entry.slug === slug);
  if (!game) throw new Error(`Unknown game: ${slug}`);
  return game;
}
