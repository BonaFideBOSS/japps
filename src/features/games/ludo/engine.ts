export type Player = 0 | 1 | 2 | 3;
export type PlayerTokens = readonly number[];
export type Position = readonly [row: number, column: number];
export type Phase = "roll" | "move" | "pass" | "finished";

export const players = [0, 1, 2, 3] as const;
export const colors = ["Red", "Green", "Yellow", "Blue"] as const;
export const labels = ["You", "Clover", "Sunny", "Sky"] as const;
export const tokenYard = -1;
export const tokenHome = 56;

export function activePlayersForCount(count: number): readonly Player[] {
  switch (count) {
    case 2:
      return [0, 2];
    case 3:
      return [0, 1, 2];
    case 4:
      return players;
    default:
      throw new RangeError("Ludo requires two to four players.");
  }
}

// The common track has 52 squares. Each player starts 13 squares clockwise
// from the previous one and turns into their own lane before completing a lap.
export const track: readonly Position[] = [
  [6, 1],
  [6, 2],
  [6, 3],
  [6, 4],
  [6, 5],
  [5, 6],
  [4, 6],
  [3, 6],
  [2, 6],
  [1, 6],
  [0, 6],
  [0, 7],
  [0, 8],
  [1, 8],
  [2, 8],
  [3, 8],
  [4, 8],
  [5, 8],
  [6, 9],
  [6, 10],
  [6, 11],
  [6, 12],
  [6, 13],
  [6, 14],
  [7, 14],
  [8, 14],
  [8, 13],
  [8, 12],
  [8, 11],
  [8, 10],
  [8, 9],
  [9, 8],
  [10, 8],
  [11, 8],
  [12, 8],
  [13, 8],
  [14, 8],
  [14, 7],
  [14, 6],
  [13, 6],
  [12, 6],
  [11, 6],
  [10, 6],
  [9, 6],
  [8, 5],
  [8, 4],
  [8, 3],
  [8, 2],
  [8, 1],
  [8, 0],
  [7, 0],
  [6, 0],
];

export const safeSquares = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
export const homeLanes: readonly (readonly Position[])[] = [
  [
    [7, 1],
    [7, 2],
    [7, 3],
    [7, 4],
    [7, 5],
    [7, 6],
  ],
  [
    [1, 7],
    [2, 7],
    [3, 7],
    [4, 7],
    [5, 7],
    [6, 7],
  ],
  [
    [7, 13],
    [7, 12],
    [7, 11],
    [7, 10],
    [7, 9],
    [7, 8],
  ],
  [
    [13, 7],
    [12, 7],
    [11, 7],
    [10, 7],
    [9, 7],
    [8, 7],
  ],
];

export interface GameState {
  readonly activePlayers: readonly Player[];
  readonly playerNames: readonly string[];
  readonly tokens: readonly PlayerTokens[];
  readonly turn: Player;
  readonly phase: Phase;
  readonly die: number | null;
  readonly lastDie: number;
  readonly rollCount: number;
  readonly sixes: number;
  readonly winner: Player | null;
  readonly rematchVotes: readonly Player[];
  readonly message: string;
}

export function newGame(
  count = 4,
  playerNames: readonly string[] = labels,
): GameState {
  return {
    activePlayers: activePlayersForCount(count),
    playerNames,
    tokens: players.map(() => Array<number>(4).fill(tokenYard)),
    turn: 0,
    phase: "roll",
    die: null,
    lastDie: 1,
    rollCount: 0,
    sixes: 0,
    winner: null,
    rematchVotes: [],
    message: "Roll a six to bring your first token onto the board.",
  };
}

export function rollDie(random = Math.random): number {
  return Math.floor(random() * 6) + 1;
}

export function sharedIndex(player: Player, progress: number): number | null {
  return progress >= 0 && progress <= 50 ? (progress + player * 13) % 52 : null;
}

export function tokenPosition(
  player: Player,
  token: number,
  progress: number,
): Position {
  if (progress === tokenYard) {
    const [row, column] = [
      [0, 0],
      [0, 9],
      [9, 9],
      [9, 0],
    ][player];
    return [row + 2 + Math.floor(token / 2) * 2, column + 2 + (token % 2) * 2];
  }

  if (progress >= 51) return homeLanes[player][progress - 51];
  return track[(progress + player * 13) % 52];
}

