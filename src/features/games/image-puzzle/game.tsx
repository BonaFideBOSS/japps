"use client";

import "./game.css";
import { CheckCircle2, EyeOff, ImagePlus, Shuffle, Trophy } from "lucide-react";
import Image from "next/image";
import {
  type ChangeEvent,
  type CSSProperties,
  useEffect,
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
import { Switch } from "@/components/ui/switch";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";
import {
  defaultSize,
  isSolved,
  orderedPieces,
  puzzleSizes,
  shuffledPieces,
} from "./engine";
import { preparePicture } from "./upload";

interface Picture {
  name: string;
  src: string;
  thumbnail: string;
}

const images: Picture[] = [
  {
    name: "Cosmic adventure",
    src: "/puzzles/cosmic.webp",
    thumbnail: "/puzzles/cosmic-thumb.webp",
  },
  {
    name: "Candy valley",
    src: "/puzzles/candy.webp",
    thumbnail: "/puzzles/candy-thumb.webp",
  },
  {
    name: "Ocean odyssey",
    src: "/puzzles/ocean.webp",
    thumbnail: "/puzzles/ocean-thumb.webp",
  },
  {
    name: "Retro city",
    src: "/puzzles/city.webp",
    thumbnail: "/puzzles/city-thumb.webp",
  },
];

export function ImagePuzzle() {
  const [image, setImage] = useState<Picture>(images[0]);
  const [customImage, setCustomImage] = useState<Picture | null>(null);
  const [size, setSize] = useState(defaultSize);
  const [pieces, setPieces] = useState(() => orderedPieces(defaultSize));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);
  const [hideReference, setHideReference] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const uploadRequest = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const sound = useGameSound();
  const solved = started && isSolved(pieces);
  const referenceHidden = hideReference && started && !solved;
  const options = customImage ? [...images, customImage] : images;
  const count = size * size;

  useEffect(
    () => () => {
      if (customImage) URL.revokeObjectURL(customImage.src);
    },
    [customImage],
  );
  useEffect(
    () => () => {
      uploadRequest.current++;
    },
    [],
  );

  function setup(picture: Picture, nextSize: number, shuffle: boolean) {
    setImage(picture);
    setSize(nextSize);
    setPieces(shuffle ? shuffledPieces(nextSize) : orderedPieces(nextSize));
    setSelected(null);
    setMoves(0);
    setStarted(shuffle);
    if (shuffle) sound.play("reset");
  }

  function choosePicture(picture: Picture) {
    uploadRequest.current++;
    setUploading(false);
    setUploadError("");
    setup(picture, size, started);
  }

  async function uploadPicture(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const request = ++uploadRequest.current;
    setUploading(true);
    setUploadError("");
    try {
      const src = await preparePicture(file);
      if (request !== uploadRequest.current) {
        URL.revokeObjectURL(src);
        return;
      }
      const picture = { name: "Your picture", src, thumbnail: src };
      setCustomImage(picture);
      // A successfully selected upload starts a new puzzle.
      setup(picture, size, true);
    } catch (error) {
      if (request === uploadRequest.current)
        setUploadError(
          error instanceof Error ? error.message : "Unable to open this image.",
        );
    } finally {
      if (request === uploadRequest.current) setUploading(false);
    }
  }

  function swap(from: number, to: number) {
    if (
      !started ||
      solved ||
      from === to ||
      !Number.isInteger(from) ||
      from < 0 ||
      from >= count ||
      !Number.isInteger(to) ||
      to < 0 ||
      to >= count
    )
      return;
    const next = [...pieces];
    [next[from], next[to]] = [next[to], next[from]];
    setPieces(next);
    setMoves((previous) => previous + 1);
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
      toolbar={
        <>
          <div className="game-setting">
            <label htmlFor="puzzle-size">Puzzle difficulty</label>
            <Select
              value={String(size)}
              disabled={uploading}
              onValueChange={(value) => setup(image, Number(value), started)}
            >
              <SelectTrigger id="puzzle-size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {puzzleSizes.map((value) => (
                  <SelectItem key={value} value={String(value)}>
                    {value} × {value} · {value * value} pieces
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="reference-setting">
            <label htmlFor="hide-reference">Hide reference while playing</label>
            <Switch
              id="hide-reference"
              checked={hideReference}
              onCheckedChange={setHideReference}
            />
          </div>
          <GameControls
            sound={sound}
            onReset={() => setup(image, size, true)}
            resetLabel={started ? "Reshuffle" : "Start puzzle"}
          />
          <div className="stat-pair">
            <div className="stat-card">
              <span>Moves</span>
              <strong>{moves}</strong>
            </div>
            <div className="stat-card">
              <span>Correct</span>
              <strong>
                {started
                  ? pieces.filter((piece, index) => piece === index).length
                  : 0}
                /{count}
              </strong>
            </div>
          </div>
        </>
      }
      details={
        <>
          <h2>Reference picture</h2>
          <div
            className={cn(
              "reference-image",
              referenceHidden && "reference-hidden",
            )}
          >
            {referenceHidden ? (
              <>
                <EyeOff size={24} aria-hidden="true" />
                <span>Reference hidden</span>
              </>
            ) : (
              <Image
                src={image.src}
                alt={image.name}
                width={900}
                height={900}
                unoptimized
              />
            )}
          </div>
          <h2>Choose a picture</h2>
          <div className="image-options">
            {options.map((option) => (
              <Button
                key={option.src}
                variant="outline"
                className={cn(
                  "image-option",
                  image.src === option.src && "image-option-active",
                )}
                aria-label={option.name}
                aria-pressed={image.src === option.src}
                onClick={() => choosePicture(option)}
              >
                {referenceHidden && image.src === option.src ? (
                  <span className="hidden-thumbnail">
                    <EyeOff aria-hidden="true" />
                  </span>
                ) : (
                  <Image
                    src={option.thumbnail}
                    alt=""
                    width={72}
                    height={72}
                    unoptimized
                  />
                )}
                {image.src === option.src && <CheckCircle2 size={17} />}
              </Button>
            ))}
          </div>
          <input
            ref={fileInput}
            id="puzzle-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="sr-only"
            tabIndex={-1}
            aria-label="Upload your own puzzle image"
            onChange={uploadPicture}
          />
          <Button
            variant="outline"
            className="upload-picture"
            disabled={uploading}
            onClick={() => fileInput.current?.click()}
          >
            <ImagePlus />{" "}
            {uploading ? "Preparing picture…" : "Upload your own image"}
          </Button>
          <p className="sidebar-hint">
            Your image stays on your device. Square center crop, up to 15 MB.
          </p>
          {uploadError && (
            <p role="alert" className="upload-error">
              {uploadError}
            </p>
          )}
        </>
      }
    >
      <div className="play-area puzzle-area">
        <div className="puzzle-status">
          <div className="turn-banner puzzle-banner" role="status">
            {solved ? <Trophy size={22} /> : <Shuffle size={21} />}
            {solved
              ? `Puzzle solved in ${moves} ${moves === 1 ? "move" : "moves"}!`
              : started
                ? "Put the pieces together"
                : "Ready to shuffle?"}
          </div>
          <div
            className={cn(
              "mobile-reference",
              referenceHidden && "reference-hidden",
            )}
          >
            {referenceHidden ? (
              <EyeOff aria-label="Reference hidden" role="img" />
            ) : (
              <Image
                src={image.src}
                alt={`Reference: ${image.name}`}
                width={80}
                height={80}
                unoptimized
              />
            )}
          </div>
        </div>
        <section
          className="puzzle-board"
          aria-label={`Image puzzle board, ${size} by ${size}`}
          style={{ "--grid-size": size } as CSSProperties}
        >
          {pieces.map((piece, index) => (
            <button
              key={`${size}-${piece}`}
              type="button"
              className={cn(
                "puzzle-piece",
                selected === index && "selected-piece",
                solved && "solved-piece",
              )}
              aria-label={`Position ${index + 1}, piece ${piece + 1}`}
              aria-pressed={selected === index}
              disabled={!started || solved}
              draggable={started && !solved}
              style={
                {
                  "--row": Math.floor(index / size),
                  "--column": index % size,
                  backgroundImage: `url("${image.src}")`,
                  backgroundPosition: `${((piece % size) * 100) / (size - 1)}% ${(Math.floor(piece / size) * 100) / (size - 1)}%`,
                } as CSSProperties
              }
              onClick={() => select(index)}
              onDragStart={(event) => {
                event.dataTransfer.setData(
                  "application/x-japps-piece",
                  String(index),
                );
                event.dataTransfer.effectAllowed = "move";
                setSelected(index);
              }}
              onDragEnd={() => setSelected(null)}
              onDragOver={(event) => {
                if (
                  event.dataTransfer.types.includes("application/x-japps-piece")
                )
                  event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                const source = event.dataTransfer.getData(
                  "application/x-japps-piece",
                );
                if (source !== "") swap(Number(source), index);
              }}
            />
          ))}
        </section>
        <p className="board-hint">
          {solved
            ? "Nice work! Try another picture."
            : "Tap two tiles to swap them, or drag and drop."}
        </p>
      </div>
    </PlayPanel>
  );
}
