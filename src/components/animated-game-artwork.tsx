import type { CSSProperties } from "react";
import type { Game } from "@/lib/games";
import "./animated-game-artwork.css";

const chessRows = [
  "r.bqk..r",
  "ppp..ppp",
  "..n.....",
  "....p...",
  "...P....",
  ".....N..",
  "PPP..PPP",
  "RNBQK..R",
];

const chessPieces: Record<string, string> = {
  r: "♜",
  n: "♞",
  b: "♝",
  q: "♛",
  k: "♚",
  p: "♟",
};

const chessPosition = chessRows.flatMap((row, rowIndex) =>
  Array.from(row, (piece, columnIndex) => ({
    square: `${"abcdefgh"[columnIndex]}${8 - rowIndex}`,
    row: rowIndex + 1,
    column: columnIndex + 1,
    piece,
  })).filter(({ piece }) => piece !== "."),
);

function ChessArtwork() {
  return (
    <div className="cover-scene">
      <div className="art-chess-board">
        <div className="art-chess-squares">
          <span className="art-chess-target" />
          {chessPosition.map(({ square, row, column, piece }) => (
            <span
              key={square}
              className={`art-chess-piece ${piece === piece.toUpperCase() ? "art-chess-white" : "art-chess-black"}${square === "b1" ? " art-chess-knight" : ""}`}
              style={{ gridRow: row, gridColumn: column }}
            >
              {chessPieces[piece.toLowerCase()]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const playingCards = [
  { rank: "K", suit: "♣" },
  { rank: "Q", suit: "♥" },
  { rank: "J", suit: "♠" },
  { rank: "A", suit: "♦" },
];

function SolitaireArtwork() {
  return (
    <div className="cover-scene">
      {playingCards.map(({ rank, suit }) => (
        <div key={rank} className={`art-playing-card art-playing-card-${rank}`}>
          <span className="art-card-corner">
            {rank}
            <span>{suit}</span>
          </span>
          <span className="art-card-suit">{suit}</span>
          <span className="art-card-corner art-card-corner-bottom">
            {rank}
            <span>{suit}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

const ludoHomes = ["red", "green", "yellow", "blue"];

function LudoDieFace({
  pips,
  back = false,
}: {
  pips: number[];
  back?: boolean;
}) {
  return (
    <div className={`art-ludo-face${back ? " art-ludo-face-back" : ""}`}>
      {pips.map((pip) => (
        <span
          key={pip}
          style={{
            gridRow: Math.floor(pip / 3) + 1,
            gridColumn: (pip % 3) + 1,
          }}
        />
      ))}
    </div>
  );
}

function LudoDie({
  side,
  pips,
  rolledPips,
}: {
  side: string;
  pips: number[];
  rolledPips: number[];
}) {
  return (
    <div className={`art-ludo-die art-ludo-die-${side}`}>
      <LudoDieFace pips={pips} />
      <LudoDieFace pips={rolledPips} back />
    </div>
  );
}

function LudoArtwork() {
  return (
    <div className="cover-scene">
      <div className="art-ludo-board">
        <div className="art-ludo-track">
          {ludoHomes.map((color) => (
            <span key={color} className={`art-ludo-lane art-ludo-${color}`} />
          ))}
          <div className="art-ludo-grid" />
          {ludoHomes.map((color) => (
            <div key={color} className={`art-ludo-home art-ludo-${color}`}>
              <span />
              <span />
              <span />
              <span />
            </div>
          ))}
          <div className="art-ludo-finish" />
          <span className="art-ludo-runner" />
        </div>
      </div>
      <LudoDie
        side="left"
        pips={[0, 1, 2, 6, 7, 8]}
        rolledPips={[0, 2, 6, 8]}
      />
      <LudoDie side="right" pips={[0, 4, 8]} rolledPips={[0, 2, 4, 6, 8]} />
    </div>
  );
}

const snakeBody = [
  30, 28, 29, 33, 40, 49, 58, 67, 73, 76, 74, 69, 61, 51, 42, 34, 28, 25, 26,
  30, 35, 41,
];
// Add overlapping midpoint segments between the curve's control points.
const segmentCount = (snakeBody.length - 1) * 2 + 1;
const snakeSegments = Array.from({ length: segmentCount }, (_, index) => {
  const position = index / 2;
  const y =
    (snakeBody[Math.floor(position)] + snakeBody[Math.ceil(position)]) / 2;
  return {
    x: (index / (segmentCount - 1)) * 100,
    y,
    head: index === segmentCount - 1,
  };
});
const snakePellets = [
  [8, 20],
  [15, 43],
  [18, 80],
  [29, 20],
  [32, 47],
  [38, 86],
  [45, 16],
  [52, 49],
  [60, 80],
  [66, 15],
  [72, 47],
  [83, 23],
  [86, 70],
  [93, 43],
];

function SnakeArtwork() {
  return (
    <div className="cover-scene">
      <div className="art-snake-field">
        {snakePellets.map(([x, y]) => (
          <span
            key={`${x}-${y}`}
            className="art-snake-pellet"
            style={{
              left: `${x}%`,
              top: `${y}%`,
            }}
          />
        ))}
        {["pink", "green", "blue"].map((color) => (
          <div key={color} className={`art-snake art-snake-${color}`}>
            {snakeSegments.map(({ x, y, head }) => (
              <span
                key={x}
                className={head ? "art-snake-head" : undefined}
                style={
                  {
                    left: `${x}%`,
                    "--snake-y": `${y}%`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function PingPongArtwork() {
  return (
    <div className="cover-scene">
      <div className="art-pong-table">
        <span className="art-pong-paddle art-pong-left" />
        <span className="art-pong-paddle art-pong-right" />
        <span className="art-pong-ball art-pong-trail-far" />
        <span className="art-pong-ball art-pong-trail-near" />
        <span className="art-pong-ball" />
      </div>
    </div>
  );
}

// Skyline drawn from left to right: x, width and height.
const dubaiTowers = [
  [4, 9, 26],
  [14, 7, 38],
  [22, 10, 30],
  [33, 7, 46],
  [58, 8, 42],
  [67, 10, 28],
  [78, 7, 40],
  [86, 10, 24],
];

function DubaiArtwork() {
  return (
    <div className="cover-scene" aria-hidden="true">
      <span className="art-dubai-sun" />
      <svg viewBox="0 0 100 100" className="art-dubai-city">
        <title>Dubai skyline</title>
        {dubaiTowers.map(([x, width, height]) => (
          <rect key={x} x={x} y={82 - height} width={width} height={height} />
        ))}
        <path
          className="art-dubai-burj"
          d="M50 6 50.7 22 52 22 52 36 53.6 36 53.6 50 55.4 50 55.4 64 57.5 64 57.5 82H42.5V58H44.6V44H46.4V30H48V18H49.3Z"
        />
      </svg>
      <span className="art-dubai-road" />
      <span className="art-dubai-car" />
    </div>
  );
}

export function AnimatedGameArtwork({ artwork }: { artwork: Game["artwork"] }) {
  switch (artwork) {
    case "chess":
      return <ChessArtwork />;
    case "solitaire":
      return <SolitaireArtwork />;
    case "ludo":
      return <LudoArtwork />;
    case "snake-arena":
      return <SnakeArtwork />;
    case "ping-pong":
      return <PingPongArtwork />;
    case "dubai":
      return <DubaiArtwork />;
    default:
      return null;
  }
}
