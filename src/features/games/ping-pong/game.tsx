"use client";

import { Pause, Play } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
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
import { useGameSound } from "@/lib/use-game-sound";
import { drawMatch } from "./draw";
import {
  type Control,
  createMatch,
  type Difficulty,
  HEIGHT,
  type Match,
  stepMatch,
  WIDTH,
  WIN_SCORE,
} from "./engine";
import "./game.css";

type Phase = "ready" | "playing" | "paused" | "ended";
function summarize(match: Match) {
  return {
    score: { ...match.score },
    winner: match.winner,
    rally: match.rally,
    bestRally: match.bestRally,
    serving: match.serve > 0,
    lastPoint: match.lastPoint,
  };
}

export function PingPong() {
  const sound = useGameSound();
  const play = sound.play;
  const canvas = useRef<HTMLCanvasElement>(null);
  const match = useRef<Match | null>(null);
  const controls = useRef<Control>({ target: null, direction: 0 });
  const pressed = useRef(new Set<string>());
  const [phase, setPhase] = useState<Phase>("ready");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [summary, setSummary] = useState(() =>
    summarize(createMatch("normal", () => 0.5)),
  );

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    match.current ??= createMatch("normal");
    function draw() {
      if (surface && match.current) drawMatch(surface, match.current);
    }
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    let frame = 0;
    let last = 0;
    let accumulated = 0;
    let nextUpdate = 0;
    function tick(now: number) {
      if (!match.current || !canvas.current) return;
      accumulated += last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      while (accumulated >= 1 / 120) {
        const event = stepMatch(match.current, controls.current, 1 / 120);
        accumulated -= 1 / 120;
        if (event === "paddle" || event === "wall") play("move");
        if (event === "point") {
          play(match.current.lastPoint === "you" ? "merge" : "lose");
          setSummary(summarize(match.current));
        }
        if (event === "win") {
          play(match.current.winner === "you" ? "win" : "lose");
          setSummary(summarize(match.current));
          drawMatch(canvas.current, match.current);
          setPhase("ended");
          return;
        }
      }
      drawMatch(canvas.current, match.current);
      if (now >= nextUpdate) {
        setSummary(summarize(match.current));
        nextUpdate = now + 130;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    function pause() {
      pressed.current.clear();
      controls.current = { target: null, direction: 0 };
      setPhase("paused");
    }
    function visibility() {
      if (document.hidden) pause();
    }
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [phase, play]);

  function clearControls() {
    pressed.current.clear();
    controls.current = { target: null, direction: 0 };
  }

  function reset(value = difficulty) {
    match.current = createMatch(value);
    clearControls();
    setSummary(summarize(match.current));
    if (canvas.current) drawMatch(canvas.current, match.current);
    setPhase("ready");
    play("reset");
  }

  function playGame() {
    if (phase === "ended") {
      match.current = createMatch(difficulty);
      setSummary(summarize(match.current));
    }
    clearControls();
    setPhase("playing");
    play("move");
    canvas.current?.focus({ preventScroll: true });
  }

  function pauseGame() {
    clearControls();
    setPhase("paused");
    if (match.current) setSummary(summarize(match.current));
  }

  function aim(event: PointerEvent<HTMLCanvasElement>) {
    if (
      phase !== "playing" ||
      (event.pointerType !== "mouse" && !event.buttons)
    )
      return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pressed.current.clear();
    controls.current = {
      target: ((event.clientY - bounds.top) * HEIGHT) / bounds.height,
      direction: 0,
    };
  }

  function keyDirection(
    event: KeyboardEvent<HTMLCanvasElement>,
    down: boolean,
  ) {
    const key = event.key.toLowerCase();
    if (key === "p" && down && !event.repeat) {
      event.preventDefault();
      if (phase === "playing") pauseGame();
      if (phase === "paused") playGame();
      return;
    }
    if (
      phase !== "playing" ||
      !["arrowup", "arrowdown", "w", "s"].includes(key)
    )
      return;
    event.preventDefault();
    if (down) pressed.current.add(key);
    else pressed.current.delete(key);
    const up = pressed.current.has("arrowup") || pressed.current.has("w");
    const lower = pressed.current.has("arrowdown") || pressed.current.has("s");
    controls.current = { target: null, direction: Number(lower) - Number(up) };
  }

  return (
    <PlayPanel
      toolbar={
        <>
          <GameControls sound={sound} onReset={() => reset()} />
          <div className="game-setting">
            <label htmlFor="pong-difficulty">Difficulty</label>
            <Select
              value={difficulty}
              onValueChange={(value) => {
                const next = value as Difficulty;
                setDifficulty(next);
                reset(next);
              }}
            >
              <SelectTrigger id="pong-difficulty">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="stat-pair">
            <div className="stat-card">
              <span>Rally</span>
              <strong>{summary.rally}</strong>
            </div>
            <div className="stat-card">
              <span>Best rally</span>
              <strong>{summary.bestRally}</strong>
            </div>
          </div>
        </>
      }
      details={
        <>
          <h2>First to {WIN_SCORE}</h2>
          <p className="sidebar-hint">
            Move your green paddle up and down with the mouse or by dragging on
            the table. Aim with the paddle edges to send the ball past your
            opponent.
          </p>
          <div className="pong-keys">
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            <span>or</span>
            <kbd>W</kbd>
            <kbd>S</kbd>
          </div>
          <p className="sidebar-hint">
            Press P or use the pause button to take a break.
          </p>
        </>
      }
    >
      <div className="play-area pong-play-area">
        <div
          className="pong-scoreboard"
          role="status"
          aria-label={`You ${summary.score.you}, Computer ${summary.score.cpu}`}
        >
          <div className="pong-score pong-score-you">
            <span>You</span>
            <strong key={summary.score.you}>{summary.score.you}</strong>
          </div>
          <span className="pong-target">FIRST TO {WIN_SCORE}</span>
          <div className="pong-score pong-score-cpu">
            <span>Computer</span>
            <strong key={summary.score.cpu}>{summary.score.cpu}</strong>
          </div>
        </div>
        <div className="pong-surface">
          <canvas
            ref={canvas}
            width={WIDTH}
            height={HEIGHT}
            tabIndex={0}
            aria-label="Ping pong table. Move your paddle with Up and Down or W and S. Press P to pause."
            onPointerDown={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              event.currentTarget.setPointerCapture(event.pointerId);
              aim(event);
            }}
            onPointerMove={aim}
            onKeyDown={(event) => keyDirection(event, true)}
            onKeyUp={(event) => keyDirection(event, false)}
            onBlur={clearControls}
          />
          {phase !== "playing" && (
            <div className="pong-overlay">
              <div className="pong-overlay-card">
                <span className="pong-overlay-ball" aria-hidden="true" />
                <h2>
                  {phase === "ended"
                    ? summary.winner === "you"
                      ? "You win!"
                      : "Good match!"
                    : phase === "paused"
                      ? "Match paused"
                      : "Ready to rally?"}
                </h2>
                <p>
                  {phase === "ended"
                    ? `Final score: ${summary.score.you} – ${summary.score.cpu}`
                    : phase === "paused"
                      ? "Resume when you’re ready."
                      : "Take on the computer."}
                </p>
                <Button className="pong-start" onClick={playGame}>
                  <Play size={16} />
                  {phase === "ended"
                    ? "Play again"
                    : phase === "paused"
                      ? "Resume"
                      : "Start match"}
                </Button>
              </div>
            </div>
          )}
          {phase === "playing" && summary.serving && (
            <div className="pong-serve">
              {summary.lastPoint === "you"
                ? "Your point!"
                : summary.lastPoint === "cpu"
                  ? "Computer scores"
                  : "Get ready"}
              <span>Serving…</span>
            </div>
          )}
        </div>
        <div className="pong-actions">
          <p className="board-hint">
            {phase === "playing"
              ? "Keep the rally going!"
              : "Mouse, touch or keyboard controls"}
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={phase !== "playing"}
            onClick={pauseGame}
          >
            <Pause size={15} /> Pause
          </Button>
        </div>
      </div>
    </PlayPanel>
  );
}
