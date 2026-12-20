export const WIDTH = 960;
export const HEIGHT = 640;
export const RADIUS = 11;
const SPACING = 9;
const FOOD_GOAL = 72;
const MAX_LENGTH = 115;

export type Difficulty = "relaxed" | "classic" | "expert";
export type Point = { x: number; y: number };
export type Snake = {
  id: number;
  name: string;
  color: string;
  body: Point[];
  angle: number;
  targetAngle: number;
  score: number;
  boost: number;
  rethink: number;
};
export type Arena = {
  snakes: Snake[];
  food: Point[];
  elapsed: number;
  ended: boolean;
  difficulty: Difficulty;
};

export const settings = {
  relaxed: { bots: 3, speed: 100 },
  classic: { bots: 4, speed: 132 },
  expert: { bots: 5, speed: 158 },
} satisfies Record<Difficulty, { bots: number; speed: number }>;

const palette = [
  "#c4fb78",
  "#fb85b5",
  "#79d9ff",
  "#ffca7b",
  "#bd9aff",
  "#5de2ce",
];
const names = ["You", "Nova", "Pixel", "Mango", "Orbit", "Echo"];
const starts = [
  { x: 480, y: 320, angle: 0 },
  { x: 145, y: 125, angle: 0 },
  { x: 815, y: 125, angle: Math.PI },
  { x: 145, y: 515, angle: 0 },
  { x: 815, y: 515, angle: Math.PI },
  { x: 480, y: 95, angle: Math.PI / 2 },
];

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function edgeDistance(p: Point) {
  return Math.min(p.x, p.y, WIDTH - p.x, HEIGHT - p.y);
}

function makeSnake(id: number, start: Point, angle: number): Snake {
  return {
    id,
    name: names[id],
    color: palette[id],
    body: Array.from({ length: 10 }, (_, i) => ({
      x: start.x - i * SPACING * Math.cos(angle),
      y: start.y - i * SPACING * Math.sin(angle),
    })),
    angle,
    targetAngle: angle,
    score: 0,
    boost: 100,
    rethink: 0,
  };
}

function randomPoint(random: () => number): Point {
  const margin = 32;
  return {
    x: margin + random() * (WIDTH - margin * 2),
    y: margin + random() * (HEIGHT - margin * 2),
  };
}

function fillFood(arena: Arena, random: () => number) {
  while (arena.food.length < FOOD_GOAL) {
    arena.food.push(randomPoint(random));
  }
}

export function createArena(
  difficulty: Difficulty,
  random = Math.random,
): Arena {
  const arena: Arena = {
    snakes: starts
      .slice(0, settings[difficulty].bots + 1)
      .map((point, id) => makeSnake(id, point, point.angle)),
    food: [],
    elapsed: 0,
    ended: false,
    difficulty,
  };
  fillFood(arena, random);
  return arena;
}

function turnToward(angle: number, target: number, limit: number) {
  const delta = Math.atan2(Math.sin(target - angle), Math.cos(target - angle));
  return angle + Math.max(-limit, Math.min(limit, delta));
}

function chooseDirection(snake: Snake, arena: Arena) {
  const head = snake.body[0];
  const closest = arena.food.reduce((best, food) =>
    distance(head, food) < distance(head, best) ? food : best,
  );
  const goal = Math.atan2(closest.y - head.y, closest.x - head.x);
  let bestScore = -Infinity;
  let best = snake.angle;
  const rivals = arena.snakes.filter((other) => other.id !== snake.id);
  for (let offset = -4; offset <= 4; offset++) {
    const angle = goal + (offset * Math.PI) / 5;
    const near = {
      x: head.x + Math.cos(angle) * 35,
      y: head.y + Math.sin(angle) * 35,
    };
    const far = {
      x: head.x + Math.cos(angle) * 80,
      y: head.y + Math.sin(angle) * 80,
    };
    let safety = Math.min(edgeDistance(near), edgeDistance(far));
    for (const other of rivals) {
      for (const part of other.body) {
        safety = Math.min(safety, distance(part, near), distance(part, far));
      }
    }
    const score =
      Math.min(safety, 65) +
      Math.cos(angle - goal) * 25 +
      Math.cos(angle - snake.angle) * 14;
    if (score > bestScore) {
      bestScore = score;
      best = angle;
    }
  }
  return best;
}

