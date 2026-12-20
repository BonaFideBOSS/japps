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
import { PlayPanel } from "@/components/play-panel";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";
import {
  applyMove,
  type Color,
  capturedPiece,
  colorOf,
  computerMove,
  type Difficulty,
  gameResult,
  inCheck,
  initialPosition,
  kindOf,
  legalMoves,
  type Move,
  makePiece,
  moveLabel,
  type Piece,
  type Position,
  pieceNames,
  positionKey,
  squareName,
} from "./engine";

interface Entry {
  ply: number;
  previous: Position;
  move: Move;
  label: string;
  captured: Piece | null;
}

interface Match {
  position: Position;
  entries: readonly Entry[];
  keys: readonly string[];
}

const glyphs = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
const whiteSquares = Array.from({ length: 64 }, (_, square) => square);
const blackSquares = [...whiteSquares].reverse();
const colorName = (color: Color) => (color === "w" ? "White" : "Black");

function freshMatch(): Match {
  const position = initialPosition();
  return { position, entries: [], keys: [positionKey(position)] };
}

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
  const [match, setMatch] = useState(freshMatch);
  const [player, setPlayer] = useState<Color>("w");
  const [difficulty, setDifficulty] = useState<Difficulty>("standard");
  const [selected, setSelected] = useState<number | null>(null);
  const [focused, setFocused] = useState(52);
  const [promotion, setPromotion] = useState<readonly Move[]>([]);
  const [resigned, setResigned] = useState(false);
  const boardRef = useRef<HTMLElement>(null);
  const promotionRef = useRef<HTMLButtonElement>(null);
  const revision = useRef(0);
  const sound = useGameSound();
  const { play } = sound;
  const { position, entries, keys } = match;
  const moves = useMemo(() => legalMoves(position), [position]);
  const result = gameResult(position, keys, moves);
  const check = inCheck(position);
  const finished = Boolean(result || resigned);
  const thinking = position.turn !== player && !finished;
  const latest = entries.at(-1);
  const targets = new Set(
    moves.filter((move) => selected === move.from).map((move) => move.to),
  );
  const squares = player === "w" ? whiteSquares : blackSquares;
  const visibleMoves = Array.from(
    { length: Math.ceil(entries.length / 2) },
    (_, index) => ({
      number: index + 1,
      white: entries[index * 2].label,
      black: entries[index * 2 + 1]?.label ?? "",
    }),
  ).reverse();

  const place = useCallback(
    (move: Move) => {
      const next = applyMove(position, move);
      const captured = capturedPiece(position, move);
      const nextKeys = [...keys, positionKey(next)];
      const nextResult = gameResult(next, nextKeys);
      setMatch({
        position: next,
        keys: nextKeys,
        entries: [
          ...entries,
          {
            ply: entries.length + 1,
            previous: position,
            move,
            label: moveLabel(position, move, next),
            captured,
          },
        ],
      });
      setSelected(null);
      setPromotion([]);
      if (nextResult?.type === "checkmate")
        play(nextResult.winner === player ? "win" : "lose");
      else if (nextResult || captured || inCheck(next)) play("merge");
      else play("move");
    },
    [position, keys, entries, player, play],
  );

  useEffect(() => {
    if (!thinking) return;
    const currentRevision = revision.current;
    const timer = window.setTimeout(() => {
      if (revision.current !== currentRevision) return;
      const move = computerMove(position, difficulty);
      if (move) place(move);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [thinking, difficulty, position, place]);

  useEffect(() => {
    if (promotion.length) promotionRef.current?.focus();
  }, [promotion]);

  function reset(side = player) {
    revision.current++;
    setMatch(freshMatch());
    setSelected(null);
    setFocused(side === "w" ? 52 : 12);
    setPromotion([]);
    setResigned(false);
    play("reset");
  }

  function undo() {
    // Restore the last position where the human could choose a move, even
    // when the computer has not answered yet.
    const index = entries.findLastIndex(
      (entry) => entry.previous.turn === player,
    );
    if (index < 0) return;
    revision.current++;
    const previous = entries[index].previous;
    setMatch({
      position: previous,
      entries: entries.slice(0, index),
      keys: keys.slice(0, index + 1),
    });
    setSelected(null);
    setFocused(entries[index].move.from);
    setPromotion([]);
    setResigned(false);
    play("reset");
  }

  function activate(square: number) {
    setFocused(square);
    if (thinking || finished || promotion.length) return;
    if (selected === square) {
      setSelected(null);
      return;
    }
    const piece = position.board[square];
    if (piece && colorOf(piece) === player) {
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

  let status = thinking
    ? "Computer is thinking…"
    : check
      ? "Your king is in check!"
      : "Your move";
  if (result?.type === "checkmate")
    status =
      result.winner === player
        ? "Checkmate! You win!"
        : "Checkmate! Computer wins.";
  else if (result?.type === "draw") status = `Draw · ${result.reason}`;
  else if (resigned) status = "You resigned. Computer wins.";
  else if (promotion.length) status = "Choose a promotion";
  else if (thinking && check) status = "Computer is in check…";

  const userMoves = entries.some((entry) => entry.previous.turn === player);

  return (
    <PlayPanel
      toolbar={
        <>
          <div className="game-setting">
            <label htmlFor="chess-color">Play as</label>
            <Select
              value={player}
              onValueChange={(value) => {
                const side = value as Color;
                if (side === player) return;
                setPlayer(side);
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
          <GameControls sound={sound} onReset={() => reset()} />
          <div className="chess-actions">
            <Button variant="outline" disabled={!userMoves} onClick={undo}>
              <Undo2 /> Undo
            </Button>
            <Button
              variant="outline"
              disabled={finished}
              onClick={() => {
                revision.current++;
                setResigned(true);
                setSelected(null);
                setPromotion([]);
                play("lose");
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
          {([player, player === "w" ? "b" : "w"] as const).map((color) => {
            const captures = entries.filter(
              (entry) => entry.previous.turn === color && entry.captured,
            );
            return (
              <div key={color} className="chess-captures">
                <span>
                  {color === player ? "You" : "Computer"} · {colorName(color)}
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
            const target = !finished && !thinking && targets.has(square);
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
                aria-disabled={
                  finished || thinking || Boolean(promotion.length)
                }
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
                      >
                        <ChessPiece piece={makePiece(player, move.promotion)} />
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
        <p className="board-hint">
          {finished
            ? "Start a new game or undo your last move."
            : thinking
              ? "Your opponent is choosing a move."
              : "Select a piece, then a highlighted square. Use arrow keys and Enter to play."}
        </p>
      </div>
    </PlayPanel>
  );
}
