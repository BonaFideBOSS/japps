"use client";

import { Pause, Play, Zap } from "lucide-react";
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
import { drawArena } from "./draw";
import {
  type Arena,
  createArena,
  type Difficulty,
  HEIGHT,
  steer,
  stepArena,
  WIDTH,
} from "./engine";
import "./game.css";

type Phase = "ready" | "playing" | "paused" | "ended";
type Summary = {
  score: number;
  length: number;
  boost: number;
  seconds: number;
  crashReason: Arena["crashReason"];
  knockout: string | null;
  ranks: { id: number; name: string; score: number; color: string }[];
};

function summarize(arena: Arena): Summary {
  const player = arena.snakes[0];
  return {
    score: player.score,
    length: player.body.length,
    boost: Math.round(player.boost),
    seconds: Math.floor(arena.elapsed),
    crashReason: arena.crashReason,
    knockout:
      arena.lastKnockout && arena.elapsed - arena.lastKnockout.at < 2.5
        ? arena.lastKnockout.name
        : null,
    ranks: arena.snakes
      .map(({ id, name, score, color }) => ({ id, name, score, color }))
      .sort((a, b) => b.score - a.score),
  };
}

function describeCrash(reason: Arena["crashReason"]) {
  if (!reason) return "Your run ended.";
  if (reason.type === "wall") return "You hit the wall.";
  if (reason.type === "head-on")
    return `Head-on collision with ${reason.rival}. Both snakes crashed.`;
  if (reason.type === "body") return `Your head hit ${reason.rival}’s body.`;
  return `Your head hit ${reason.rival}.`;
}

type BestScores = Record<Difficulty, number>;
const emptyBestScores: BestScores = { relaxed: 0, classic: 0, expert: 0 };
const bestKey = "japps:snake-arena:best:";

function readBestScores(): BestScores {
  const scores = { ...emptyBestScores };
  try {
    for (const difficulty of ["relaxed", "classic", "expert"] as const) {
      const score = Number(localStorage.getItem(bestKey + difficulty));
      if (Number.isSafeInteger(score) && score >= 0) scores[difficulty] = score;
    }
  } catch {
    // Storage can be unavailable; the scores still work for this session.
  }
  return scores;
}

const directions: Record<string, number> = {
  ArrowRight: 0,
  d: 0,
  ArrowDown: Math.PI / 2,
  s: Math.PI / 2,
  ArrowLeft: Math.PI,
  a: Math.PI,
  ArrowUp: -Math.PI / 2,
  w: -Math.PI / 2,
};

