export type Color = "w" | "b";
export type Kind = "p" | "n" | "b" | "r" | "q" | "k";
export type Promotion = Exclude<Kind, "p" | "k">;
export type Piece = `${Color}${Kind}`;
export type Board = ReadonlyArray<Piece | null>;
export type Difficulty = "casual" | "standard" | "expert";

export interface Position {
  board: Board;
  turn: Color;
  castling: number;
  enPassant: number | null;
  halfmove: number;
}

export interface Move {
  from: number;
  to: number;
  promotion?: Promotion;
}

export interface Entry {
  ply: number;
  previous: Position;
  move: Move;
  label: string;
  captured: Piece | null;
}

export interface Match {
  position: Position;
  entries: readonly Entry[];
  keys: readonly string[];
  resigned: Color | null;
  rematchVotes: readonly Color[];
}

export type ChessAction =
  { type: "move"; move: Move } | { type: "resign" } | { type: "rematch" };

export type Result =
  { type: "checkmate"; winner: Color } | { type: "draw"; reason: string };

export const promotions: readonly Promotion[] = ["q", "r", "b", "n"];
export const pieceNames: Record<Kind, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
const knightSteps = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];
const straight = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];
const diagonal = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];
const allDirections = [...straight, ...diagonal];
const corners: Record<number, number> = { 63: 1, 56: 2, 7: 4, 0: 8 };
const backRank: Kind[] = ["r", "n", "b", "q", "k", "b", "n", "r"];
const fileOf = (square: number) => square % 8;
const rankOf = (square: number) => Math.floor(square / 8);
const squareAt = (rank: number, file: number) =>
  rank >= 0 && rank < 8 && file >= 0 && file < 8 ? rank * 8 + file : -1;
export const opposite = (color: Color): Color => (color === "w" ? "b" : "w");
export const colorOf = (piece: Piece): Color => piece[0] as Color;
export const kindOf = (piece: Piece): Kind => piece[1] as Kind;
export const squareName = (square: number) =>
  `${"abcdefgh"[fileOf(square)]}${8 - rankOf(square)}`;
export const makePiece = (color: Color, kind: Kind): Piece => `${color}${kind}`;

export function initialPosition(): Position {
  const board: (Piece | null)[] = Array(64).fill(null);
  for (const [file, kind] of backRank.entries()) {
    board[file] = makePiece("b", kind);
    board[8 + file] = "bp";
    board[48 + file] = "wp";
    board[56 + file] = makePiece("w", kind);
  }
  return { board, turn: "w", castling: 15, enPassant: null, halfmove: 0 };
}

function isAttacked(board: Board, square: number, by: Color): boolean {
  const rank = rankOf(square);
  const file = fileOf(square);
  const pawnRank = rank + (by === "w" ? 1 : -1);
  for (const offset of [-1, 1]) {
    if (board[squareAt(pawnRank, file + offset)] === makePiece(by, "p"))
      return true;
  }
  for (const [dr, df] of knightSteps) {
    if (board[squareAt(rank + dr, file + df)] === makePiece(by, "n"))
      return true;
  }
  for (const [dr, df] of allDirections) {
    let distance = 1;
    while (true) {
      const target = squareAt(rank + distance * dr, file + distance * df);
      if (target < 0) break;
      const piece = board[target];
      if (piece) {
        if (colorOf(piece) === by) {
          const kind = kindOf(piece);
          if (kind === "q" || (kind === "k" && distance === 1)) return true;
          if (dr && df ? kind === "b" : kind === "r") return true;
        }
        break;
      }
      distance++;
    }
  }
  return false;
}

export function inCheck(position: Position, color = position.turn): boolean {
  const king = position.board.indexOf(makePiece(color, "k"));
  return king >= 0 && isAttacked(position.board, king, opposite(color));
}

export function capturedPiece(position: Position, move: Move): Piece | null {
  const piece = position.board[move.from];
  if (piece && kindOf(piece) === "p" && move.to === position.enPassant) {
    return position.board[move.to + (position.turn === "w" ? 8 : -8)];
  }
  return position.board[move.to];
}

