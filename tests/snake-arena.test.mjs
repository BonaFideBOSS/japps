import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createArena,
  HEIGHT,
  RADIUS,
  steer,
  stepArena,
  WIDTH,
} from "../src/features/games/snake-arena/engine.ts";

function randomGenerator() {
  let seed = 42;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

test("difficulty sets the rival count and arena starts with food and safe heads", () => {
  for (const [level, bots] of [
    ["relaxed", 3],
    ["classic", 4],
    ["expert", 5],
  ]) {
    const arena = createArena(level, randomGenerator());
    assert.equal(arena.snakes.length, bots + 1);
    assert.equal(arena.food.length, 72);
    assert.equal(arena.ended, false);
    for (const snake of arena.snakes) {
      for (const part of snake.body) {
        assert.ok(part.x > RADIUS && part.x < WIDTH - RADIUS);
        assert.ok(part.y > RADIUS && part.y < HEIGHT - RADIUS);
      }
    }
  }
});

test("collecting food grows the player and replenishes the food supply", () => {
  const random = randomGenerator();
  const arena = createArena("classic", random);
  const player = arena.snakes[0];
  arena.food = [{ x: player.body[0].x + 10, y: player.body[0].y }];
  const result = stepArena(arena, 1 / 60, false, random);
  assert.equal(result.eaten, 1);
  assert.equal(player.score, 1);
  assert.equal(player.body.length, 11);
  assert.ok(arena.food.length >= 72);
});

test("steering gradually changes direction; boosting consumes and recovers energy", () => {
  const random = randomGenerator();
  const arena = createArena("relaxed", random);
  const player = arena.snakes[0];
  steer(arena, { x: 480, y: 500 });
  const before = { ...player.body[0] };
  stepArena(arena, 1 / 60, true, random);
  assert.ok(player.angle > 0);
  assert.ok(player.body[0].y > before.y);
  assert.ok(player.boost < 100);
  const energy = player.boost;
  stepArena(arena, 1 / 60, false, random);
  assert.ok(player.boost > energy);
});

test("hitting a wall ends the player’s run", () => {
  const random = randomGenerator();
  const wall = createArena("classic", random);
  wall.snakes[0].body[0].x = WIDTH - RADIUS - 0.1;
  assert.equal(stepArena(wall, 1 / 60, false, random).crashed, true);
  assert.deepEqual(wall.crashReason, { type: "wall" });
  const elapsed = wall.elapsed;
  stepArena(wall, 1 / 60, false, random);
  assert.equal(wall.elapsed, elapsed);
});

test("a crashed rival leaves food and respawns without removing the player", () => {
  const random = randomGenerator();
  const arena = createArena("classic", random);
  const rival = arena.snakes[1];
  rival.body[0].x = 1;
  rival.angle = Math.PI;
  const result = stepArena(arena, 1 / 60, false, random);
  assert.equal(result.opponentsCrashed, 1);
  assert.equal(arena.snakes.length, 5);
  assert.equal(arena.snakes[0].id, 0);
  assert.notEqual(
    arena.snakes.find((snake) => snake.id === 1),
    rival,
  );
  assert.ok(arena.food.length >= 72);
});

test("a rival abandons a pellet inside its turning circle and pursues reachable food", () => {
  const random = () => 0.8;
  const arena = createArena("classic", random);
  const rival = arena.snakes[1];
  arena.snakes = [arena.snakes[0], rival];
  const origin = { ...rival.body[0] };
  arena.food = [
    { x: origin.x, y: origin.y + 20 },
    { x: origin.x + 120, y: origin.y },
    ...Array.from({ length: 70 }, () => ({ x: 850, y: 500 })),
  ];
  for (let frame = 0; frame < 120; frame++) {
    assert.equal(stepArena(arena, 1 / 60, false, random).crashed, false);
  }
  assert.equal(rival.score, 1);
  assert.ok(rival.body[0].x > origin.x + 170);
});

test("a turning snake retains its segment spacing along the path it travelled", () => {
  const random = () => 0.9;
  const arena = createArena("classic", random);
  arena.snakes = [arena.snakes[0]];
  const player = arena.snakes[0];
  for (let frame = 0; frame < 300; frame++) {
    player.targetAngle = player.angle + Math.PI / 2;
    stepArena(arena, 1 / 60, false, random);
  }
  for (let i = 1; i < player.body.length; i++) {
    const previous = player.body[i - 1];
    const current = player.body[i];
    const gap = Math.hypot(previous.x - current.x, previous.y - current.y);
    assert.ok(gap > 8 && gap < 10, `Segment spacing was ${gap}`);
  }
});

test("rivals keep searching, collecting and respawning after a minute at every difficulty", () => {
  for (const difficulty of ["relaxed", "classic", "expert"]) {
    const source = randomGenerator();
    let calls = 0;
    const random = () => {
      const value = source();
      return calls++ % 2 === 0 ? 0.5 + value * 0.5 : value;
    };
    const arena = createArena(difficulty, random);
    const player = arena.snakes[0];
    // Keep the player moving in a quiet corner while rivals compete elsewhere.
    for (const point of [...player.body, ...player.trail]) point.x -= 365;
    const observations = new Map();
    let collected = 0;
    let respawns = 0;
    for (let frame = 0; frame < 60 * 60; frame++) {
      player.targetAngle = player.angle + Math.PI / 2;
      const result = stepArena(arena, 1 / 60, false, random);
      assert.equal(result.crashed, false);
      respawns += result.opponentsCrashed;
      if (frame % 120 !== 0) continue;

      for (const snake of arena.snakes.slice(1)) {
        const previous = observations.get(snake.id);
        const head = snake.body[0];
        const sameRival = previous?.snake === snake;
        const movement = sameRival
          ? Math.hypot(previous.x - head.x, previous.y - head.y)
          : Infinity;
        const stagnant =
          sameRival && movement < 45 && snake.score === previous.score;
        const stagnantSeconds = stagnant ? previous.stagnantSeconds + 2 : 0;
        assert.ok(
          stagnantSeconds < 4,
          `${difficulty}: ${snake.name} stopped exploring`,
        );
        if (sameRival) collected += snake.score - previous.score;
        observations.set(snake.id, {
          snake,
          x: head.x,
          y: head.y,
          score: snake.score,
          stagnantSeconds,
        });
      }
    }
    assert.ok(arena.elapsed > 59);
    assert.ok(collected > 100, `${difficulty}: only ${collected} pellets`);
    assert.ok(respawns > 0);
  }
});

function collisionScenario(playerPose, rivalPose) {
  const random = () => 0.7;
  const arena = createArena("classic", random);
  arena.snakes = arena.snakes.slice(0, 2);
  const [player, rival] = arena.snakes;
  for (const [snake, [x, y, angle]] of [
    [player, playerPose],
    [rival, rivalPose],
  ]) {
    snake.angle = angle;
    snake.targetAngle = angle;
    snake.body = Array.from({ length: 10 }, (_, i) => ({
      x: x - i * 9 * Math.cos(angle),
      y: y - i * 9 * Math.sin(angle),
    }));
    snake.trail = snake.body.map((part) => ({ ...part }));
    snake.trailOffset = 0;
    snake.rethink = 1;
  }
  return { arena, player, rival, random };
}

test("a rival clipping the back of the player's head dies while the player continues", () => {
  // The reported screenshot: the player turns southeast while a rival
  // approaches from behind and to the right. Their head circles overlap,
  // but the player's nose is moving clear of the collision.
  const { arena, player, rival, random } = collisionScenario(
    [480, 320, Math.PI / 4],
    [486, 304, Math.PI / 2 + 0.3],
  );
  const result = stepArena(arena, 1 / 60, false, random);
  assert.equal(result.crashed, false);
  assert.equal(result.opponentsCrashed, 1);
  assert.equal(result.knockedOut, 1);
  assert.equal(arena.ended, false);
  assert.equal(arena.crashReason, null);
  assert.equal(arena.snakes[0], player);
  assert.notEqual(arena.snakes[1], rival);
  assert.equal(arena.lastKnockout.name, rival.name);
  assert.ok(arena.food.length > 72);
  assert.ok(
    arena.food.some(
      (food) =>
        Math.hypot(food.x - rival.body[0].x, food.y - rival.body[0].y) < 1,
    ),
  );
});

test("cutting across a rival's path defeats only the snake whose head strikes the body", () => {
  const { arena, player, rival, random } = collisionScenario(
    [480, 320, 0],
    [435, 301, Math.PI / 2],
  );
  const result = stepArena(arena, 1 / 60, false, random);
  assert.equal(result.crashed, false);
  assert.equal(result.knockedOut, 1);
  assert.equal(arena.snakes[0], player);
  assert.equal(arena.lastKnockout.name, rival.name);
});

test("the player dies when their own head hits a rival's body", () => {
  const { arena, rival, random } = collisionScenario(
    [480, 320, 0],
    [499, 365, Math.PI / 2],
  );
  const result = stepArena(arena, 1 / 60, false, random);
  assert.equal(result.crashed, true);
  assert.equal(result.opponentsCrashed, 0);
  assert.deepEqual(arena.crashReason, { type: "body", rival: rival.name });
  assert.equal(arena.snakes[1], rival);
});

test("a genuine head-on collision eliminates both snakes and reports the mutual crash", () => {
  const { arena, rival, random } = collisionScenario(
    [480, 320, 0],
    [500, 320, Math.PI],
  );
  const result = stepArena(arena, 1 / 60, false, random);
  assert.equal(result.crashed, true);
  assert.equal(result.opponentsCrashed, 1);
  assert.equal(result.knockedOut, 0);
  assert.deepEqual(arena.crashReason, { type: "head-on", rival: rival.name });
  assert.equal(arena.snakes.includes(rival), false);
  assert.ok(arena.food.length > 72);
});

test("a side-by-side head graze does not count as a head-on collision", () => {
  const { arena, rival, random } = collisionScenario(
    [480, 320, 0],
    [480, 337, 0],
  );
  const result = stepArena(arena, 1 / 60, false, random);
  assert.equal(result.crashed, false);
  assert.equal(result.opponentsCrashed, 0);
  assert.equal(arena.snakes[1], rival);
});