export function SnakeArena() {
  const sound = useGameSound();
  const play = sound.play;
  const canvas = useRef<HTMLCanvasElement>(null);
  const arena = useRef<Arena | null>(null);
  const boosting = useRef(false);
  const bestRef = useRef<BestScores>({ ...emptyBestScores });
  const [bestScores, setBestScores] = useState<BestScores>(emptyBestScores);
  const [difficulty, setDifficulty] = useState<Difficulty>("classic");
  const [phase, setPhase] = useState<Phase>("ready");
  const [summary, setSummary] = useState(() =>
    summarize(createArena("classic", () => 0.5)),
  );

  useEffect(() => {
    bestRef.current = readBestScores();
    setBestScores(bestRef.current);
  }, []);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    arena.current ??= createArena("classic");
    function draw() {
      if (surface && arena.current) drawArena(surface, arena.current);
    }
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(surface);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let updateTime = 0;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updateBest(state: Arena) {
      const score = state.snakes[0].score;
      if (score <= bestRef.current[state.difficulty]) return;
      const storedBest = readBestScores()[state.difficulty];
      const nextBest = Math.max(score, storedBest);
      bestRef.current = { ...bestRef.current, [state.difficulty]: nextBest };
      setBestScores(bestRef.current);
      try {
        localStorage.setItem(bestKey + state.difficulty, String(nextBest));
      } catch {
        // Personal best remains available for this session.
      }
    }
    function tick(now: number) {
      if (!arena.current || !canvas.current) return;
      elapsed += last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      while (elapsed >= 1 / 60) {
        const result = stepArena(arena.current, 1 / 60, boosting.current);
        elapsed -= 1 / 60;
        if (result.eaten) updateBest(arena.current);
        if (result.knockedOut > 0) play("win");
        else if (result.eaten) play("merge");
        if (result.crashed) {
          boosting.current = false;
          drawArena(canvas.current, arena.current, false, motion.matches);
          setSummary(summarize(arena.current));
          play("lose");
          setPhase("ended");
          return;
        }
      }
      drawArena(
        canvas.current,
        arena.current,
        boosting.current,
        motion.matches,
      );
      if (now - updateTime >= 170) {
        setSummary(summarize(arena.current));
        updateTime = now;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    function pause() {
      boosting.current = false;
      if (arena.current) setSummary(summarize(arena.current));
      setPhase("paused");
    }
    function visibility() {
      if (document.hidden) pause();
    }
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", pause);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", pause);
    };
  }, [phase, play]);

  function reset(value = difficulty) {
    arena.current = createArena(value);
    boosting.current = false;
    setSummary(summarize(arena.current));
    if (canvas.current) drawArena(canvas.current, arena.current);
    setPhase("ready");
    play("reset");
  }

  function start() {
    if (phase === "ended") {
      arena.current = createArena(difficulty);
      setSummary(summarize(arena.current));
    }
    play("move");
    setPhase("playing");
    canvas.current?.focus({ preventScroll: true });
  }

  function pause() {
    boosting.current = false;
    if (arena.current) setSummary(summarize(arena.current));
    setPhase("paused");
  }

  function aim(event: PointerEvent<HTMLCanvasElement>) {
    if (
      phase !== "playing" ||
      !arena.current ||
      (event.pointerType !== "mouse" && !event.buttons)
    )
      return;
    const bounds = event.currentTarget.getBoundingClientRect();
    steer(arena.current, {
      x: ((event.clientX - bounds.left) * WIDTH) / bounds.width,
      y: ((event.clientY - bounds.top) * HEIGHT) / bounds.height,
    });
  }

  function keyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "Escape") return;
    if (key === "p") {
      event.preventDefault();
      if (event.repeat) return;
      if (phase === "playing") pause();
      else if (phase === "paused") start();
      return;
    }
    if (phase !== "playing" || !arena.current) return;
    if (key === " ") {
      event.preventDefault();
      boosting.current = true;
    } else if (Object.hasOwn(directions, key)) {
      event.preventDefault();
      arena.current.snakes[0].targetAngle = directions[key];
    }
  }

  return (
    <PlayPanel
      toolbar={
        <>
          <div className="stat-pair">
            <div className="stat-card">
              <span>Score</span>
              <strong>{summary.score}</strong>
            </div>
            <div className="stat-card">
              <span>Length</span>
              <strong>{summary.length}</strong>
            </div>
          </div>
          <GameControls sound={sound} onReset={() => reset()} />
          <div className="game-setting">
            <label htmlFor="snake-difficulty">Difficulty</label>
            <Select
              value={difficulty}
              onValueChange={(value) => {
                const next = value as Difficulty;
                setDifficulty(next);
                reset(next);
              }}
            >
              <SelectTrigger id="snake-difficulty">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relaxed">Relaxed · 3 rivals</SelectItem>
                <SelectItem value="classic">Classic · 4 rivals</SelectItem>
                <SelectItem value="expert">Expert · 5 rivals</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      }
      details={
        <>
          <div className="snake-best">
            <span>Personal best</span>
            <strong>{bestScores[difficulty]}</strong>
          </div>
          <h2>Leaderboard</h2>
          <ol className="snake-rank">
            {summary.ranks.map((rank, index) => (
              <li
                key={rank.id}
                className={rank.id === 0 ? "snake-rank-you" : undefined}
              >
                <span className="snake-rank-position">{index + 1}</span>
                <span
                  className="snake-rank-dot"
                  style={{ background: rank.color }}
                />
                <span>{rank.name}</span>
                <strong>{rank.score}</strong>
              </li>
            ))}
          </ol>
          <p className="sidebar-hint">
            Mouse, touch, or arrow keys / WASD to steer. Hold Space or Boost to
            sprint. Cut off rivals so their heads hit your snake, then collect
            the dropped food. Head-on collisions eliminate both snakes. Press P
            to pause or resume.
          </p>
        </>
      }
    >
      <div className="play-area snake-play-area">
        <div className="snake-status">
          <span>
            <span className="snake-status-dot" />{" "}
            <span role="status">
              {phase === "ended"
                ? "Run ended"
                : phase === "playing"
                  ? summary.knockout
                    ? `${summary.knockout} crashed into you!`
                    : "In the arena"
                  : phase === "paused"
                    ? "Paused"
                    : "Ready to play"}
            </span>
          </span>
          <span>
            {Math.floor(summary.seconds / 60)}:
            {String(summary.seconds % 60).padStart(2, "0")}
          </span>
        </div>
        <div className="snake-surface">
          <canvas
            ref={canvas}
            width={WIDTH}
            height={HEIGHT}
            tabIndex={0}
            aria-label="Snake arena. Use arrow keys or WASD to steer, Space to boost, and P to pause."
            onPointerDown={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              event.currentTarget.setPointerCapture(event.pointerId);
              aim(event);
            }}
            onPointerMove={aim}
            onKeyDown={keyDown}
            onKeyUp={(event) => {
              if (event.key === " ") {
                event.preventDefault();
                boosting.current = false;
              }
            }}
            onBlur={() => {
              boosting.current = false;
            }}
          />
          {phase !== "playing" && (
            <div className="snake-overlay">
              <div className="snake-overlay-card">
                <span className="snake-overlay-icon" aria-hidden="true">
                  {phase === "ended" ? "✦" : "●"}
                </span>
                <h2>
                  {phase === "ended"
                    ? "Nice run!"
                    : phase === "paused"
                      ? "Take a breather"
                      : "Enter the arena"}
                </h2>
                <p>
                  {phase === "ended"
                    ? `You collected ${summary.score} food. ${describeCrash(summary.crashReason)}`
                    : phase === "paused"
                      ? "Your rivals can wait."
                      : "Grow bigger. Dodge rivals."}
                </p>
                <Button className="snake-start" onClick={start}>
                  <Play size={16} />{" "}
                  {phase === "ended"
                    ? "Play again"
                    : phase === "paused"
                      ? "Resume"
                      : "Start game"}
                </Button>
              </div>
            </div>
          )}
        </div>
        <div className="snake-actions">
          <div className="snake-energy">
            <label htmlFor="snake-energy">Boost</label>
            <progress id="snake-energy" max="100" value={summary.boost}>
              {summary.boost}%
            </progress>
          </div>
          <Button
            variant="outline"
            className="snake-boost"
            disabled={phase !== "playing"}
            onPointerDown={(event) => {
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              boosting.current = true;
            }}
            onPointerUp={() => {
              boosting.current = false;
            }}
            onPointerCancel={() => {
              boosting.current = false;
            }}
            onLostPointerCapture={() => {
              boosting.current = false;
            }}
            onKeyDown={(event) => {
              if (event.key === " " || event.key === "Enter")
                boosting.current = true;
            }}
            onKeyUp={() => {
              boosting.current = false;
            }}
            onBlur={() => {
              boosting.current = false;
            }}
          >
            <Zap size={16} /> Boost
          </Button>
          <Button
            variant="outline"
            size="icon"
            disabled={phase !== "playing"}
            aria-label="Pause game"
            onClick={pause}
          >
            <Pause />
          </Button>
        </div>
      </div>
    </PlayPanel>
  );
}
