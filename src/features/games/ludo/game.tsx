"use client";

import "./game.css";
import { Star, Trophy } from "lucide-react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { GameControls } from "@/components/game-controls";
import { PlayPanel } from "@/components/play-panel";
import { Button } from "@/components/ui/button";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";
import {
  colors,
  computerMove,
  type GameState,
  homeLanes,
  labels,
  legalMoves,
  move,
  movementSteps,
  newGame,
  type Player,
  pass,
  players,
  roll,
  rollDie,
  safeSquares,
  tokenHome,
  tokenPosition,
  tokenYard,
  track,
} from "./engine";

const colorClasses = ["ludo-red", "ludo-green", "ludo-yellow", "ludo-blue"];
const yardCorners = [
  [1, 1],
  [1, 10],
  [10, 10],
  [10, 1],
];
const tokenNumbers = [0, 1, 2, 3];
const pipPositions = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const dicePips = [
  [4],
  [0, 8],
  [0, 4, 8],
  [0, 2, 6, 8],
  [0, 2, 4, 6, 8],
  [0, 2, 3, 5, 6, 8],
];

const dieFaces = [
  { value: 1, transform: "translateZ(var(--die-depth))", x: 0, y: 0 },
  {
    value: 2,
    transform: "rotateX(90deg) translateZ(var(--die-depth))",
    x: -90,
    y: 0,
  },
  {
    value: 3,
    transform: "rotateY(90deg) translateZ(var(--die-depth))",
    x: 0,
    y: -90,
  },
  {
    value: 4,
    transform: "rotateY(-90deg) translateZ(var(--die-depth))",
    x: 0,
    y: 90,
  },
  {
    value: 5,
    transform: "rotateX(-90deg) translateZ(var(--die-depth))",
    x: 90,
    y: 0,
  },
  {
    value: 6,
    transform: "rotateX(180deg) translateZ(var(--die-depth))",
    x: 180,
    y: 0,
  },
];

function Dice({
  value,
  rolling,
  canRoll,
  onRoll,
}: {
  value: number;
  rolling: boolean;
  canRoll: boolean;
  onRoll: () => void;
}) {
  const face = dieFaces[value - 1];
  return (
    <Button
      variant="ghost"
      className={cn("ludo-dice-control", rolling && "ludo-dice-rolling")}
      aria-label={
        rolling
          ? "Dice rolling"
          : canRoll
            ? "Roll dice"
            : `Dice showing ${value}`
      }
      disabled={!canRoll}
      onClick={onRoll}
    >
      <span className="ludo-die-scene" aria-hidden="true">
        <span className="ludo-die-shadow" />
        <span className="ludo-die-hop">
          <span className="ludo-die-tilt">
            <span
              className="ludo-die-cube"
              style={
                {
                  "--die-final-x": `${face.x}deg`,
                  "--die-final-y": `${face.y}deg`,
                } as CSSProperties
              }
            >
              {dieFaces.map((side) => (
                <span
                  key={side.value}
                  className="ludo-die-face"
                  style={{ transform: side.transform }}
                >
                  {pipPositions.map((index) => (
                    <span
                      key={index}
                      className={
                        dicePips[side.value - 1].includes(index)
                          ? "ludo-pip"
                          : undefined
                      }
                    />
                  ))}
                </span>
              ))}
            </span>
          </span>
        </span>
      </span>
      <span className="ludo-die-label">
        {rolling ? "Rolling…" : canRoll ? "Roll dice" : value}
      </span>
    </Button>
  );
}

type Animation =
  | { type: "roll"; value: number }
  | {
      type: "move";
      player: Player;
      token: number;
      steps: readonly number[];
      stepIndex: number;
      next: GameState;
    };

interface RoundView {
  game: GameState;
  animation: Animation | null;
}

interface MoveFeedback {
  token: number;
  message: string;
}

