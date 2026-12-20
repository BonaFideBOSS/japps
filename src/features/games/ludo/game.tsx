"use client";

import "./game.css";
import { Bot, Dices, Star, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

function Dice({ value, count }: { value: number; count: number }) {
  return (
    <div
      className={cn("ludo-die", count > 0 && "ludo-die-rolled")}
      role="img"
      aria-label={count ? `Dice showing ${value}` : "Dice ready to roll"}
      key={count}
    >
      {count ? (
        pipPositions.map((index) => (
          <span
            key={`pip-${index}`}
            className={
              dicePips[value - 1].includes(index) ? "ludo-pip" : undefined
            }
          />
        ))
      ) : (
        <Dices aria-hidden="true" />
      )}
    </div>
  );
}

interface BoardPiece {
  player: Player;
  token: number;
  row: number;
  column: number;
}

function Board({
  game,
  legal,
  onMove,
}: {
  game: GameState;
  legal: number[];
  onMove: (token: number) => void;
}) {
  const positions = new Map<string, BoardPiece[]>();
  for (const player of players) {
    for (const token of tokenNumbers) {
      const [row, column] = tokenPosition(
        player,
        token,
        game.tokens[player][token],
      );
      const key = `${row}-${column}`;
      const group = positions.get(key) ?? [];
      group.push({ player, token, row, column });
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
      return {
        ...piece,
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
            className={cn("ludo-yard", colorClasses[player])}
            style={{
              gridRow: `${yardCorners[player][0]} / span 6`,
              gridColumn: `${yardCorners[player][1]} / span 6`,
            }}
          >
            <span>{labels[player]}</span>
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
                className={cn("ludo-square", "ludo-lane", colorClasses[player])}
                style={{ gridRow: row + 1, gridColumn: column + 1 }}
              />
            )),
        )}
        <div className="ludo-center">
          <Trophy />
        </div>
      </div>
      {pieces.map(({ player, token, style }) => {
        const canMove = player === 0 && legal.includes(token);
        const className = cn(
          "ludo-token",
          colorClasses[player],
          canMove && "ludo-token-legal",
        );
        return player === 0 ? (
          <button
            key={`${player}-${token}`}
            className={className}
            style={style}
            type="button"
            aria-label={`Move red token ${token + 1}`}
            disabled={!canMove}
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
  const [game, setGame] = useState(newGame);
  const round = useRef(0);
  const sound = useGameSound();
  const { play } = sound;
  const canRoll = game.turn === 0 && game.phase === "roll";
  const legal = game.turn === 0 ? legalMoves(game) : [];
  const activePlayer = game.winner ?? game.turn;

  function reset() {
    round.current++;
    setGame(newGame());
    play("reset");
  }

  function rollForPlayer() {
    if (!canRoll) return;
    setGame(roll(game, rollDie()));
    play("move");
  }

  function moveForPlayer(token: number) {
    if (!legal.includes(token)) return;
    const next = move(game, token);
    setGame(next);
    play(moveSound(game, next));
  }

  useEffect(() => {
    if (game.phase === "finished" || (game.turn === 0 && game.phase !== "pass"))
      return;

    const currentRound = round.current;
    const delay = game.phase === "roll" ? 750 : 600;
    const timer = window.setTimeout(() => {
      if (round.current !== currentRound) return;
      if (game.phase === "pass") {
        setGame(pass(game));
      } else if (game.phase === "roll") {
        setGame(roll(game, rollDie()));
        play("move");
      } else {
        const token = computerMove(game);
        if (token !== null) {
          const next = move(game, token);
          setGame(next);
          play(moveSound(game, next));
        }
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [game, play]);

  let status = game.turn === 0 ? "Your turn" : `${labels[game.turn]}'s turn`;
  if (game.phase === "finished") {
    status = game.winner === 0 ? "You win!" : `${labels[activePlayer]} wins!`;
  } else if (game.phase === "roll") {
    status += game.turn === 0 ? " · Roll the dice" : " · Rolling";
  } else if (game.phase === "move") {
    status += game.turn === 0 ? " · Choose a token" : " · Choosing a token";
  } else {
    status += " · Passing";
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
        <div className="ludo-top">
          <div
            className={cn(
              "turn-banner",
              "ludo-status",
              colorClasses[activePlayer],
            )}
            role="status"
          >
            {game.phase === "finished" ? (
              <Trophy size={20} />
            ) : game.turn !== 0 ? (
              <Bot size={20} />
            ) : (
              <Dices size={20} />
            )}
            {status}
            <span className="sr-only">{game.message}</span>
          </div>
          <div className="ludo-roll">
            <Dice value={game.lastDie} count={game.rollCount} />
            <Button
              className="ludo-roll-button"
              onClick={rollForPlayer}
              disabled={!canRoll}
              size="lg"
            >
              Roll dice
            </Button>
          </div>
        </div>
        <Board game={game} legal={legal} onMove={moveForPlayer} />
        <div className="ludo-actions">
          <fieldset className="ludo-moves" aria-label="Move a token">
            {tokenNumbers.map((token) => (
              <Button
                key={token}
                variant="outline"
                className={cn(legal.includes(token) && "ludo-move-legal")}
                disabled={!legal.includes(token)}
                onClick={() => moveForPlayer(token)}
                aria-label={`Select token ${token + 1}`}
              >
                <span className="ludo-action-number">{token + 1}</span>
                Token {token + 1}
              </Button>
            ))}
          </fieldset>
        </div>
        <p className="board-hint ludo-message">{game.message}</p>
      </div>
    </PlayPanel>
  );
}
