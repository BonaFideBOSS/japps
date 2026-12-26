export type GameCategory = "Puzzle" | "Strategy" | "Arcade";

export interface Game {
  slug: string;
  title: string;
  category: GameCategory;
  description: string;
  instructions: string;
  players: readonly number[];
  artwork:
    | "numbers"
    | "marks"
    | "image"
    | "chess"
    | "solitaire"
    | "ludo"
    | "snake-arena"
    | "ping-pong"
    | "dubai";
  accent: string;
  addedAt: string;
  featured?: boolean;
  socialImage: string;
}

const catalogEntries: readonly Game[] = [
  {
    slug: "chess",
    title: "Chess",
    category: "Strategy",
    description:
      "Challenge the computer to a free online game of chess, with three difficulty levels and full classic rules.",
    instructions:
      "Choose White or Black and a computer difficulty. Tap a piece and a highlighted destination, or use arrow keys and Enter. Protect your king, capture opposing pieces, and deliver checkmate. Castling, en passant, pawn promotion and draws are supported.",
    players: [1],
    artwork: "chess",
    accent: "#c8e99b",
    addedAt: "2026-12-20",
    featured: true,
    socialImage: "/social/chess.jpg",
  },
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
    slug: "solitaire",
    title: "Solitaire",
    category: "Puzzle",
    description:
      "Relax with classic Klondike Solitaire. Stack all 52 cards by suit and enjoy draw-one or draw-three play in your browser.",
    instructions:
      "Arrange face-up cards in descending order with alternating colors. Only kings can fill empty columns. Draw cards from the stock, then build the four suit foundations from ace to king. Tap a card and a destination, drag cards, or double-click to send a card to its foundation. Use hints and undo when you need them.",
    players: [1],
    artwork: "solitaire",
    accent: "#83e6bd",
    addedAt: "2026-12-20",
    socialImage: "/social/solitaire.jpg",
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
    socialImage: "/social/tic-tac-toe.jpg",
  },
  {
    slug: "ludo",
    title: "Ludo",
    category: "Strategy",
    description:
      "Roll, race and capture tokens in a colorful four-way board game against three computer opponents.",
    instructions:
      "You control red. Roll a six to leave the yard, then move one token by the number rolled. A six gives you another roll, but three consecutive sixes forfeit the third roll. Capture opponents on unprotected squares to send them back to the yard, avoid opposing blockades, and roll the exact number to reach home. The first player to bring all four tokens home wins.",
    players: [1],
    artwork: "ludo",
    accent: "#ffa4b8",
    addedAt: "2026-12-20",
    featured: true,
    socialImage: "/social/ludo.jpg",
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
  {
    slug: "snake-arena",
    title: "Snake Arena",
    category: "Arcade",
    description:
      "Slither, collect glowing food and outmaneuver computer-controlled rivals in a colorful snake survival arena.",
    instructions:
      "Steer with your mouse, drag on the arena, or use arrow keys or WASD. Collect food to grow and hold Space or Boost to sprint. Keep your head clear of rivals and walls. Cut across a rival’s path so their head hits your snake, then eat the dropped food. Head-on collisions eliminate both snakes. Opponents respawn after a crash.",
    players: [1],
    artwork: "snake-arena",
    accent: "#c4fb78",
    addedAt: "2026-12-20",
    socialImage: "/social/snake-arena.jpg",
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
  artwork: "ping-pong",
  accent: "#94e8eb",
  addedAt: "2026-12-20",
  socialImage: "/social/ping-pong.jpg",
};

const dubaiDrive: Game = {
  slug: "dubai-drive",
  title: "Dubai Drive",
  category: "Arcade",
  description:
    "Fly free over a true-to-scale 3D Dubai, built from real map data with every mapped road and building in the emirate.",
  instructions:
    "Click the map, then move the mouse to look around and use WASD or the arrow keys to fly. Press E to climb, Q to descend, hold Shift to go faster and press Tab or Esc to free the mouse. On a phone, fly with your left thumb and swipe to look. Search for any place or street, jump to a landmark, or tap the overview map. Driving comes next.",
  players: [1],
  artwork: "dubai",
  accent: "#ffc56b",
  addedAt: "2026-12-22",
  socialImage: "/social/dubai-drive.jpg",
};

export const games: readonly Game[] = [...catalogEntries, pingPong, dubaiDrive];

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
