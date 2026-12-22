"use client";

import "./game.css";
import { Bot, Crown, Flag, Undo2 } from "lucide-react";
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { GameControls } from "@/components/game-controls";
import {
  GameModeSelect,
  MultiplayerLobby,
} from "@/components/multiplayer-lobby";
import { PlayPanel } from "@/components/play-panel";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type GameMode,
  isNetworkMode,
  useInvitationMode,
  useMultiplayer,
} from "@/lib/multiplayer/use-multiplayer";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";
import {
  applyChessAction,
  type ChessAction,
  type Color,
  colorOf,
  colorSeat,
  computerMove,
  type Difficulty,
  freshMatch,
  gameResult,
  inCheck,
  kindOf,
  legalMoves,
  type Match,
  type Move,
  makePiece,
  opposite,
  type Piece,
  pieceNames,
  seatColor,
  squareName,
} from "./engine";

const glyphs = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
const whiteSquares = Array.from({ length: 64 }, (_, square) => square);
const blackSquares = [...whiteSquares].reverse();
const colorName = (color: Color) => (color === "w" ? "White" : "Black");
const allowedPlayerCounts = [2];

function pieceDescription(piece: Piece) {
  return `${colorName(colorOf(piece))} ${pieceNames[kindOf(piece)]}`;
}

function ChessPiece({
  piece,
  animated = false,
}: {
  piece: Piece;
  animated?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "chess-piece",
        `chess-piece-${colorOf(piece)}`,
        animated && "chess-piece-arrival",
      )}
    >
      {glyphs[kindOf(piece)]}
    </span>
  );
}

