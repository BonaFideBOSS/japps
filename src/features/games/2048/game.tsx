"use client";

import "./game.css";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Trophy,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { GameControls } from "@/components/game-controls";
import { PlayPanel } from "@/components/play-panel";
import { Button } from "@/components/ui/button";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";
import {
  type Direction,
  type GameState,
  hasMoves,
  hasWon,
  move,
  newGame,
} from "./engine";
import { loadGame, saveGame } from "./storage";

const keys: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
  k: "up",
  j: "down",
  h: "left",
  l: "right",
};
const gridCells = Array.from({ length: 16 }, (_, index) => `cell-${index}`);
const directions = [
  { direction: "up", Icon: ArrowUp },
  { direction: "left", Icon: ArrowLeft },
  { direction: "down", Icon: ArrowDown },
  { direction: "right", Icon: ArrowRight },
] as const;

export function Game2048() {
  const [state, setState] = useState<GameState | null>(null);
  const [best, setBest] = useState(0);
  const current = useRef<GameState | null>(null);
  const bestRef = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const sound = useGameSound();
  const { play } = sound;

  const update = useCallback((next: GameState) => {
    current.current = next;
    bestRef.current = Math.max(bestRef.current, next.score);
    setState(next);
    setBest(bestRef.current);
    saveGame(next, bestRef.current);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved = loadGame();
      bestRef.current = saved.best;
      update(saved.state);
    });
    return () => cancelAnimationFrame(frame);
  }, [update]);

  const handleMove = useCallback(
    (direction: Direction) => {
      const previous = current.current;
      if (!previous) return;
      const next = move(previous, direction);
      if (next === previous) return;
      update(next);
      play(
        hasWon(next)
          ? "win"
          : !hasMoves(next)
            ? "lose"
            : next.score > previous.score
              ? "merge"
              : "move",
      );
    },
    [update, play],
  );

  function reset() {
    update(newGame());
    sound.play("reset");
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.defaultPrevented
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, select, [contenteditable], a")
      )
        return;
      const direction = keys[event.key];
      if (!direction) return;
      event.preventDefault();
      handleMove(direction);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleMove]);

  const won = state ? hasWon(state) : false;
  const lost = state ? !hasMoves(state) : false;

  return (
    <PlayPanel
      toolbar={
        <>
          <GameControls sound={sound} onReset={reset} />
          <div className="stat-pair">
            <div className="stat-card">
              <span>Score</span>
              <strong>{state?.score ?? 0}</strong>
            </div>
            <div className="stat-card">
              <span>Best</span>
              <strong>{best}</strong>
            </div>
          </div>
        </>
      }
      details={
        <>
          <h2>Controls</h2>
          <fieldset className="direction-pad" aria-label="Direction controls">
            {directions.map(({ direction, Icon }) => (
              <Button
                key={direction}
                variant="outline"
                className={`direction-${direction}`}
                aria-label={`Move ${direction}`}
                onClick={() => handleMove(direction)}
                disabled={!state || won || lost}
              >
                <Icon size={24} />
              </Button>
            ))}
          </fieldset>
          <p className="sidebar-hint">
            Merge matching numbers. Every move adds a new tile.
          </p>
        </>
      }
    >
      <div className="play-area numbers-area">
        <div className="turn-banner numbers-banner" role="status">
          <Trophy size={22} />{" "}
          {won
            ? "You made it to 2048!"
            : lost
              ? "No more moves!"
              : "Reach the 2048 tile"}
        </div>
        <div
          className="numbers-board"
          role="application"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: The board is keyboard-controlled and must be focusable.
          tabIndex={0}
          aria-label="2048 board. Use arrow keys to move tiles."
          onPointerDown={(event) => {
            if (
              !event.isPrimary ||
              event.button !== 0 ||
              (event.target instanceof HTMLElement &&
                event.target.closest("button"))
            )
              return;
            swipe.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
          onPointerUp={(event) => {
            if (!swipe.current) return;
            const dx = event.clientX - swipe.current.x;
            const dy = event.clientY - swipe.current.y;
            swipe.current = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
            handleMove(
              Math.abs(dx) > Math.abs(dy)
                ? dx > 0
                  ? "right"
                  : "left"
                : dy > 0
                  ? "down"
                  : "up",
            );
          }}
        >
          <div className="numbers-grid" aria-hidden="true">
            {gridCells.map((cell) => (
              <span key={cell} />
            ))}
          </div>
          <div className="numbers-tiles">
            {state?.tiles.map((tile) => (
              <div
                key={tile.id}
                className="number-tile"
                style={
                  {
                    "--column": tile.column,
                    "--row": tile.row,
                  } as React.CSSProperties
                }
              >
                <span
                  className={cn(
                    "number-face",
                    `value-${Math.min(tile.value, 2048)}`,
                    tile.appeared && "tile-appeared",
                  )}
                  role="img"
                  aria-label={`Row ${tile.row + 1}, column ${tile.column + 1}: ${tile.value}`}
                >
                  {tile.value}
                </span>
              </div>
            ))}
          </div>
          {(won || lost) && (
            <div className="number-overlay">
              <Trophy size={42} />
              <h2>{won ? "You did it!" : "Game over"}</h2>
              <p>
                {won
                  ? "Keep merging for a bigger score."
                  : `Final score: ${state?.score}`}
              </p>
              <Button
                onClick={() =>
                  won && state ? update({ ...state, continued: true }) : reset()
                }
              >
                {won ? "Keep playing" : "Try again"}
              </Button>
            </div>
          )}
        </div>
        <p className="board-hint">
          Swipe, use arrow keys, or use the direction buttons.
        </p>
      </div>
    </PlayPanel>
  );
}