function opponentsAt(state: GameState, player: Player, index: number) {
  return state.activePlayers.flatMap((opponent) =>
    opponent === player
      ? []
      : state.tokens[opponent].flatMap((progress, token) =>
          sharedIndex(opponent, progress) === index
            ? [{ player: opponent, token }]
            : [],
        ),
  );
}

function blocked(state: GameState, player: Player, index: number) {
  if (safeSquares.has(index)) return false;
  const occupants = opponentsAt(state, player, index);
  return state.activePlayers.some(
    (opponent) =>
      occupants.filter((piece) => piece.player === opponent).length >= 2,
  );
}

function destination(
  state: GameState,
  token: number,
  die: number,
): number | null {
  const progress = state.tokens[state.turn][token];
  if (progress === tokenYard) return die === 6 ? 0 : null;
  if (progress >= tokenHome || progress + die > tokenHome) return null;

  for (let step = progress + 1; step <= Math.min(progress + die, 50); step++) {
    const index = sharedIndex(state.turn, step);
    if (index !== null && blocked(state, state.turn, index)) return null;
  }
  return progress + die;
}

export function legalMoves(state: GameState): number[] {
  if (state.phase !== "move" || state.die === null) return [];
  const die = state.die;
  return state.tokens[state.turn].flatMap((_, token) =>
    destination(state, token, die) === null ? [] : [token],
  );
}

export function roll(state: GameState, die: number): GameState {
  if (state.phase !== "roll" || !Number.isInteger(die) || die < 1 || die > 6) {
    return state;
  }

  const sixes = die === 6 ? state.sixes + 1 : 0;
  const player = state.playerNames[state.turn];
  const rolled = {
    ...state,
    die,
    lastDie: die,
    rollCount: state.rollCount + 1,
    sixes,
    phase: "move" as const,
    message: `${player} rolled a ${die}.`,
  };

  if (sixes === 3) {
    return {
      ...rolled,
      phase: "pass",
      message: `${player} rolled three sixes in a row. The third roll is forfeited.`,
    };
  }
  if (!legalMoves(rolled).length) {
    return {
      ...rolled,
      phase: "pass",
      message: `${player} rolled a ${die} but ${player === "You" ? "have" : "has"} no legal moves.`,
    };
  }
  return rolled;
}

function completeTurn(state: GameState, message: string): GameState {
  const extraRoll = state.die === 6 && state.sixes < 3;
  const nextPlayer =
    state.activePlayers[
      (state.activePlayers.indexOf(state.turn) + 1) % state.activePlayers.length
    ];
  return {
    ...state,
    die: null,
    phase: "roll",
    turn: extraRoll ? state.turn : nextPlayer,
    sixes: extraRoll ? state.sixes : 0,
    message: extraRoll ? `${message} Roll again!` : message,
  };
}

export function pass(state: GameState): GameState {
  if (state.phase !== "pass") return state;
  return completeTurn(state, state.message);
}

function captures(state: GameState, progress: number) {
  const index = sharedIndex(state.turn, progress);
  return index === null || safeSquares.has(index)
    ? []
    : opponentsAt(state, state.turn, index);
}

export function move(state: GameState, token: number): GameState {
  if (state.die === null || !legalMoves(state).includes(token)) return state;
  const progress = destination(state, token, state.die);
  if (progress === null) return state;

  const tokens = state.tokens.map((pieces) => [...pieces]);
  tokens[state.turn][token] = progress;
  const captured = captures(state, progress);
  for (const piece of captured) tokens[piece.player][piece.token] = tokenYard;
  const player = state.playerNames[state.turn];
  const next = { ...state, tokens };

  if (tokens[state.turn].every((piece) => piece === tokenHome)) {
    return {
      ...next,
      phase: "finished",
      winner: state.turn,
      message:
        player === "You"
          ? "All four tokens are home!"
          : `${player} brought all four tokens home.`,
    };
  }

  let message = `${player} moved token ${token + 1}.`;
  if (progress === tokenHome)
    message = `${player} brought token ${token + 1} home.`;
  else if (captured.length)
    message = `${player} captured ${captured.length === 1 ? `${colors[captured[0].player].toLowerCase()} token ${captured[0].token + 1}` : `${captured.length} tokens`}!`;
  else if (state.tokens[state.turn][token] === tokenYard)
    message = `${player} brought token ${token + 1} onto the board.`;
  return completeTurn(next, message);
}

