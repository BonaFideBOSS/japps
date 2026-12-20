export type Mark = "X" | "O";
export type Board = (Mark | null)[];
export type Difficulty = "casual" | "expert";

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const moveOrder = [4, 0, 2, 6, 8, 1, 3, 5, 7];
export const emptyBoard = (): Board => Array<Mark | null>(9).fill(null);

export function winningLine(board: Board) {
  return winningLines.find(
    ([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c],
  );
}

function availableMoves(board: Board) {
  return moveOrder.filter((index) => board[index] === null);
}

function withMove(board: Board, index: number, mark: Mark): Board {
  const next = [...board];
  next[index] = mark;
  return next;
}

function evaluate(board: Board, player: Mark, depth: number): number {
  const line = winningLine(board);
  if (line) return board[line[0]] === "O" ? 10 - depth : depth - 10;
  const moves = availableMoves(board);
  if (moves.length === 0) return 0;
  const scores = moves.map((index) =>
    evaluate(
      withMove(board, index, player),
      player === "O" ? "X" : "O",
      depth + 1,
    ),
  );
  return player === "O" ? Math.max(...scores) : Math.min(...scores);
}

export function computerMove(
  board: Board,
  difficulty: Difficulty,
): number | null {
  const moves = availableMoves(board);
  if (winningLine(board) || moves.length === 0) return null;

  if (difficulty === "casual") {
    const win = moves.find((index) => winningLine(withMove(board, index, "O")));
    if (win !== undefined) return win;
    const block = moves.find((index) =>
      winningLine(withMove(board, index, "X")),
    );
    if (block !== undefined) return block;
    return moves[Math.floor(Math.random() * moves.length)];
  }

  let best = moves[0];
  let bestScore = -Infinity;
  for (const index of moves) {
    const score = evaluate(withMove(board, index, "O"), "X", 1);
    if (score > bestScore) {
      best = index;
      bestScore = score;
    }
  }
  return best;
}
