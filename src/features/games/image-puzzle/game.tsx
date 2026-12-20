"use client";

import "./game.css";
import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Shuffle, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameControls } from "@/components/game-controls";
import { PlayPanel } from "@/components/play-panel";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";

const images = [
  { name: "Sunny meadow", src: "/puzzles/image-1.webp", thumbnail: "/puzzles/image-1-thumb.webp" },
  { name: "Future world", src: "/puzzles/image-2.webp", thumbnail: "/puzzles/image-2-thumb.webp" },
  { name: "Ocean eyes", src: "/puzzles/image-3.webp", thumbnail: "/puzzles/image-3-thumb.webp" },
];
const ordered = Array.from({ length: 9 }, (_, index) => index);
const isSolved = (pieces: number[]) => pieces.every((piece, index) => piece === index);

function shuffle() {
  const pieces = [...ordered];
  for (let index = pieces.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [pieces[index], pieces[other]] = [pieces[other], pieces[index]];
  }
  if (isSolved(pieces)) [pieces[0], pieces[1]] = [pieces[1], pieces[0]];
  return pieces;
}

export function ImagePuzzle() {
  const [imageIndex, setImageIndex] = useState(0);
  const [pieces, setPieces] = useState(ordered);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);
  const sound = useGameSound();
  const image = images[imageIndex];
  const solved = started && isSolved(pieces);

  function start(index = imageIndex) {
    setImageIndex(index);
    setPieces(shuffle());
    setSelected(null);
    setMoves(0);
    setStarted(true);
    sound.play("reset");
  }

  function swap(from: number, to: number) {
    if (!started || solved || from === to || !Number.isInteger(from) || from < 0 || from > 8) return;
    const next = [...pieces];
    [next[from], next[to]] = [next[to], next[from]];
    setPieces(next);
    setMoves((count) => count + 1);
    setSelected(null);
    sound.play(isSolved(next) ? "win" : "move");
  }

  function select(index: number) {
    if (!started || solved) return;
    if (selected === null || selected === index) {
      setSelected(selected === index ? null : index);
      sound.play("move");
    } else {
      swap(selected, index);
    }
  }

  return (
    <PlayPanel
      toolbar={<>
        <GameControls sound={sound} onReset={() => start()} resetLabel={started ? "Reshuffle" : "Start puzzle"} />
        <div className="stat-pair"><div className="stat-card"><span>Moves</span><strong>{moves}</strong></div><div className="stat-card"><span>Correct</span><strong>{started ? pieces.filter((piece, index) => piece === index).length : 0}/9</strong></div></div>
      </>}
      details={<>
        <h2>Reference picture</h2>
        <div className="reference-image"><Image src={image.src} alt={image.name} width={900} height={900} unoptimized /></div>
        <h2>Choose a picture</h2>
        <div className="image-options">
          {images.map((option, index) => (
            <Button key={option.src} variant="outline" className={cn("image-option", imageIndex === index && "image-option-active")} aria-label={option.name} aria-pressed={imageIndex === index} onClick={() => started ? start(index) : setImageIndex(index)}>
              <Image src={option.thumbnail} alt="" width={72} height={72} unoptimized />
              {imageIndex === index && <CheckCircle2 size={17} />}
            </Button>
          ))}
        </div>
      </>}
    >
      <div className="play-area puzzle-area">
        <div className="puzzle-status">
          <div className="turn-banner puzzle-banner" role="status">
            {solved ? <Trophy size={22} /> : <Shuffle size={21} />}
            {solved ? `Puzzle solved in ${moves} moves!` : started ? "Put the pieces together" : "Ready to shuffle?"}
          </div>
          <div className="mobile-reference"><Image src={image.src} alt={`Reference: ${image.name}`} width={80} height={80} unoptimized /></div>
        </div>
        <div className="puzzle-board" aria-label="Image puzzle board">
          {pieces.map((piece, index) => (
            <button key={piece} type="button" className={cn("puzzle-piece", selected === index && "selected-piece", solved && "solved-piece")}
              aria-label={`Position ${index + 1}, piece ${piece + 1}`} aria-pressed={selected === index}
              disabled={!started || solved} draggable={started && !solved}
              style={{ "--row": Math.floor(index / 3), "--column": index % 3, backgroundImage: `url(${image.src})`, backgroundPosition: `${(piece % 3) * 50}% ${Math.floor(piece / 3) * 50}%` } as React.CSSProperties}
              onClick={() => select(index)}
              onDragStart={(event) => { event.dataTransfer.setData("application/x-japps-piece", String(index)); event.dataTransfer.effectAllowed = "move"; setSelected(index); }}
              onDragEnd={() => setSelected(null)}
              onDragOver={(event) => { if (event.dataTransfer.types.includes("application/x-japps-piece")) event.preventDefault(); }}
              onDrop={(event) => {
                event.preventDefault();
                const source = event.dataTransfer.getData("application/x-japps-piece");
                if (source !== "") swap(Number(source), index);
              }} />
          ))}
        </div>
        <p className="board-hint">{solved ? "Nice work! Try another picture." : "Tap two tiles to swap them, or drag and drop."}</p>
      </div>
    </PlayPanel>
  );
}
