"use client";

import "./game.css";
import { Bot, Circle, Trophy, Users, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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
  type Board,
  computerMove,
  type Difficulty,
  emptyBoard,
  type Mark,
  winningLine,
} from "./engine";

type Mode = "local" | "computer";
const boardPositions = Array.from({ length: 9 }, (_, index) => `cell-${index}`);
const initialScores = { X: 0, O: 0, draw: 0 };

export function TicTacToe() {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [mode, setMode] = useState<Mode>("local");
  const [difficulty, setDifficulty] = useState<Difficulty>("casual");
  const [scores, setScores] = useState(initialScores);
  const round = useRef(0);
  const sound = useGameSound();
  const { play } = sound;
  const line = winningLine(board);
  const winner = line ? board[line[0]] : null;
  const draw = !winner && board.every(Boolean);
  const player: Mark = board.filter(Boolean).length % 2 === 0 ? "X" : "O";
  const thinking = mode === "computer" && player === "O" && !winner && !draw;
  const labelX = mode === "computer" ? "You (X)" : "Player X";
  const labelO = mode === "computer" ? "Computer (O)" : "Player O";

  const place = useCallback(
    (index: number, mark: Mark) => {
      if (board[index] || winningLine(board) || board.every(Boolean)) return;
      const next = [...board];
      next[index] = mark;
      setBoard(next);
      if (winningLine(next)) {
        setScores((previous) => ({ ...previous, [mark]: previous[mark] + 1 }));
        play(mode === "computer" && mark === "O" ? "lose" : "win");
      } else if (next.every(Boolean)) {
        setScores((previous) => ({ ...previous, draw: previous.draw + 1 }));
        play("merge");
      } else {
        play("move");
      }
    },
    [board, mode, play],
  );

  useEffect(() => {
    if (!thinking) return;
    const currentRound = round.current;
    const timer = window.setTimeout(() => {
      if (round.current !== currentRound) return;
      const index = computerMove(board, difficulty);
      if (index !== null) place(index, "O");
    }, 350);
    return () => window.clearTimeout(timer);
  }, [board, difficulty, place, thinking]);

  function reset() {
    round.current++;
    setBoard(emptyBoard());
    sound.play("reset");
  }

  function changeMode(next: Mode) {
    if (mode === next) return;
    setMode(next);
    setScores(initialScores);
    reset();
  }

  function changeDifficulty(next: Difficulty) {
    setDifficulty(next);
    setScores(initialScores);
    reset();
  }

  let status = `Player ${player}'s turn`;
  if (winner)
    status =
      mode === "computer"
        ? winner === "X"
          ? "You win!"
          : "Computer wins!"
        : `Player ${winner} wins!`;
  else if (draw) status = "It's a draw!";
  else if (mode === "computer")
    status = thinking ? "Computer is thinking…" : "Your turn (X)";

  return (
    <PlayPanel
      toolbar={
        <>
          <fieldset className="ttt-mode" aria-label="Game mode">
            <Button
              variant={mode === "computer" ? "default" : "outline"}
              aria-pressed={mode === "computer"}
              onClick={() => changeMode("computer")}
            >
              <Bot /> Vs computer
            </Button>
            <Button
              variant={mode === "local" ? "default" : "outline"}
              aria-pressed={mode === "local"}
              onClick={() => changeMode("local")}
            >
              <Users /> 2 players
            </Button>
          </fieldset>
          {mode === "computer" && (
            <div className="game-setting">
              <label htmlFor="ttt-difficulty">Computer difficulty</label>
              <Select
                value={difficulty}
                onValueChange={(value) => changeDifficulty(value as Difficulty)}
              >
                <SelectTrigger id="ttt-difficulty">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <GameControls sound={sound} onReset={reset} resetLabel="New round" />
        </>
      }
      details={
        <>
          <h2>Scoreboard</h2>
          <div className="ttt-score score-x">
            <span>
              <X strokeWidth={3} /> {labelX}
            </span>
            <strong>{scores.X}</strong>
          </div>
          <div className="ttt-score score-o">
            <span>
              <Circle strokeWidth={3} /> {labelO}
            </span>
            <strong>{scores.O}</strong>
          </div>
          <div className="ttt-score score-draw">
            <span>Draws</span>
            <strong>{scores.draw}</strong>
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              setScores(initialScores);
              reset();
            }}
          >
            Reset scores
          </Button>
        </>
      }
    >
      <div className="play-area ttt-area">
        <div
          className={cn(
            "turn-banner",
            winner ? "won-banner" : player === "X" ? "turn-x" : "turn-o",
          )}
          role="status"
          aria-live="polite"
        >
          {winner ? (
            <Trophy size={23} />
          ) : draw ? (
            <span>🤝</span>
          ) : thinking ? (
            <Bot size={23} />
          ) : player === "X" ? (
            <X size={23} strokeWidth={3.5} />
          ) : (
            <Circle size={21} strokeWidth={3.5} />
          )}
          {status}
        </div>
        <section className="ttt-board" aria-label="Tic-tac-toe board">
          {boardPositions.map((position, index) => {
            const mark = board[index];
            return (
              <button
                key={position}
                type="button"
                className={cn(
                  "ttt-cell",
                  mark === "X" && "cell-x",
                  mark === "O" && "cell-o",
                  line?.includes(index) && "winning-cell",
                )}
                aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, ${mark ?? "empty"}`}
                disabled={Boolean(mark || winner || draw || thinking)}
                onClick={() => place(index, player)}
              >
                {mark === "X" && <X className="ttt-mark" strokeWidth={4} />}
                {mark === "O" && (
                  <Circle className="ttt-mark" strokeWidth={4} />
                )}
              </button>
            );
          })}
        </section>
        <p className="board-hint">
          {winner || draw
            ? "Ready for another round?"
            : thinking
              ? "The computer is choosing a square."
              : "Tap an empty square to make your move."}
        </p>
      </div>
    </PlayPanel>
  );
}