function moveSnake(snake: Snake, speed: number, seconds: number) {
  snake.angle = turnToward(snake.angle, snake.targetAngle, 5.8 * seconds);
  const head = snake.body[0];
  head.x += Math.cos(snake.angle) * speed * seconds;
  head.y += Math.sin(snake.angle) * speed * seconds;
  for (let i = 1; i < snake.body.length; i++) {
    const previous = snake.body[i - 1];
    const part = snake.body[i];
    const gap = distance(previous, part);
    if (gap > SPACING) {
      part.x = previous.x + ((part.x - previous.x) / gap) * SPACING;
      part.y = previous.y + ((part.y - previous.y) / gap) * SPACING;
    }
  }
}

function respawn(id: number, arena: Arena, random: () => number) {
  // Choose a clear spawn with the full starting body inside the arena.
  let best = makeSnake(id, starts[id], starts[id].angle);
  let largestGap = -Infinity;
  for (let attempt = 0; attempt < 30; attempt++) {
    const point = randomPoint(random);
    const angle = Math.atan2(HEIGHT / 2 - point.y, WIDTH / 2 - point.x);
    const candidate = makeSnake(id, point, angle);
    const gap = Math.min(
      ...candidate.body.map((part) => {
        let clearance = edgeDistance(part);
        for (const other of arena.snakes) {
          for (const segment of other.body) {
            clearance = Math.min(clearance, distance(part, segment));
          }
        }
        return clearance;
      }),
    );
    if (gap > largestGap) {
      best = candidate;
      largestGap = gap;
    }
    if (gap > 40) break;
  }
  return best;
}

export function steer(arena: Arena, target: Point) {
  const player = arena.snakes[0];
  const head = player.body[0];
  if (distance(head, target) > 8) {
    player.targetAngle = Math.atan2(target.y - head.y, target.x - head.x);
  }
}

export function stepArena(
  arena: Arena,
  seconds: number,
  boost: boolean,
  random = Math.random,
) {
  if (arena.ended) return { eaten: 0, crashed: false, opponentsCrashed: 0 };
  const dt = Math.min(1 / 30, Math.max(0, seconds));
  arena.elapsed += dt;
  const player = arena.snakes[0];
  const boosted = boost && player.boost > 0;
  player.boost = Math.max(
    0,
    Math.min(100, player.boost + (boost ? (boosted ? -32 : 0) : 19) * dt),
  );
  let eaten = 0;
  for (const snake of arena.snakes) {
    if (snake.id !== 0) {
      snake.rethink -= dt;
      if (snake.rethink <= 0) {
        snake.targetAngle = chooseDirection(snake, arena);
        snake.rethink = 0.16;
      }
    }
    moveSnake(
      snake,
      snake.id === 0 ? (boosted ? 217 : 144) : settings[arena.difficulty].speed,
      dt,
    );
    const head = snake.body[0];
    for (let i = arena.food.length - 1; i >= 0; i--) {
      if (distance(head, arena.food[i]) < RADIUS + 6) {
        arena.food.splice(i, 1);
        snake.score++;
        if (snake.body.length < MAX_LENGTH)
          snake.body.push({ ...snake.body[snake.body.length - 1] });
        if (snake.id === 0) eaten++;
      }
    }
    fillFood(arena, random);
  }
  const dead = arena.snakes.filter((snake) => {
    const head = snake.body[0];
    return (
      edgeDistance(head) < RADIUS ||
      arena.snakes.some(
        (other) =>
          other.id !== snake.id &&
          other.body.some((part) => distance(head, part) < RADIUS * 1.7),
      )
    );
  });
  if (dead.some((snake) => snake.id === 0)) {
    arena.ended = true;
    return { eaten, crashed: true, opponentsCrashed: 0 };
  }
  for (const snake of dead) {
    // A defeated rival leaves a trail of extra food before re-entering.
    arena.food.push(
      ...snake.body
        .filter((_, index) => index % 3 === 0)
        .map((part) => ({ ...part })),
    );
  }
  arena.food = arena.food.slice(0, FOOD_GOAL + 60);
  arena.snakes = arena.snakes.filter((snake) => !dead.includes(snake));
  for (const snake of dead) arena.snakes.push(respawn(snake.id, arena, random));
  return { eaten, crashed: false, opponentsCrashed: dead.length };
}