// The caller supplies a move from legalMoves. Keeping this operation pure lets
// the computer explore positions without mutating the live match.
export function applyMove(position: Position, move: Move): Position {
  const board = [...position.board];
  const piece = board[move.from];
  if (!piece) return position;
  const color = colorOf(piece);
  const kind = kindOf(piece);
  const capture = capturedPiece(position, move);
  board[move.from] = null;
  board[move.to] = move.promotion ? makePiece(color, move.promotion) : piece;
  let castling =
    position.castling & ~(corners[move.from] ?? 0) & ~(corners[move.to] ?? 0);
  let enPassant: number | null = null;
  if (kind === "p") {
    if (move.to === position.enPassant)
      board[move.to + (color === "w" ? 8 : -8)] = null;
    if (Math.abs(move.to - move.from) === 16)
      enPassant = (move.from + move.to) / 2;
  }
  if (kind === "k") {
    castling &= color === "w" ? ~3 : ~12;
    if (move.to - move.from === 2) {
      board[move.from + 1] = board[move.from + 3];
      board[move.from + 3] = null;
    } else if (move.to - move.from === -2) {
      board[move.from - 1] = board[move.from - 4];
      board[move.from - 4] = null;
    }
  }
  return {
    board,
    turn: opposite(color),
    castling,
    enPassant,
    halfmove: kind === "p" || capture ? 0 : position.halfmove + 1,
  };
}

function pawnMoves(position: Position, from: number, moves: Move[]) {
  const { board, turn, enPassant } = position;
  const rank = rankOf(from);
  const file = fileOf(from);
  const step = turn === "w" ? -1 : 1;
  function add(to: number) {
    if (rankOf(to) === (turn === "w" ? 0 : 7)) {
      for (const promotion of promotions) moves.push({ from, to, promotion });
    } else moves.push({ from, to });
  }
  const forward = squareAt(rank + step, file);
  if (forward >= 0 && !board[forward]) {
    add(forward);
    const double = squareAt(rank + 2 * step, file);
    if (rank === (turn === "w" ? 6 : 1) && !board[double]) add(double);
  }
  for (const offset of [-1, 1]) {
    const to = squareAt(rank + step, file + offset);
    if (to < 0) continue;
    const target = board[to];
    if (target && colorOf(target) !== turn && kindOf(target) !== "k") add(to);
    else if (
      !target &&
      to === enPassant &&
      board[squareAt(rank, file + offset)] === makePiece(opposite(turn), "p")
    )
      add(to);
  }
}

function castleMoves(position: Position, from: number, moves: Move[]) {
  const { board, turn, castling } = position;
  if (from !== (turn === "w" ? 60 : 4) || inCheck(position)) return;
  const enemy = opposite(turn);
  const rights = turn === "w" ? castling : castling >> 2;
  if (
    rights & 1 &&
    board[from + 3] === makePiece(turn, "r") &&
    !board[from + 1] &&
    !board[from + 2] &&
    !isAttacked(board, from + 1, enemy) &&
    !isAttacked(board, from + 2, enemy)
  ) {
    moves.push({ from, to: from + 2 });
  }
  if (
    rights & 2 &&
    board[from - 4] === makePiece(turn, "r") &&
    !board[from - 1] &&
    !board[from - 2] &&
    !board[from - 3] &&
    !isAttacked(board, from - 1, enemy) &&
    !isAttacked(board, from - 2, enemy)
  ) {
    moves.push({ from, to: from - 2 });
  }
}

function pseudoMoves(position: Position): Move[] {
  const moves: Move[] = [];
  const { board, turn } = position;
  for (const [from, piece] of board.entries()) {
    if (!piece || colorOf(piece) !== turn) continue;
    const kind = kindOf(piece);
    if (kind === "p") {
      pawnMoves(position, from, moves);
      continue;
    }
    const directions =
      kind === "n"
        ? knightSteps
        : kind === "b"
          ? diagonal
          : kind === "r"
            ? straight
            : allDirections;
    const maxDistance = kind === "n" || kind === "k" ? 1 : 7;
    for (const [dr, df] of directions) {
      for (let dist = 1; dist <= maxDistance; dist++) {
        const to = squareAt(rankOf(from) + dist * dr, fileOf(from) + dist * df);
        if (to < 0) break;
        const target = board[to];
        if (!target || (colorOf(target) !== turn && kindOf(target) !== "k"))
          moves.push({ from, to });
        if (target) break;
      }
    }
    if (kind === "k") castleMoves(position, from, moves);
  }
  return moves;
}

