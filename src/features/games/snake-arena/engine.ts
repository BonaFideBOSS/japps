export const WIDTH = 960;
export const HEIGHT = 640;
export const RADIUS = 11;
const SPACING = 9;
const FOOD_GOAL = 72;
const MAX_LENGTH = 115;
const TURN_RATE = 5.8;
const AI_CLEARANCE = RADIUS * 1.7;
const NOSE_RADIUS = RADIUS * 0.55;
const NOSE_OFFSET = RADIUS - NOSE_RADIUS;
const PICKUP_DISTANCE = RADIUS + 6;
const THINK_INTERVAL = 0.16;
const PROGRESS_INTERVAL = 1.5;

export type Difficulty = "relaxed" | "classic" | "expert";
export type Point = { x: number; y: number };
type Navigation = {
  goal: Point | null;
  goalUntil: number;
  anchor: Point;
  checkAt: number;
  escapeUntil: number;
};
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
  navigation: Navigation | null;
  trail: Point[];
  trailOffset: number;
  lastPickup: number;
};
export type CrashReason =
  { type: "wall" } | { type: "head" | "body" | "head-on"; rival: string };

export type Arena = {
  snakes: Snake[];
  food: Point[];
  elapsed: number;
  ended: boolean;
  crashReason: CrashReason | null;
  lastKnockout: { name: string; at: number } | null;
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

export function segmentRadius(snake: Snake, index: number) {
  return RADIUS - Math.min(3.5, (index / snake.body.length) * 3.5);
}

type Impact = { part: "wall" } | { part: "head" | "body"; target: Snake };

function findImpact(snake: Snake, snakes: Snake[]): Impact | null {
  const head = snake.body[0];
  if (edgeDistance(head) < RADIUS) return { part: "wall" };

  // Only the leading part of a snake's head causes a fatal collision.
  // Its sides, back, and trailing segments can be used to cut rivals off.
  // Testing the entire head circle against another head was symmetric even
  // when one snake was moving away from the point of contact.
  const nose = {
    x: head.x + Math.cos(snake.angle) * NOSE_OFFSET,
    y: head.y + Math.sin(snake.angle) * NOSE_OFFSET,
  };
  let impact: Impact | null = null;
  let closest = 0;
  for (const other of snakes) {
    if (other.id === snake.id) continue;
    for (let i = 0; i < other.body.length; i++) {
      const gap =
        distance(nose, other.body[i]) - NOSE_RADIUS - segmentRadius(other, i);
      if (gap < closest) {
        closest = gap;
        impact = { part: i === 0 ? "head" : "body", target: other };
      }
    }
  }
  return impact;
}

function edgeDistance(p: Point) {
  return Math.min(p.x, p.y, WIDTH - p.x, HEIGHT - p.y);
}

function makeSnake(id: number, start: Point, angle: number): Snake {
  const body = Array.from({ length: 10 }, (_, i) => ({
    x: start.x - i * SPACING * Math.cos(angle),
    y: start.y - i * SPACING * Math.sin(angle),
  }));
  return {
    id,
    name: names[id],
    color: palette[id],
    body,
    trail: body.map((part) => ({ ...part })),
    trailOffset: 0,
    lastPickup: -Infinity,
    angle,
    targetAngle: angle,
    score: 0,
    boost: 100,
    rethink: 0,
    navigation:
      id === 0
        ? null
        : {
            goal: null,
            goalUntil: 0,
            anchor: { ...start },
            checkAt: 0,
            escapeUntil: 0,
          },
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
    crashReason: null,
    lastKnockout: null,
    difficulty,
  };
  fillFood(arena, random);
  return arena;
}

function angleDifference(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function turnToward(angle: number, target: number, limit: number) {
  const delta = angleDifference(angle, target);
  return angle + Math.max(-limit, Math.min(limit, delta));
}

function bearing(from: Point, to: Point) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

// A target inside the snake's minimum turning circle cannot be approached
// head-on. Chasing it would make the snake orbit the same pellet indefinitely.
function canReach(snake: Snake, target: Point, speed: number) {
  const head = snake.body[0];
  const delta = Math.abs(angleDifference(snake.angle, bearing(head, target)));
  const gap = distance(head, target);
  const turnRadius = speed / TURN_RATE;
  return (
    delta < Math.PI * 0.72 &&
    (delta < 0.4 ||
      gap + PICKUP_DISTANCE * 0.5 >= 2 * turnRadius * Math.sin(delta))
  );
}

function chooseGoal(snake: Snake, arena: Arena, speed: number): Point | null {
  const head = snake.body[0];
  let target: Point | null = null;
  let best = Infinity;
  for (const food of arena.food) {
    if (!canReach(snake, food, speed)) continue;
    const delta = Math.abs(angleDifference(snake.angle, bearing(head, food)));
    const cost = distance(head, food) + delta * 42;
    if (cost < best) {
      best = cost;
      target = food;
    }
  }
  return target;
}

function clearanceAt(point: Point, rivals: Snake[]) {
  let clearance = edgeDistance(point);
  const limit = 78;
  let squared = limit * limit;
  for (const rival of rivals) {
    for (const part of rival.body) {
      const dx = point.x - part.x;
      const dy = point.y - part.y;
      squared = Math.min(squared, dx * dx + dy * dy);
    }
  }
  clearance = Math.min(clearance, Math.sqrt(squared));
  return clearance;
}

function chooseDirection(snake: Snake, arena: Arena, speed: number) {
  const navigation = snake.navigation;
  if (!navigation) return snake.angle;
  const head = snake.body[0];
  if (arena.elapsed >= navigation.checkAt) {
    if (
      navigation.checkAt > 0 &&
      distance(head, navigation.anchor) < speed * PROGRESS_INTERVAL * 0.34
    ) {
      // Break out of a tight turn or blocked approach by committing to open
      // space for a while. Safety checks still steer around walls and rivals.
      navigation.escapeUntil = arena.elapsed + 1.2;
      navigation.goal = null;
    }
    navigation.anchor = { ...head };
    navigation.checkAt = arena.elapsed + PROGRESS_INTERVAL;
  }

  const escaping = arena.elapsed < navigation.escapeUntil;
  if (
    !escaping &&
    (!navigation.goal ||
      !arena.food.includes(navigation.goal) ||
      arena.elapsed >= navigation.goalUntil ||
      !canReach(snake, navigation.goal, speed))
  ) {
    navigation.goal = chooseGoal(snake, arena, speed);
    navigation.goalUntil = arena.elapsed + 2.4;
  }
  const goal = escaping ? null : navigation.goal;
  const desired = goal ? bearing(head, goal) : snake.angle;
  const targetDelta = angleDifference(snake.angle, desired);
  const rivals = arena.snakes.filter((other) => other.id !== snake.id);
  let bestScore = -Infinity;
  let best = snake.angle;

  // Score the actual curved trajectory, not a ray pointing at the target.
  // Looking only along a ray allowed bots to turn toward pellets they would
  // miss and repeatedly circle instead of making progress.
  for (const delta of [
    0,
    targetDelta,
    -0.45,
    0.45,
    -0.9,
    0.9,
    -1.45,
    1.45,
    -2.2,
    2.2,
  ]) {
    const target = snake.angle + delta;
    let heading = snake.angle;
    const projected = { ...head };
    let clearance = Infinity;
    let closestGoal = goal ? distance(head, goal) : 0;
    const interval = 0.12;
    for (let i = 0; i < 6; i++) {
      heading = turnToward(heading, target, TURN_RATE * interval);
      projected.x += Math.cos(heading) * speed * interval;
      projected.y += Math.sin(heading) * speed * interval;
      clearance = Math.min(clearance, clearanceAt(projected, rivals));
      if (goal) closestGoal = Math.min(closestGoal, distance(projected, goal));
    }
    const safe = clearance >= AI_CLEARANCE + 5;
    const progress = goal ? distance(head, goal) - closestGoal : 0;
    const remaining = goal ? distance(projected, goal) : 0;
    const safetyPenalty = Math.max(0, 42 - clearance) * 2;
    const score =
      (safe ? 0 : -500) +
      progress * 1.4 -
      remaining * 0.22 -
      Math.abs(delta) * (escaping ? 28 : 8) -
      safetyPenalty +
      Math.min(clearance, 78) * 0.13;
    if (score > bestScore) {
      bestScore = score;
      best = target;
    }
  }
  return best;
}

function moveSnake(snake: Snake, speed: number, seconds: number) {
  snake.angle = turnToward(snake.angle, snake.targetAngle, TURN_RATE * seconds);
  const head = snake.body[0];
  const x = head.x;
  const y = head.y;
  const travelled = speed * seconds;
  head.x += Math.cos(snake.angle) * travelled;
  head.y += Math.sin(snake.angle) * travelled;
  // Keep the body on the path travelled by its head, at a constant arc-length
  // spacing. Following the preceding segment with only a distance constraint
  // compressed the body into a blob when the snake turned sharply.
  if (snake.trailOffset + travelled >= SPACING) {
    const fraction = (SPACING - snake.trailOffset) / travelled;
    snake.trail.unshift({
      x: x + (head.x - x) * fraction,
      y: y + (head.y - y) * fraction,
    });
    if (snake.trail.length > MAX_LENGTH + 1) snake.trail.pop();
    snake.trailOffset -= SPACING;
  }
  snake.trailOffset += travelled;

  const fraction = 1 - snake.trailOffset / SPACING;
  for (let i = 1; i < snake.body.length; i++) {
    const a = snake.trail[Math.min(i - 1, snake.trail.length - 1)];
    const b = snake.trail[Math.min(i, snake.trail.length - 1)];
    snake.body[i].x = a.x + (b.x - a.x) * fraction;
    snake.body[i].y = a.y + (b.y - a.y) * fraction;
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
  if (arena.ended) {
    return { eaten: 0, crashed: false, opponentsCrashed: 0, knockedOut: 0 };
  }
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
        snake.targetAngle = chooseDirection(
          snake,
          arena,
          settings[arena.difficulty].speed,
        );
        snake.rethink = THINK_INTERVAL;
      }
    }
    moveSnake(
      snake,
      snake.id === 0 ? (boosted ? 217 : 144) : settings[arena.difficulty].speed,
      dt,
    );
    const head = snake.body[0];
    for (let i = arena.food.length - 1; i >= 0; i--) {
      if (distance(head, arena.food[i]) < PICKUP_DISTANCE) {
        arena.food.splice(i, 1);
        snake.score++;
        snake.lastPickup = arena.elapsed;
        if (snake.body.length < MAX_LENGTH)
          snake.body.push({ ...snake.body[snake.body.length - 1] });
        if (snake.id === 0) eaten++;
      }
    }
    fillFood(arena, random);
  }
  // Classify every impact against the same frame before removing snakes.
  // A rival striking the player's body must never remove the player.
  const impacts = new Map<Snake, Impact>();
  for (const snake of arena.snakes) {
    const impact = findImpact(snake, arena.snakes);
    if (impact) impacts.set(snake, impact);
  }
  if (impacts.size === 0) {
    return { eaten, crashed: false, opponentsCrashed: 0, knockedOut: 0 };
  }

  const playerImpact = impacts.get(player);
  if (playerImpact) {
    arena.ended = true;
    if (playerImpact.part === "wall") {
      arena.crashReason = { type: "wall" };
    } else {
      const rivalImpact = impacts.get(playerImpact.target);
      const headOn =
        playerImpact.part === "head" &&
        rivalImpact?.part === "head" &&
        rivalImpact.target === player;
      arena.crashReason = {
        type: headOn ? "head-on" : playerImpact.part,
        rival: playerImpact.target.name,
      };
    }
  }

  const dead = [...impacts.keys()].filter((snake) => snake.id !== 0);
  let knockedOut = 0;
  for (const snake of dead) {
    const impact = impacts.get(snake);
    if (
      !playerImpact &&
      impact &&
      impact.part !== "wall" &&
      impact.target === player
    ) {
      knockedOut++;
      arena.lastKnockout = { name: snake.name, at: arena.elapsed };
    }
    // Retain the newly dropped food even when many previous pellets remain.
    arena.food.push(
      ...snake.body
        .filter((_, index) => index % 2 === 0)
        .filter((part) => edgeDistance(part) > RADIUS)
        .map((part) => ({ ...part })),
    );
  }
  arena.food = arena.food.slice(-(FOOD_GOAL + 60));
  arena.snakes = arena.snakes.filter(
    (snake) => snake.id === 0 || !impacts.has(snake),
  );
  if (!arena.ended) {
    for (const snake of dead)
      arena.snakes.push(respawn(snake.id, arena, random));
  }
  return {
    eaten,
    crashed: Boolean(playerImpact),
    opponentsCrashed: dead.length,
    knockedOut,
  };
}
