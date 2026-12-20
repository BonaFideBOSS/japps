"use client";

import "./game.css";
import { useState } from "react";
import { Circle, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameControls } from "@/components/game-controls";
import { PlayPanel } from "@/components/play-panel";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";

type Mark = "X" | "O";
type Board = (Mark | null)[];
const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];
const emptyBoard = (): Board => Array<Mark | null>(9).fill(null);

function winningLine(board: Board) {
  return winningLines.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
}

export function TicTacToe() {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });
  const sound = useGameSound();
  const line = winningLine(board);
  const winner = line ? board[line[0]] : null;
  const draw = !winner && board.every(Boolean);
  const player: Mark = board.filter(Boolean).length % 2 === 0 ? "X" : "O";

  function move(index: number) {
    if (board[index] || winner || draw) return;
    const next = [...board];
    next[index] = player;
    setBoard(next);
    if (winningLine(next)) {
      setScores((previous) => ({ ...previous, [player]: previous[player] + 1 }));
      sound.play("win");
    } else if (next.every(Boolean)) {
      setScores((previous) => ({ ...previous, draw: previous.draw + 1 }));
      sound.play("merge");
    } else {
      sound.play("move");
    }
  }

  function reset() {
    setBoard(emptyBoard());
    sound.play("reset");
  }

  return (
    <PlayPanel
      toolbar={<>
        <GameControls sound={sound} onReset={reset} resetLabel="New round" />
      </>}
      details={<>
        <h2>Scoreboard</h2>
        <div className="ttt-score score-x"><span><X strokeWidth={3} /> Player X</span><strong>{scores.X}</strong></div>
        <div className="ttt-score score-o"><span><Circle strokeWidth={3} /> Player O</span><strong>{scores.O}</strong></div>
        <div className="ttt-score score-draw"><span>Draws</span><strong>{scores.draw}</strong></div>
        <Button variant="ghost" onClick={() => { setScores({ X: 0, O: 0, draw: 0 }); reset(); }}>Reset scores</Button>
      </>}
    >
      <div className="play-area ttt-area">
        <div className={cn("turn-banner", winner ? "won-banner" : player === "X" ? "turn-x" : "turn-o")} role="status" aria-live="polite">
          {winner ? <Trophy size={23} /> : draw ? <span>🤝</span> : player === "X" ? <X size={23} strokeWidth={3.5} /> : <Circle size={21} strokeWidth={3.5} />}
          {winner ? `Player ${winner} wins!` : draw ? "It's a draw!" : `Player ${player}'s turn`}
        </div>
        <div className="ttt-board" aria-label="Tic-tac-toe board">
          {board.map((mark, index) => (
            <button key={index} type="button" className={cn("ttt-cell", mark === "X" && "cell-x", mark === "O" && "cell-o", line?.includes(index) && "winning-cell")}
              aria-label={`Row ${Math.floor(index / 3) + 1}, column ${index % 3 + 1}, ${mark ?? "empty"}`}
              disabled={Boolean(mark || winner || draw)} onClick={() => move(index)}>
              {mark === "X" && <X className="ttt-mark" strokeWidth={4} />}
              {mark === "O" && <Circle className="ttt-mark" strokeWidth={4} />}
            </button>
          ))}
        </div>
        <p className="board-hint">{winner || draw ? "Ready for another round?" : "Tap an empty square to make your move."}</p>
      </div>
    </PlayPanel>
  );
}
