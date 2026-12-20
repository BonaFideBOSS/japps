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

test("a wall or another snake's body ends the player's run", () => {
  const random = randomGenerator();
  const wall = createArena("classic", random);
  wall.snakes[0].body[0].x = WIDTH - RADIUS - 0.1;
  assert.equal(stepArena(wall, 1 / 60, false, random).crashed, true);
  const elapsed = wall.elapsed;
  stepArena(wall, 1 / 60, false, random);
  assert.equal(wall.elapsed, elapsed);
  const collision = createArena("classic", random);
  collision.snakes[1].body = [{ x: 490, y: 320 }];
  assert.equal(stepArena(collision, 1 / 60, false, random).crashed, true);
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