// Presentation can traverse each legal square in order while the engine keeps
// scoring, captures and turn changes atomic at the destination.
export function movementSteps(from: number, to: number): number[] {
  if (from === tokenYard) return [to];
  return Array.from({ length: to - from }, (_, index) => from + index + 1);
}

export function computerMove(state: GameState): number | null {
  if (state.die === null) return null;
  const die = state.die;
  let bestToken: number | null = null;
  let bestScore = -Infinity;

  for (const token of legalMoves(state)) {
    const progress = destination(state, token, die);
    if (progress === null) continue;
    const index = sharedIndex(state.turn, progress);
    const onSafeSquare = index !== null && safeSquares.has(index);
    const active = state.tokens[state.turn].filter(
      (piece) => piece >= 0 && piece < tokenHome,
    ).length;

    // Favor winning tokens, captures and getting pieces out of the yard.
    // Safe squares and the private lane protect valuable advanced pieces.
    let score = progress / 6 + captures(state, progress).length * 32;
    if (progress === tokenHome) score += 60;
    else if (progress === 0) score += active < 2 ? 28 : 15;
    else if (progress >= 51) score += 13;
    else if (onSafeSquare) score += 8;
    else if (index !== null) {
      for (const opponent of state.activePlayers) {
        if (opponent === state.turn) continue;
        for (const piece of state.tokens[opponent]) {
          const opponentIndex = sharedIndex(opponent, piece);
          if (opponentIndex === null) continue;
          const distance = (index - opponentIndex + 52) % 52;
          if (distance > 0 && distance <= 6 && piece + distance <= 50)
            score -= 4;
        }
      }
    }
    if (score > bestScore) {
      bestToken = token;
      bestScore = score;
    }
  }
  return bestToken;
}

type MultiplayerAction =
  | { type: "roll"; die: number }
  | { type: "move"; token: number }
  | { type: "pass" }
  | { type: "rematch" };

export function createMultiplayerGame(count: number): GameState {
  return newGame(count, colors);
}

function actionObject(action: unknown): action is Record<string, unknown> {
  return (
    typeof action === "object" && action !== null && !Array.isArray(action)
  );
}

// The session assigns a seat to each connection. Ludo maps that ordinal to
// an active board color (two-player games use the opposite corners).
export function applyMultiplayerAction(
  state: GameState,
  seat: number,
  action: unknown,
): GameState | null {
  if (!actionObject(action)) return null;
  const player = state.activePlayers[seat];
  if (!Number.isInteger(seat) || player === undefined) return null;
  if (action.type === "rematch") {
    if (state.phase !== "finished" || state.rematchVotes.includes(player))
      return null;
    const rematchVotes = [...state.rematchVotes, player];
    return rematchVotes.length === state.activePlayers.length
      ? createMultiplayerGame(state.activePlayers.length)
      : { ...state, rematchVotes };
  }
  if (player !== state.turn) return null;

  let next: GameState;
  switch (action.type) {
    case "roll":
      if (typeof action.die !== "number") return null;
      next = roll(state, action.die);
      break;
    case "move":
      if (typeof action.token !== "number") return null;
      next = move(state, action.token);
      break;
    case "pass":
      next = pass(state);
      break;
    default:
      return null;
  }
  return next === state ? null : next;
}

function secureRoll(): number {
  const bytes = new Uint8Array(1);
  // The accepted 252 values divide evenly between the six possible faces.
  do {
    crypto.getRandomValues(bytes);
  } while (bytes[0] >= 252);
  return (bytes[0] % 6) + 1;
}

export function prepareMultiplayerAction(
  state: GameState,
  seat: number,
  request: unknown,
): MultiplayerAction | null {
  if (!actionObject(request)) return null;
  let action: MultiplayerAction;
  switch (request.type) {
    case "roll":
      if (
        state.activePlayers[seat] !== state.turn ||
        state.phase !== "roll" ||
        "die" in request
      ) {
        return null;
      }
      action = { type: "roll", die: secureRoll() };
      break;
    case "move":
      if (typeof request.token !== "number") return null;
      action = { type: "move", token: request.token };
      break;
    case "pass":
    case "rematch":
      action = { type: request.type };
      break;
    default:
      return null;
  }
  return applyMultiplayerAction(state, seat, action) ? action : null;
}
