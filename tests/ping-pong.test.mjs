import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BALL_RADIUS,
  createMatch,
  HEIGHT,
  LEFT,
  PADDLE_HEIGHT,
  PADDLE_WIDTH,
  RIGHT,
  stepMatch,
  WIDTH,
  WIN_SCORE,
} from "../src/features/games/ping-pong/engine.ts";

const neutral = { target: null, direction: 0 };
const step = (match, control = neutral) =>
  stepMatch(match, control, 1 / 120, () => 0.5);

test("a new match is 0-0 and holds the ball before each serve", () => {
  const match = createMatch("normal", () => 0.5);
  assert.deepEqual(match.score, { you: 0, cpu: 0 });
  step(match);
  assert.equal(match.ball.x, WIDTH / 2);
  assert.equal(match.ball.y, HEIGHT / 2);
  for (let i = 0; i < 150; i++) step(match);
  assert.ok(match.ball.x > WIDTH / 2);
});

test("pointer and keyboard controls move the paddle and keep it inside the table", () => {
  const match = createMatch("normal");
  for (let i = 0; i < 100; i++) step(match, { target: 10000, direction: 0 });
  assert.equal(match.player.y, HEIGHT - PADDLE_HEIGHT / 2 - 8);
  for (let i = 0; i < 200; i++) step(match, { target: null, direction: -1 });
  assert.equal(match.player.y, PADDLE_HEIGHT / 2 + 8);
});

test("a paddle hit changes ball direction, increases rally, and gives angled returns", () => {
  const match = createMatch("normal");
  match.serve = 0;
  match.ball = {
    x: LEFT + PADDLE_WIDTH + BALL_RADIUS + 1,
    y: match.player.y + 35,
    vx: -400,
    vy: 0,
  };
  assert.equal(step(match), "paddle");
  assert.ok(match.ball.vx > 0);
  assert.ok(match.ball.vy > 0);
  assert.equal(match.rally, 1);
  assert.equal(match.bestRally, 1);
  match.ball = {
    x: RIGHT - BALL_RADIUS - 1,
    y: match.opponent.y,
    vx: 400,
    vy: 0,
  };
  assert.equal(step(match), "paddle");
  assert.ok(match.ball.vx < 0);
  assert.equal(match.rally, 2);
});

test("the top and bottom edges reflect the ball", () => {
  const match = createMatch("normal");
  match.serve = 0;
  match.ball = { x: WIDTH / 2, y: BALL_RADIUS + 0.1, vx: 300, vy: -400 };
  assert.equal(step(match), "wall");
  assert.equal(match.ball.vy, 400);
  match.ball.y = HEIGHT - BALL_RADIUS - 0.1;
  assert.equal(step(match), "wall");
  assert.equal(match.ball.vy, -400);
});

test("missed balls score for the other side and serve resumes until seven", () => {
  const match = createMatch("normal");
  match.serve = 0;
  match.ball = { x: -BALL_RADIUS, y: 15, vx: -300, vy: 0 };
  assert.equal(step(match), "point");
  assert.equal(match.score.cpu, 1);
  assert.ok(match.serve > 0);
  for (let i = 1; i <= WIN_SCORE; i++) {
    match.serve = 0;
    match.ball = { x: WIDTH + BALL_RADIUS, y: 15, vx: 400, vy: 0 };
    assert.equal(step(match), i === WIN_SCORE ? "win" : "point");
    assert.equal(match.score.you, i);
  }
  assert.equal(match.winner, "you");
  assert.equal(step(match), null);
  assert.equal(match.score.you, WIN_SCORE);
});

test("computer moves to intercept incoming balls and difficulty changes reaction speed", () => {
  const easy = createMatch("easy");
  const hard = createMatch("hard");
  for (const match of [easy, hard]) {
    match.serve = 0;
    match.ball = { x: WIDTH / 2, y: 40, vx: 300, vy: 0 };
    for (let i = 0; i < 20; i++) step(match);
  }
  assert.ok(easy.opponent.y < HEIGHT / 2);
  assert.ok(hard.opponent.y < easy.opponent.y);
});