function freshRound(): RoundView {
  return { game: newGame(), animation: null };
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function invalidMoveMessage(
  game: GameState,
  token: number,
  animation: Animation | null,
) {
  if (animation?.type === "roll") return "Wait for the die to land.";
  if (animation?.type === "move") return "Wait for the token to land.";
  if (game.phase === "finished") return "Start a new game for another match.";
  if (game.turn !== 0) return `It’s ${labels[game.turn]}’s turn.`;
  if (game.phase === "roll") return "Roll the dice before choosing a token.";
  if (game.phase === "pass") return "No tokens can move on this roll.";
  const progress = game.tokens[0][token];
  if (progress === tokenHome) return `Token ${token + 1} is already home.`;
  if (progress === tokenYard) return "Roll a six to leave the yard.";
  if (game.die !== null && progress + game.die > tokenHome)
    return "This token needs an exact roll to reach home.";
  return "An opposing blockade is in this token’s path.";
}

interface BoardPiece {
  player: Player;
  token: number;
  row: number;
  column: number;
  moving: boolean;
}

function Board({
  game,
  legal,
  animation,
  feedback,
  onMove,
}: {
  game: GameState;
  legal: number[];
  animation: Animation | null;
  feedback: MoveFeedback | null;
  onMove: (token: number) => void;
}) {
  const positions = new Map<string, BoardPiece[]>();
  for (const player of players) {
    for (const token of tokenNumbers) {
      const moving =
        animation?.type === "move" &&
        animation.player === player &&
        animation.token === token;
      const progress = moving
        ? animation.steps[animation.stepIndex]
        : game.tokens[player][token];
      const [row, column] = tokenPosition(player, token, progress);
      const key = `${row}-${column}`;
      const group = positions.get(key) ?? [];
      group.push({ player, token, row, column, moving });
      positions.set(key, group);
    }
  }

  const pieces = [...positions.values()].flatMap((group) =>
    group.map((piece, index) => {
      const columns = Math.ceil(Math.sqrt(group.length));
      const rows = Math.ceil(group.length / columns);
      const size = columns > 1 ? 5.8 / columns : 5.65;
      const columnOffset =
        columns > 1 ? ((index % columns) - (columns - 1) / 2) / columns : 0;
      const rowOffset =
        rows > 1 ? (Math.floor(index / columns) - (rows - 1) / 2) / rows : 0;
      // One expanded tap target covers a tight stack. Individual tokens remain
      // separate keyboard controls and are layered above the expanded target.
      const leadingLegal = group.find(
        (candidate) =>
          candidate.player === 0 && legal.includes(candidate.token),
      );
      return {
        ...piece,
        expanded: piece === leadingLegal,
        stacked: group.length > 1,
        style: {
          top: `${((piece.row + 0.5 + rowOffset) * 100) / 15}%`,
          left: `${((piece.column + 0.5 + columnOffset) * 100) / 15}%`,
          width: `${size}%`,
          fontSize: `${Math.min(2.5, size * 0.6)}cqw`,
        },
      };
    }),
  );
  // Keep keys and DOM order stable while tokens change positions during moves.
  pieces.sort((a, b) => a.player * 4 + a.token - (b.player * 4 + b.token));

  return (
    <section className="ludo-board" aria-label="Ludo board">
      <div className="ludo-board-grid" aria-hidden="true">
        {players.map((player) => (
          <div
            key={player}
            className={cn(
              "ludo-yard",
              colorClasses[player],
              game.turn === player ? "ludo-yard-active" : "ludo-yard-idle",
            )}
            style={{
              gridRow: `${yardCorners[player][0]} / span 6`,
              gridColumn: `${yardCorners[player][1]} / span 6`,
            }}
          >
            <span>
              {labels[player]}{" "}
              {game.turn === player && <i className="ludo-active-dot" />}
            </span>
            <div className="ludo-yard-pads">
              {tokenNumbers.map((token) => (
                <i key={token} />
              ))}
            </div>
          </div>
        ))}
        {track.map(([row, column], index) => {
          const start = players.find((player) => player * 13 === index);
          return (
            <div
              key={`${row}-${column}`}
              className={cn(
                "ludo-square",
                start !== undefined && colorClasses[start],
                start !== undefined && "ludo-start",
                start === game.turn && "ludo-path-active",
                safeSquares.has(index) && "ludo-safe",
              )}
              style={{ gridRow: row + 1, gridColumn: column + 1 }}
            >
              {safeSquares.has(index) && (
                <Star fill="currentColor" strokeWidth={0} />
              )}
            </div>
          );
        })}
        {players.flatMap((player) =>
          homeLanes[player]
            .slice(0, -1)
            .map(([row, column]) => (
              <div
                key={`${row}-${column}`}
                className={cn(
                  "ludo-square",
                  "ludo-lane",
                  colorClasses[player],
                  game.turn === player && "ludo-path-active",
                )}
                style={{ gridRow: row + 1, gridColumn: column + 1 }}
              />
            )),
        )}
        <div className="ludo-center">
          <Trophy />
        </div>
      </div>
      {pieces.map(({ player, token, style, moving, expanded, stacked }) => {
        const canMove = player === 0 && legal.includes(token);
        const className = cn(
          "ludo-token",
          colorClasses[player],
          canMove && "ludo-token-legal",
          expanded && "ludo-token-expanded",
          stacked && "ludo-token-stacked",
          moving && "ludo-token-moving",
          player === 0 && feedback?.token === token && "ludo-token-invalid",
        );
        return player === 0 ? (
          <button
            key={`${player}-${token}`}
            className={className}
            style={style}
            type="button"
            aria-label={`Move red token ${token + 1}`}
            aria-disabled={!canMove}
            onClick={() => onMove(token)}
          >
            {token + 1}
          </button>
        ) : (
          <span
            key={`${player}-${token}`}
            className={className}
            style={style}
            aria-hidden="true"
          >
            {token + 1}
          </span>
        );
      })}
    </section>
  );
}

function countHome(tokens: readonly number[]) {
  return tokens.filter((progress) => progress === tokenHome).length;
}

function moveSound(previous: GameState, next: GameState) {
  if (next.winner !== null) return next.winner === 0 ? "win" : "lose";
  if (
    countHome(next.tokens[previous.turn]) >
      countHome(previous.tokens[previous.turn]) ||
    next.tokens.some(
      (tokens, player) =>
        player !== previous.turn &&
        tokens.some(
          (progress, token) =>
            progress === tokenYard &&
            previous.tokens[player][token] !== tokenYard,
        ),
    )
  )
    return "merge";
  return "move";
}

export function Ludo() {
  const [view, setView] = useState(freshRound);
  const latestView = useRef(view);
  const [feedback, setFeedback] = useState<MoveFeedback | null>(null);
  const { game, animation } = view;
  const sound = useGameSound();
  const { play } = sound;
  const canRoll = !animation && game.turn === 0 && game.phase === "roll";
  const legal = !animation && game.turn === 0 ? legalMoves(game) : [];
  const activePlayer = game.winner ?? game.turn;

  // Update the authoritative view synchronously before React renders so fast
  // clicks, keyboard repeats and delayed bot callbacks cannot start a second
  // roll or move while an earlier animation is in flight.
  const publish = useCallback((next: RoundView) => {
    latestView.current = next;
    setView(next);
    setFeedback(null);
  }, []);

  const startRoll = useCallback(
    (current: RoundView) => {
      if (current.animation || current.game.phase !== "roll") return;
      publish({
        game: current.game,
        animation: { type: "roll", value: rollDie() },
      });
      play("dice");
    },
    [play, publish],
  );

  const startMove = useCallback(
    (current: RoundView, token: number) => {
      if (current.animation || !legalMoves(current.game).includes(token))
        return;
      const game = current.game;
      const next = move(game, token);
      const destination = next.tokens[game.turn][token];
      const steps = prefersReducedMotion()
        ? [destination]
        : movementSteps(game.tokens[game.turn][token], destination);
      publish({
        game,
        animation: {
          type: "move",
          player: game.turn,
          token,
          steps,
          stepIndex: 0,
          next,
        },
      });
      play("step");
    },
    [play, publish],
  );

  function reset() {
    publish(freshRound());
    play("reset");
  }

  function rollForPlayer() {
    const current = latestView.current;
    if (current.game.turn === 0) startRoll(current);
  }

  function moveForPlayer(token: number) {
    const current = latestView.current;
    if (
      current.animation ||
      current.game.turn !== 0 ||
      !legalMoves(current.game).includes(token)
    ) {
      setFeedback({
        token,
        message: invalidMoveMessage(current.game, token, current.animation),
      });
      return;
    }
    startMove(current, token);
  }

  useEffect(() => {
    if (
      game.phase === "finished" ||
      (!animation && game.turn === 0 && game.phase !== "pass")
    )
      return;

    const delay =
      animation?.type === "roll"
        ? 780
        : animation?.type === "move"
          ? 132
          : game.phase === "pass"
            ? 540
            : 360;
    const timer = window.setTimeout(() => {
      if (latestView.current !== view) return;
      if (animation?.type === "roll") {
        publish({ game: roll(game, animation.value), animation: null });
      } else if (animation?.type === "move") {
        if (animation.stepIndex + 1 < animation.steps.length) {
          publish({
            game,
            animation: { ...animation, stepIndex: animation.stepIndex + 1 },
          });
          play("step");
        } else {
          publish({ game: animation.next, animation: null });
          const outcome = moveSound(game, animation.next);
          if (outcome !== "move") play(outcome);
        }
      } else if (game.phase === "pass") {
        publish({ game: pass(game), animation: null });
      } else if (game.phase === "roll") {
        startRoll(view);
      } else {
        const token = computerMove(game);
        if (token !== null) startMove(view, token);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [game, animation, play, publish, startMove, startRoll, view]);

  const playerName =
    game.turn === 0 ? "Your turn" : `${labels[game.turn]}’s turn`;
  let status = playerName;
  let instruction = "";
  if (game.phase === "finished") {
    status = game.winner === 0 ? "You win!" : `${labels[activePlayer]} wins!`;
    instruction = "Start a new game for another match.";
  } else if (animation?.type === "roll") {
    instruction = "Rolling the dice…";
  } else if (animation?.type === "move") {
    instruction = `Moving token ${animation.token + 1}…`;
  } else if (game.phase === "roll") {
    instruction = game.turn === 0 ? "Roll the dice." : "Get ready…";
  } else if (game.phase === "move") {
    instruction =
      game.turn === 0 ? "Choose a glowing red token." : "Choosing a token…";
  } else {
    instruction = "No legal moves. Passing…";
  }

  return (
    <PlayPanel
      toolbar={<GameControls sound={sound} onReset={reset} />}
      details={
        <>
          <h2>Players</h2>
          <div className="ludo-players">
            {players.map((player) => {
              const home = countHome(game.tokens[player]);
              const racing = game.tokens[player].filter(
                (progress) => progress >= 0 && progress < tokenHome,
              ).length;
              return (
                <div
                  key={player}
                  className={cn(
                    "ludo-player",
                    colorClasses[player],
                    game.turn === player &&
                      game.phase !== "finished" &&
                      "ludo-player-active",
                  )}
                >
                  <div className="ludo-player-info">
                    <span className="ludo-player-dot" />
                    <div>
                      <strong>
                        {labels[player]} <small>({colors[player]})</small>
                      </strong>
                      <span className="ludo-player-progress">
                        {racing} racing · {4 - racing - home} in yard
                      </span>
                    </div>
                  </div>
                  <div className="ludo-player-home">
                    <strong aria-hidden="true">{home}/4</strong>
                    <span aria-hidden="true">Home</span>
                    <span className="sr-only">{home} of 4 tokens home</span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="sidebar-hint">
            Star squares are safe. Two or more matching tokens on an unprotected
            square form a blockade that opponents can’t pass or capture.
          </p>
        </>
      }
    >
      <div className="play-area ludo-area">
        <Board
          game={game}
          legal={legal}
          animation={animation}
          feedback={feedback}
          onMove={moveForPlayer}
        />
        <div className="ludo-action-bar">
          <Dice
            value={animation?.type === "roll" ? animation.value : game.lastDie}
            rolling={animation?.type === "roll"}
            canRoll={canRoll}
            onRoll={rollForPlayer}
          />
          <div
            className={cn("ludo-status", colorClasses[activePlayer])}
            role="status"
          >
            <strong>{status}</strong>
            <span>{feedback?.message ?? instruction}</span>
            {!animation && !feedback && <small>{game.message}</small>}
          </div>
        </div>
      </div>
    </PlayPanel>
  );
}