export function legalMoves(position: Position): Move[] {
  return pseudoMoves(position).filter(
    (move) => !inCheck(applyMove(position, move), position.turn),
  );
}

export function positionKey(position: Position): string {
  // En passant only distinguishes positions if the capture is actually legal.
  const enPassant =
    position.enPassant !== null &&
    legalMoves(position).some(
      (move) =>
        move.to === position.enPassant &&
        position.board[move.from] === makePiece(position.turn, "p"),
    )
      ? position.enPassant
      : "-";
  return `${position.board.map((piece) => piece ?? "--").join("")} ${position.turn} ${position.castling} ${enPassant}`;
}

export function insufficientMaterial(board: Board): boolean {
  const remaining = board.flatMap((piece, square) =>
    piece && kindOf(piece) !== "k" ? [{ piece, square }] : [],
  );
  if (!remaining.length) return true;
  if (remaining.length === 1)
    return ["b", "n"].includes(kindOf(remaining[0].piece));
  return remaining.every(
    ({ piece, square }) =>
      kindOf(piece) === "b" &&
      (fileOf(square) + rankOf(square)) % 2 ===
        (fileOf(remaining[0].square) + rankOf(remaining[0].square)) % 2,
  );
}

export function gameResult(
  position: Position,
  repetitions: readonly string[],
  moves = legalMoves(position),
): Result | null {
  if (!moves.length)
    return inCheck(position)
      ? { type: "checkmate", winner: opposite(position.turn) }
      : { type: "draw", reason: "Stalemate" };
  if (insufficientMaterial(position.board))
    return { type: "draw", reason: "Insufficient material" };
  if (position.halfmove >= 100)
    return { type: "draw", reason: "Fifty-move rule" };
  const key = positionKey(position);
  if (repetitions.filter((previous) => previous === key).length >= 3)
    return { type: "draw", reason: "Threefold repetition" };
  return null;
}

export function moveLabel(
  position: Position,
  move: Move,
  next: Position,
): string {
  const piece = position.board[move.from];
  const checked = inCheck(next);
  const suffix = checked ? (legalMoves(next).length ? "+" : "#") : "";
  if (piece && kindOf(piece) === "k" && Math.abs(move.to - move.from) === 2) {
    return `${move.to > move.from ? "O-O" : "O-O-O"}${suffix}`;
  }
  return `${squareName(move.from)}${capturedPiece(position, move) ? "×" : "–"}${squareName(move.to)}${move.promotion ? `=${move.promotion.toUpperCase()}` : ""}${suffix}`;
}

export function freshMatch(): Match {
  const position = initialPosition();
  return {
    position,
    entries: [],
    keys: [positionKey(position)],
    resigned: null,
    rematchVotes: [],
  };
}

export const seatColor = (seat: number): Color => (seat === 1 ? "b" : "w");
export const colorSeat = (color: Color): number => (color === "b" ? 1 : 0);

