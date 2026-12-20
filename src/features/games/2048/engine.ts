export type Direction = "up" | "down" | "left" | "right";

export interface Tile {
  id: number;
  value: number;
  row: number;
  column: number;
  appeared?: boolean;
}

export interface GameState {
  tiles: Tile[];
  score: number;
  nextId: number;
  continued: boolean;
}

export const size = 4;

function addRandomTile(state: GameState): GameState {
  const empty = Array.from({ length: size * size }, (_, index) => index).filter(
    (index) =>
      !state.tiles.some((tile) => tile.row * size + tile.column === index),
  );
  if (empty.length === 0) return state;
  const index = empty[Math.floor(Math.random() * empty.length)];
  const tile = {
    id: state.nextId,
    value: Math.random() < 0.9 ? 2 : 4,
    row: Math.floor(index / size),
    column: index % size,
    appeared: true,
  };
  return { ...state, tiles: [...state.tiles, tile], nextId: state.nextId + 1 };
}

export function newGame(): GameState {
  return addRandomTile(
    addRandomTile({ tiles: [], score: 0, nextId: 1, continued: false }),
  );
}

export function hasWon(state: GameState) {
  return state.tiles.some((tile) => tile.value >= 2048) && !state.continued;
}

export function hasMoves(state: GameState) {
  if (state.tiles.length < size * size) return true;
  return state.tiles.some((tile) =>
    state.tiles.some(
      (other) =>
        tile.value === other.value &&
        Math.abs(tile.row - other.row) +
          Math.abs(tile.column - other.column) ===
          1,
    ),
  );
}

function position(direction: Direction, line: number, offset: number) {
  const reversed =
    direction === "right" || direction === "down" ? size - offset - 1 : offset;
  return direction === "left" || direction === "right"
    ? { row: line, column: reversed }
    : { row: reversed, column: line };
}

export function move(state: GameState, direction: Direction): GameState {
  if (hasWon(state) || !hasMoves(state)) return state;

  const tiles: Tile[] = [];
  let score = state.score;
  let nextId = state.nextId;
  let changed = false;

  for (let line = 0; line < size; line++) {
    const existing = Array.from({ length: size }, (_, offset) => {
      const { row, column } = position(direction, line, offset);
      return state.tiles.find(
        (tile) => tile.row === row && tile.column === column,
      );
    }).filter((tile): tile is Tile => tile !== undefined);

    let target = 0;
    for (let index = 0; index < existing.length; index++) {
      const tile = existing[index];
      const destination = position(direction, line, target++);
      if (existing[index + 1]?.value === tile.value) {
        const value = tile.value * 2;
        tiles.push({ ...destination, id: nextId++, value, appeared: true });
        score += value;
        changed = true;
        index++;
      } else {
        tiles.push({ ...tile, ...destination, appeared: false });
        changed ||=
          tile.row !== destination.row || tile.column !== destination.column;
      }
    }
  }
  return changed ? addRandomTile({ ...state, tiles, score, nextId }) : state;
}
