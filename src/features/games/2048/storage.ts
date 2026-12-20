import { type GameState, newGame, type Tile } from "./engine";

const stateKey = "japps:2048:game";
const bestKey = "japps:2048:best";

function validScore(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function validTile(tile: unknown): tile is Tile {
  if (!tile || typeof tile !== "object") return false;
  const { id, value, row, column } = tile as Partial<Tile>;
  return (
    validScore(id) &&
    validScore(value) &&
    value >= 2 &&
    Number.isInteger(Math.log2(value)) &&
    validScore(row) &&
    row < 4 &&
    validScore(column) &&
    column < 4
  );
}

function validState(state: unknown): state is GameState {
  if (!state || typeof state !== "object") return false;
  const { tiles, score, nextId, continued } = state as Partial<GameState>;
  return (
    Array.isArray(tiles) &&
    tiles.length > 0 &&
    tiles.length <= 16 &&
    tiles.every(validTile) &&
    new Set(tiles.map((tile) => tile.id)).size === tiles.length &&
    new Set(tiles.map((tile) => tile.row * 4 + tile.column)).size ===
      tiles.length &&
    validScore(score) &&
    validScore(nextId) &&
    tiles.every((tile) => tile.id < nextId) &&
    typeof continued === "boolean"
  );
}

function migrateLegacy(raw: string): GameState | null {
  const previous = JSON.parse(raw);
  const cells = previous?.grid?.cells;
  if (
    !Array.isArray(cells) ||
    cells.length !== 4 ||
    !cells.every((column) => Array.isArray(column) && column.length === 4)
  )
    return null;
  const tiles: Tile[] = [];
  cells.forEach((column, x) => {
    column.forEach((cell: { value: number } | null, y: number) => {
      if (cell)
        tiles.push({
          id: tiles.length + 1,
          row: y,
          column: x,
          value: cell.value,
        });
    });
  });
  const state = {
    tiles,
    score: previous.score,
    nextId: tiles.length + 1,
    continued: previous.keepPlaying === true,
  };
  return validState(state) ? state : null;
}

function readBest() {
  const score = [
    localStorage.getItem(bestKey),
    localStorage.getItem("bestScore"),
  ]
    .map(Number)
    .filter(validScore);
  return Math.max(0, ...score);
}

export function loadGame(): { state: GameState; best: number } {
  let best = 0;
  try {
    best = readBest();
    const saved = localStorage.getItem(stateKey);
    if (saved) {
      const state: unknown = JSON.parse(saved);
      if (validState(state))
        return { state, best: Math.max(best, state.score) };
    } else {
      const legacy = localStorage.getItem("gameState");
      const state = legacy ? migrateLegacy(legacy) : null;
      if (state) return { state, best: Math.max(best, state.score) };
    }
  } catch {
    // Invalid or inaccessible saved data starts a fresh game.
  }
  return { state: newGame(), best };
}

export function saveGame(state: GameState, best: number) {
  try {
    localStorage.setItem(stateKey, JSON.stringify(state));
    localStorage.setItem(bestKey, String(Math.max(best, readBest())));
  } catch {
    // Storage is optional, including in private browsing.
  }
}
