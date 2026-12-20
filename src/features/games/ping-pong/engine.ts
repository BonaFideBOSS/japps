export const WIDTH = 864;
export const HEIGHT = 540;
export const BALL_RADIUS = 9;
export const PADDLE_WIDTH = 14;
export const PADDLE_HEIGHT = 104;
export const LEFT = 37;
export const RIGHT = WIDTH - LEFT - PADDLE_WIDTH;
export const WIN_SCORE = 7;

export type Difficulty = "easy" | "normal" | "hard";
export type Player = "you" | "cpu";
type Paddle = { y: number; velocity: number };
export type Match = {
  player: Paddle;
  opponent: Paddle;
  ball: { x: number; y: number; vx: number; vy: number };
  score: Record<Player, number>;
  winner: Player | null;
  difficulty: Difficulty;
  serve: number;
  rally: number;
  bestRally: number;
  lastPoint: Player | null;
  hit: Player | null;
  hitTime: number;
};
export type Control = { target: number | null; direction: number };

const levels = {
  easy: { speed: 205, precision: 51, reaction: 0.15 },
  normal: { speed: 305, precision: 24, reaction: 0.45 },
  hard: { speed: 400, precision: 8, reaction: 0.8 },
};
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function serveBall(match: Match, direction: number, random: () => number) {
  const angle = (random() - 0.5) * 0.9;
  match.ball = {
    x: WIDTH / 2,
    y: HEIGHT / 2,
    vx: direction * 335 * Math.cos(angle),
    vy: 335 * Math.sin(angle),
  };
  match.serve = 1.15;
  match.rally = 0;
  match.hit = null;
  match.hitTime = 0;
}

export function createMatch(
  difficulty: Difficulty,
  random = Math.random,
): Match {
  const match: Match = {
    player: { y: HEIGHT / 2, velocity: 0 },
    opponent: { y: HEIGHT / 2, velocity: 0 },
    ball: { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0 },
    score: { you: 0, cpu: 0 },
    winner: null,
    difficulty,
    serve: 0,
    rally: 0,
    bestRally: 0,
    lastPoint: null,
    hit: null,
    hitTime: 0,
  };
  serveBall(match, random() < 0.5 ? -1 : 1, random);
  return match;
}

function movePaddle(paddle: Paddle, target: number, speed: number, dt: number) {
  const previous = paddle.y;
  paddle.y = clamp(
    paddle.y + clamp(target - paddle.y, -speed * dt, speed * dt),
    PADDLE_HEIGHT / 2 + 8,
    HEIGHT - PADDLE_HEIGHT / 2 - 8,
  );
  paddle.velocity = dt > 0 ? (paddle.y - previous) / dt : 0;
}

function botTarget(match: Match) {
  const { ball, opponent, difficulty } = match;
  if (ball.vx <= 0 || match.serve > 0) return HEIGHT / 2;
  const level = levels[difficulty];
  const time = Math.max(0, (RIGHT - BALL_RADIUS - ball.x) / ball.vx);
  const range = HEIGHT - BALL_RADIUS * 2;
  const projected = ball.y - BALL_RADIUS + ball.vy * time;
  const folded = ((projected % (range * 2)) + range * 2) % (range * 2);
  const predicted =
    BALL_RADIUS + (folded > range ? range * 2 - folded : folded);
  const desired =
    ball.y +
    (predicted - ball.y) * level.reaction +
    Math.sin(match.rally * 2.7 + match.score.you) * level.precision;
  return Math.abs(opponent.y - desired) < 8 ? opponent.y : desired;
}

function hitPaddle(match: Match, paddle: Paddle, player: Player) {
  const ball = match.ball;
  const offset = clamp((ball.y - paddle.y) / (PADDLE_HEIGHT / 2), -1, 1);
  const angle = clamp(offset * 0.98 + paddle.velocity * 0.0004, -1.1, 1.1);
  const speed = Math.min(690, Math.hypot(ball.vx, ball.vy) * 1.065 + 9);
  ball.vx = Math.cos(angle) * speed * (player === "you" ? 1 : -1);
  ball.vy = Math.sin(angle) * speed;
  ball.x =
    player === "you" ? LEFT + PADDLE_WIDTH + BALL_RADIUS : RIGHT - BALL_RADIUS;
  match.rally++;
  match.bestRally = Math.max(match.bestRally, match.rally);
  match.hit = player;
  match.hitTime = 0.17;
}

export type StepEvent = "paddle" | "wall" | "point" | "win" | null;
export function stepMatch(
  match: Match,
  control: Control,
  seconds: number,
  random = Math.random,
): StepEvent {
  if (match.winner) return null;
  const dt = clamp(seconds, 0, 1 / 30);
  const target =
    control.target ?? match.player.y + control.direction * 520 * dt;
  movePaddle(match.player, target, control.target === null ? 520 : 900, dt);
  movePaddle(
    match.opponent,
    botTarget(match),
    levels[match.difficulty].speed,
    dt,
  );
  match.hitTime = Math.max(0, match.hitTime - dt);
  if (match.serve > 0) {
    match.serve = Math.max(0, match.serve - dt);
    return null;
  }
  const ball = match.ball;
  const oldX = ball.x;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  let event: StepEvent = null;
  if (ball.y < BALL_RADIUS || ball.y > HEIGHT - BALL_RADIUS) {
    ball.y = clamp(ball.y, BALL_RADIUS, HEIGHT - BALL_RADIUS);
    ball.vy = -ball.vy;
    event = "wall";
  }
  const leftFace = LEFT + PADDLE_WIDTH + BALL_RADIUS;
  const rightFace = RIGHT - BALL_RADIUS;
  const leftHit =
    ball.vx < 0 &&
    oldX >= leftFace &&
    ball.x <= leftFace &&
    Math.abs(ball.y - match.player.y) <= PADDLE_HEIGHT / 2 + BALL_RADIUS;
  const rightHit =
    ball.vx > 0 &&
    oldX <= rightFace &&
    ball.x >= rightFace &&
    Math.abs(ball.y - match.opponent.y) <= PADDLE_HEIGHT / 2 + BALL_RADIUS;
  if (leftHit || rightHit) {
    hitPaddle(
      match,
      leftHit ? match.player : match.opponent,
      leftHit ? "you" : "cpu",
    );
    return "paddle";
  }
  if (ball.x < -BALL_RADIUS || ball.x > WIDTH + BALL_RADIUS) {
    const point = ball.x < 0 ? "cpu" : "you";
    match.score[point]++;
    match.lastPoint = point;
    if (match.score[point] === WIN_SCORE) {
      match.winner = point;
      return "win";
    }
    serveBall(match, point === "you" ? 1 : -1, random);
    return "point";
  }
  return event;
}
