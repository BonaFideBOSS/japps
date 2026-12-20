export type GameCategory = "Puzzle" | "Strategy" | "Arcade";

export interface Game {
  slug: string;
  title: string;
  category: GameCategory;
  description: string;
  instructions: string;
  players: readonly number[];
  artwork: "numbers" | "marks" | "image" | { src: string };
  accent: string;
  addedAt: string;
  featured?: boolean;
  socialImage: string;
}

const catalogEntries: readonly Game[] = [
  {
    slug: "2048",
    title: "2048",
    category: "Puzzle",
    description:
      "Slide, stack and merge your way to the magic number in this free browser puzzle game.",
    instructions:
      "Use the arrow keys, WASD, or swipe the board. Tiles with the same number merge when they collide. Reach 2048 and keep going for a high score!",
    players: [1],
    artwork: "numbers",
    accent: "#f7c967",
    addedAt: "2021-11-22",
    featured: true,
    socialImage: "/social/2048.jpg",
  },
  {
    slug: "tic-tac-toe",
    title: "Tic-Tac-Toe",
    category: "Strategy",
    description:
      "Three in a row. One winner. Challenge a friend or play against the computer!",
    instructions:
      "Play as X against the computer or take turns with a friend. Get three matching marks in a row, column or diagonal to win. If the board fills up, it’s a draw.",
    players: [1, 2],
    artwork: "marks",
    accent: "#b4a3ff",
    addedAt: "2021-11-09",
    featured: true,
    socialImage: "/social/tic-tac-toe.jpg",
  },
  {
    slug: "image-puzzle",
    title: "Image Puzzle",
    category: "Puzzle",
    description:
      "Piece together colorful pictures or your own photos, one clever swap at a time.",
    instructions:
      "Choose a picture and difficulty, then shuffle its tiles. Tap two tiles to swap them, or drag one tile onto another. Recreate the reference image to win.",
    players: [1],
    artwork: "image",
    accent: "#7ce6bd",
    addedAt: "2023-06-16",
    socialImage: "/social/image-puzzle.jpg",
  },
];

const pingPong: Game = {
  slug: "ping-pong",
  title: "Ping Pong",
  category: "Arcade",
  description:
    "Serve, rally and score in a fast-paced arcade table tennis match against the computer.",
  instructions:
    "Move your paddle with your mouse or by dragging on the table. On a keyboard, use the Up and Down arrow keys or W and S. Aim your returns with the edges of the paddle. First to seven points wins!",
  players: [1],
  artwork: { src: "/covers/ping-pong.webp" },
  accent: "#94e8eb",
  addedAt: "2026-12-20",
  socialImage: "/social/ping-pong.jpg",
};

export const games: readonly Game[] = [...catalogEntries, pingPong];

export function getGame(slug: string): Game {
  const game = games.find((entry) => entry.slug === slug);
  if (!game) throw new Error(`Unknown game: ${slug}`);
  return game;
}

export function playerLabel(players: readonly number[]) {
  return `${players.join(" / ")} ${players.length === 1 && players[0] === 1 ? "player" : "players"}`;
}

export function newestGames(entries: readonly Game[] = games) {
  return [...entries].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}