export function ChessGame() {
  const [mode, setMode] = useState<GameMode>("computer");
  const [localMatch, setLocalMatch] = useState(freshMatch);
  const localMatchRef = useRef(localMatch);
  const [chosenSide, setChosenSide] = useState<Color>("w");
  const [difficulty, setDifficulty] = useState<Difficulty>("standard");
  const [selected, setSelected] = useState<number | null>(null);
  const [focused, setFocused] = useState(52);
  const [promotion, setPromotion] = useState<readonly Move[]>([]);
  const boardRef = useRef<HTMLElement>(null);
  const promotionRef = useRef<HTMLButtonElement>(null);
  const revision = useRef(0);
  const sound = useGameSound();
  const { play } = sound;
  const session = useMultiplayer<Match>({
    game: "chess",
    mode,
    playerCount: 2,
    allowedPlayerCounts,
    createState: freshMatch,
    applyAction: applyChessAction,
  });
  const networked = isNetworkMode(mode);
  const lobby = networked && session.status !== "playing";
  const match = (networked && session.state) || localMatch;
  const { position, entries, keys, resigned, rematchVotes } = match;
  const player = networked ? seatColor(session.seat ?? 0) : chosenSide;
  const boardSide = mode === "local" ? "w" : player;
  const activeColor = mode === "local" ? position.turn : player;
  const moves = useMemo(() => legalMoves(position), [position]);
  const result = gameResult(position, keys, moves);
  const check = inCheck(position);
  const finished = Boolean(result || resigned);
  const thinking = mode === "computer" && position.turn !== player && !finished;
  const waitingForOpponent = networked && position.turn !== player && !finished;
  const canMove =
    !finished && !lobby && !thinking && !waitingForOpponent && !session.pending;
  const latest = entries.at(-1);
  const targets = new Set(
    moves.filter((move) => selected === move.from).map((move) => move.to),
  );
  const squares = boardSide === "w" ? whiteSquares : blackSquares;
  const visibleMoves = Array.from(
    { length: Math.ceil(entries.length / 2) },
    (_, index) => ({
      number: index + 1,
      white: entries[index * 2].label,
      black: entries[index * 2 + 1]?.label ?? "",
    }),
  ).reverse();

  useInvitationMode("chess", setMode);

  useEffect(() => {
    setFocused(boardSide === "w" ? 52 : 12);
  }, [boardSide]);

  const publishLocal = useCallback((next: Match) => {
    localMatchRef.current = next;
    setLocalMatch(next);
  }, []);

  const actLocally = useCallback(
    (seat: number, action: ChessAction) => {
      const next = applyChessAction(localMatchRef.current, seat, action);
      if (!next) return false;
      publishLocal(next);
      return true;
    },
    [publishLocal],
  );

  function act(action: ChessAction) {
    return networked
      ? session.sendAction(action)
      : actLocally(colorSeat(activeColor), action);
  }

  function place(move: Move) {
    if (!canMove || !act({ type: "move", move })) return;
    setSelected(null);
    setPromotion([]);
  }

  useEffect(() => {
    if (!thinking) return;
    const currentRevision = revision.current;
    const timer = window.setTimeout(() => {
      if (revision.current !== currentRevision) return;
      const move = computerMove(position, difficulty);
      if (move) actLocally(colorSeat(position.turn), { type: "move", move });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [thinking, difficulty, position, actLocally]);

  const previousMatch = useRef(match);
  useEffect(() => {
    const previous = previousMatch.current;
    previousMatch.current = match;
    if (previous === match) return;
    if (
      previous.position !== match.position ||
      previous.resigned !== resigned
    ) {
      setSelected(null);
      setPromotion([]);
    }
    if (resigned && resigned !== previous.resigned) {
      play(mode === "local" || resigned !== player ? "win" : "lose");
    } else if (entries.length > previous.entries.length) {
      if (result?.type === "checkmate")
        play(mode === "local" || result.winner === player ? "win" : "lose");
      else if (result || latest?.captured || check) play("merge");
      else play("move");
    } else if (networked && !resigned && !entries.length) {
      play("reset");
    }
  }, [
    match,
    resigned,
    entries.length,
    player,
    mode,
    result,
    latest,
    check,
    networked,
    play,
  ]);

  useEffect(() => {
    if (promotion.length) promotionRef.current?.focus();
  }, [promotion]);

  function reset(side = chosenSide) {
    revision.current++;
    publishLocal(freshMatch());
    setSelected(null);
    setFocused(side === "w" ? 52 : 12);
    setPromotion([]);
    play("reset");
  }

  function changeMode(next: GameMode) {
    if (next === mode) return;
    session.leave();
    reset(next === "computer" ? chosenSide : "w");
    setMode(next);
  }

  function undo() {
    if (networked) return;
    // Against the computer, go back to the human's last decision; on a shared
    // device, take back just the preceding move.
    const index =
      mode === "local"
        ? entries.length - 1
        : entries.findLastIndex((entry) => entry.previous.turn === player);
    if (index < 0) return;
    revision.current++;
    const previous = entries[index].previous;
    publishLocal({
      position: previous,
      entries: entries.slice(0, index),
      keys: keys.slice(0, index + 1),
      resigned: null,
      rematchVotes: [],
    });
    setSelected(null);
    setFocused(entries[index].move.from);
    setPromotion([]);
    play("reset");
  }

  function activate(square: number) {
    setFocused(square);
    if (!canMove || promotion.length) return;
    if (selected === square) {
      setSelected(null);
      return;
    }
    const piece = position.board[square];
    if (piece && colorOf(piece) === activeColor) {
      setSelected(square);
      return;
    }
    const choices = moves.filter(
      (move) => selected === move.from && square === move.to,
    );
    if (choices.length > 1) setPromotion(choices);
    else if (choices.length === 1) place(choices[0]);
    else setSelected(null);
  }

  function focusSquare(square: number) {
    setFocused(square);
    boardRef.current
      ?.querySelector<HTMLButtonElement>(`[data-square="${square}"]`)
      ?.focus();
  }

  function keyboard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const row = Math.floor(index / 8);
    const col = index % 8;
    let next = index;
    switch (event.key) {
      case "ArrowLeft":
        next = row * 8 + Math.max(0, col - 1);
        break;
      case "ArrowRight":
        next = row * 8 + Math.min(7, col + 1);
        break;
      case "ArrowUp":
        next = Math.max(0, row - 1) * 8 + col;
        break;
      case "ArrowDown":
        next = Math.min(7, row + 1) * 8 + col;
        break;
      case "Home":
        next = row * 8;
        break;
      case "End":
        next = row * 8 + 7;
        break;
      case "Escape":
        setSelected(null);
        return;
      default:
        return;
    }
    event.preventDefault();
    focusSquare(squares[next]);
  }

  const opponentName = networked ? "Opponent" : "Computer";
  const playerLabel = (color: Color) =>
    mode === "local"
      ? colorName(color)
      : color === player
        ? "You"
        : opponentName;
  const winnerLabel = (color: Color) =>
    mode !== "local" && color === player
      ? "You win!"
      : `${playerLabel(color)} wins!`;
  let status =
    mode === "local" ? `${colorName(position.turn)}’s turn` : "Your move";
  if (check)
    status =
      mode === "local"
        ? `${colorName(position.turn)} is in check!`
        : "Your king is in check!";
  if (thinking)
    status = check ? "Computer is in check…" : "Computer is thinking…";
  if (waitingForOpponent)
    status = check ? "Opponent is in check…" : "Opponent’s move";
  if (result?.type === "checkmate")
    status = `Checkmate! ${winnerLabel(result.winner)}`;
  else if (result?.type === "draw") status = `Draw · ${result.reason}`;
  else if (resigned)
    status = `${playerLabel(resigned)} resigned. ${winnerLabel(opposite(resigned))}`;
  else if (promotion.length) status = "Choose a promotion";
  else if (session.pending) status = "Sending move…";

  const userMoves =
    mode === "local"
      ? entries.length > 0
      : entries.some((entry) => entry.previous.turn === player);
  const votedForRematch = rematchVotes.includes(player);

  if (lobby) {
    return (
      <PlayPanel
        toolbar={
          <GameModeSelect
            id="chess-mode"
            value={mode}
            onValueChange={changeMode}
          />
        }
        details={
          <p className="sidebar-hint">
            White and Black are assigned when players connect.
          </p>
        }
      >
        <MultiplayerLobby session={session} />
      </PlayPanel>
    );
  }

  return (
    <PlayPanel
      toolbar={
        <>
          <GameModeSelect
            id="chess-mode"
            value={mode}
            onValueChange={changeMode}
          />
          {mode === "computer" && (
            <>
              <div className="game-setting">
                <label htmlFor="chess-color">Play as</label>
                <Select
                  value={chosenSide}
                  onValueChange={(value) => {
                    const side = value as Color;
                    if (side === chosenSide) return;
                    setChosenSide(side);
                    reset(side);
                  }}
                >
                  <SelectTrigger id="chess-color">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="w">White</SelectItem>
                    <SelectItem value="b">Black</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="game-setting">
                <label htmlFor="chess-difficulty">Computer difficulty</label>
                <Select
                  value={difficulty}
                  onValueChange={(value) => setDifficulty(value as Difficulty)}
                >
                  <SelectTrigger id="chess-difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="expert">Expert</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          {networked && (
            <span className="sidebar-hint">Playing as {colorName(player)}</span>
          )}
          <GameControls
            sound={sound}
            onReset={() =>
              networked ? act({ type: "rematch" }) : reset(boardSide)
            }
            resetLabel={
              networked
                ? votedForRematch
                  ? "Rematch requested"
                  : rematchVotes.length
                    ? "Accept rematch"
                    : "Rematch"
                : undefined
            }
            resetDisabled={
              networked && (!finished || votedForRematch || session.pending)
            }
          />
          <div className="chess-actions">
            {networked ? (
              <Button variant="outline" onClick={() => session.leave()}>
                Leave match
              </Button>
            ) : (
              <Button variant="outline" disabled={!userMoves} onClick={undo}>
                <Undo2 /> Undo
              </Button>
            )}
            <Button
              variant="outline"
              disabled={finished || session.pending}
              onClick={() => {
                revision.current++;
                if (act({ type: "resign" })) {
                  setSelected(null);
                  setPromotion([]);
                }
              }}
            >
              <Flag /> Resign
            </Button>
          </div>
        </>
      }
      details={
        <>
          <h2>Captured pieces</h2>
          {([boardSide, opposite(boardSide)] as const).map((color) => {
            const captures = entries.filter(
              (entry) => entry.previous.turn === color && entry.captured,
            );
            return (
              <div key={color} className="chess-captures">
                <span>
                  {mode === "local"
                    ? colorName(color)
                    : `${playerLabel(color)} · ${colorName(color)}`}
                </span>
                <div
                  className="chess-capture-pieces"
                  role="img"
                  aria-label={
                    captures.length
                      ? captures
                          .map(
                            ({ captured }) =>
                              captured && pieceDescription(captured),
                          )
                          .join(", ")
                      : "None"
                  }
                >
                  {captures.length ? (
                    captures.map(
                      ({ captured, ply }) =>
                        captured && <ChessPiece key={ply} piece={captured} />,
                    )
                  ) : (
                    <span>—</span>
                  )}
                </div>
              </div>
            );
          })}
          <h2>Move history</h2>
          <div className="chess-history">
            {visibleMoves.length ? (
              <table>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">White</th>
                    <th scope="col">Black</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleMoves.map(({ number, white, black }) => (
                    <tr key={number}>
                      <th scope="row">{number}</th>
                      <td>{white}</td>
                      <td>{black || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="sidebar-hint">Your moves will appear here.</p>
            )}
          </div>
          <p className="sidebar-hint">
            Checkmate the opposing king to win. Threefold repetition and the
            fifty-move rule end the game in a draw.
          </p>
        </>
      }
    >
      <div className="play-area chess-area">
        <div
          className={cn(
            "turn-banner chess-status",
            thinking && "chess-thinking",
            finished && "chess-finished",
            check && !finished && "chess-in-check",
          )}
          role="status"
          aria-live="polite"
        >
          {thinking ? <Bot size={22} /> : <Crown size={22} />}
          {status}
        </div>
        <section
          className="chess-board"
          ref={boardRef}
          aria-label="Chess board"
        >
          {squares.map((square, index) => {
            const piece = position.board[square];
            const row = Math.floor(square / 8);
            const col = square % 8;
            const target = canMove && targets.has(square);
            const isChecked = check && piece === makePiece(position.turn, "k");
            const isLast =
              latest?.move.from === square || latest?.move.to === square;
            return (
              <button
                key={square}
                type="button"
                data-square={square}
                tabIndex={focused === square ? 0 : -1}
                aria-label={`${squareName(square)}, ${piece ? pieceDescription(piece) : "empty"}${target ? ", legal move" : ""}`}
                aria-pressed={selected === square}
                aria-disabled={!canMove || Boolean(promotion.length)}
                className={cn(
                  "chess-square",
                  (row + col) % 2 === 0 ? "chess-light" : "chess-dark",
                  isLast && "chess-last",
                  selected === square && "chess-selected",
                  isChecked && "chess-checked",
                  target && (piece ? "chess-capture-target" : "chess-target"),
                )}
                onFocus={() => setFocused(square)}
                onClick={() => activate(square)}
                onKeyDown={(event) => keyboard(event, index)}
              >
                {index % 8 === 0 && (
                  <span
                    aria-hidden="true"
                    className="chess-coordinate chess-rank"
                  >
                    {8 - row}
                  </span>
                )}
                {index >= 56 && (
                  <span
                    aria-hidden="true"
                    className="chess-coordinate chess-file"
                  >
                    {"abcdefgh"[col]}
                  </span>
                )}
                {piece && (
                  <ChessPiece
                    piece={piece}
                    animated={latest?.move.to === square}
                    key={`${piece}-${latest?.move.to === square ? entries.length : "still"}`}
                  />
                )}
              </button>
            );
          })}
          {promotion.length > 0 && (
            <section className="chess-promotion" aria-label="Pawn promotion">
              <strong>Promote your pawn</strong>
              <div className="chess-promotion-options">
                {promotion.map(
                  (move, index) =>
                    move.promotion && (
                      <Button
                        key={move.promotion}
                        ref={index === 0 ? promotionRef : undefined}
                        variant="outline"
                        aria-label={`Promote to ${pieceNames[move.promotion]}`}
                        onClick={() => {
                          place(move);
                          focusSquare(move.to);
                        }}
                        disabled={!canMove}
                      >
                        <ChessPiece
                          piece={makePiece(activeColor, move.promotion)}
                        />
                      </Button>
                    ),
                )}
              </div>
              <Button
                variant="ghost"
                onClick={() => {
                  setPromotion([]);
                  focusSquare(promotion[0].from);
                }}
              >
                Cancel
              </Button>
            </section>
          )}
        </section>
        {networked && session.error ? (
          <p className="board-hint chess-network-error" role="alert">
            {session.error}
          </p>
        ) : (
          <p className="board-hint">
            {finished
              ? networked
                ? "Request a rematch to play again."
                : "Start a new game or undo your last move."
              : thinking || waitingForOpponent
                ? "Your opponent is choosing a move."
                : "Select a piece, then a highlighted square. Use arrow keys and Enter to play."}
          </p>
        )}
      </div>
    </PlayPanel>
  );
}