// Every client replays the same action against its own match. The seat comes
// from the connection, and only a move returned by the engine can be applied.
export function applyChessAction(
  match: Match,
  seat: number,
  action: unknown,
): Match | null {
  if (seat !== 0 && seat !== 1) return null;
  if (!action || typeof action !== "object" || !("type" in action)) return null;
  const color = seatColor(seat);
  const { position, entries, keys } = match;
  const moves = legalMoves(position);
  const finished = Boolean(match.resigned || gameResult(position, keys, moves));
  if (action.type === "rematch") {
    if (!finished || match.rematchVotes.includes(color)) return null;
    return match.rematchVotes.length
      ? freshMatch()
      : { ...match, rematchVotes: [color] };
  }
  if (finished) return null;
  if (action.type === "resign") return { ...match, resigned: color };
  if (action.type !== "move" || position.turn !== color || !("move" in action))
    return null;
  if (!action.move || typeof action.move !== "object") return null;
  const proposed = action.move as Partial<Move>;
  const move = moves.find(
    (candidate) =>
      candidate.from === proposed.from &&
      candidate.to === proposed.to &&
      candidate.promotion === proposed.promotion,
  );
  if (!move) return null;

  const next = applyMove(position, move);
  return {
    ...match,
    position: next,
    keys: [...keys, positionKey(next)],
    entries: [
      ...entries,
      {
        ply: entries.length + 1,
        previous: position,
        move,
        label: moveLabel(position, move, next),
        captured: capturedPiece(position, move),
      },
    ],
  };
}

const values: Record<Kind, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

function evaluate(position: Position): number {
  let score = 0;
  for (const [square, piece] of position.board.entries()) {
    if (!piece) continue;
    const color = colorOf(piece);
    const kind = kindOf(piece);
    const rank = rankOf(square);
    const center = 7 - Math.abs(rank - 3.5) - Math.abs(fileOf(square) - 3.5);
    const advance = color === "w" ? 6 - rank : rank - 1;
    let bonus = 0;
    if (kind === "p") bonus = advance * 7 + center * 3;
    if (kind === "n" || kind === "b") bonus = center * 10;
    if (kind === "q") bonus = center * 2;
    if (kind === "r") bonus = advance * 2;
    if (kind === "k") bonus = -center * 3;
    score += (color === position.turn ? 1 : -1) * (values[kind] + bonus);
  }
  return score;
}

function orderedMoves(position: Position, moves: Move[]): Move[] {
  const priority = (move: Move) => {
    const captured = capturedPiece(position, move);
    const attacker = position.board[move.from];
    return (
      (move.promotion ? values[move.promotion] : 0) +
      (captured
        ? 10 * values[kindOf(captured)] -
          (attacker ? values[kindOf(attacker)] : 0)
        : 0)
    );
  };
  return moves.sort((a, b) => priority(b) - priority(a));
}

// Iterative deepening keeps the stronger difficulty responsive on slower devices.
export function computerMove(
  position: Position,
  difficulty: Difficulty,
  budgetMs = 140,
): Move | null {
  const initial = orderedMoves(position, legalMoves(position));
  if (!initial.length) return null;
  const maxDepth =
    difficulty === "casual" ? 1 : difficulty === "standard" ? 3 : 4;
  const deadline = performance.now() + budgetMs;
  const timeout = Symbol("search deadline");
  let nodes = 0;
  function search(
    current: Position,
    depth: number,
    alpha: number,
    beta: number,
    ply: number,
  ): number {
    if (++nodes % 32 === 0 && performance.now() > deadline) throw timeout;
    const moves = legalMoves(current);
    if (!moves.length) return inCheck(current) ? -100_000 + ply : 0;
    if (current.halfmove >= 100 || insufficientMaterial(current.board))
      return 0;
    if (depth === 0) return evaluate(current);
    let best = -Infinity;
    for (const move of orderedMoves(current, moves)) {
      const score = -search(
        applyMove(current, move),
        depth - 1,
        -beta,
        -alpha,
        ply + 1,
      );
      best = Math.max(score, best);
      alpha = Math.max(alpha, score);
      if (alpha >= beta) break;
    }
    return best;
  }
  let best = initial[0];
  for (let depth = 1; depth <= maxDepth; depth++) {
    let topScore = -Infinity;
    let candidate = best;
    try {
      const order = [best, ...initial.filter((move) => move !== best)];
      for (const move of order) {
        const score =
          -search(
            applyMove(position, move),
            depth - 1,
            -Infinity,
            -topScore,
            1,
          ) + (difficulty === "casual" ? Math.random() * 45 : 0);
        if (score > topScore) {
          topScore = score;
          candidate = move;
        }
      }
      best = candidate;
    } catch (error) {
      if (error !== timeout) throw error;
      break;
    }
  }
  return best;
}
