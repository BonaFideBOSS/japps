import assert from "node:assert/strict";
import { test } from "node:test";
import {
  facingValue,
  rollRotation,
  settledRotation,
} from "../src/features/games/ludo/die.ts";
import {
  computerMove,
  homeLanes,
  legalMoves,
  move,
  movementSteps,
  newGame,
  pass,
  players,
  roll,
  rollDie,
  safeSquares,
  sharedIndex,
  tokenHome,
  tokenPosition,
  tokenYard,
  track,
} from "../src/features/games/ludo/engine.ts";

test("the four clockwise routes each connect the start, shared track and private lane", () => {
  assert.equal(track.length, 52);
  assert.equal(new Set(track.map(String)).size, 52);
  for (const player of players) {
    assert.equal(sharedIndex(player, 0), player * 13);
    assert.deepEqual(tokenPosition(player, 0, 51), homeLanes[player][0]);
    assert.deepEqual(tokenPosition(player, 0, tokenHome), homeLanes[player][5]);
    for (let step = 1; step <= tokenHome; step++) {
      const previous = tokenPosition(player, 0, step - 1);
      const next = tokenPosition(player, 0, step);
      const distance =
        Math.abs(previous[0] - next[0]) + Math.abs(previous[1] - next[1]);
      // The four corners of the central cross connect diagonal squares.
      assert.ok(distance === 1 || distance === 2);
    }
    assert.equal(sharedIndex(player, 51), null);
  }
});

test("token movement follows each track square, including the bend into home", () => {
  assert.deepEqual(movementSteps(tokenYard, 0), [0]);
  assert.deepEqual(movementSteps(47, 53), [48, 49, 50, 51, 52, 53]);
  assert.deepEqual(movementSteps(55, tokenHome), [56]);
});

test("fair dice cover all six equally sized intervals", () => {
  for (let face = 1; face <= 6; face++) {
    assert.equal(
      rollDie(() => (face - 0.5) / 6),
      face,
    );
  }
  assert.equal(
    rollDie(() => 0),
    1,
  );
  assert.equal(
    rollDie(() => 0.999999),
    6,
  );
});

test("leaving the yard requires a six, with another roll for six", () => {
  const game = newGame();
  const failed = roll(game, 4);
  assert.equal(failed.phase, "pass");
  assert.deepEqual(legalMoves(failed), []);
  assert.equal(pass(failed).turn, 1);

  const rolled = roll(game, 6);
  assert.deepEqual(legalMoves(rolled), [0, 1, 2, 3]);
  const entered = move(rolled, 1);
  assert.deepEqual(entered.tokens[0], [-1, 0, -1, -1]);
  assert.equal(entered.turn, 0);
  assert.equal(entered.phase, "roll");
  const advanced = move(roll(entered, 5), 1);
  assert.equal(advanced.tokens[0][1], 5);
  assert.equal(advanced.turn, 1);
  assert.deepEqual(game.tokens[0], [-1, -1, -1, -1]);
});

test("three consecutive sixes forfeit only the third roll", () => {
  const first = move(roll(newGame(), 6), 0);
  const second = move(roll(first, 6), 1);
  const third = roll(second, 6);
  assert.equal(third.phase, "pass");
  assert.equal(pass(third).turn, 1);
  assert.equal(pass(third).sixes, 0);
  assert.deepEqual(pass(third).tokens[0], [0, 0, -1, -1]);
  assert.deepEqual(legalMoves(third), []);
});

test("landings on ordinary squares capture rivals, safe squares protect all colors", () => {
  const initial = newGame();
  const capturing = {
    ...initial,
    tokens: [
      [10, -1, -1, -1],
      [1, -1, -1, -1],
      initial.tokens[2],
      initial.tokens[3],
    ],
  };
  const captured = move(roll(capturing, 4), 0);
  assert.equal(captured.tokens[0][0], 14);
  assert.equal(captured.tokens[1][0], tokenYard);

  const safe = {
    ...initial,
    tokens: [
      [10, -1, -1, -1],
      [0, -1, -1, -1],
      initial.tokens[2],
      initial.tokens[3],
    ],
  };
  const landed = move(roll(safe, 3), 0);
  assert.equal(landed.tokens[0][0], 13);
  assert.equal(landed.tokens[1][0], 0);
});

test("opposing blockades prevent both crossing and landing", () => {
  const initial = newGame();
  const blocked = {
    ...initial,
    tokens: [
      [3, -1, -1, -1],
      [44, 44, -1, -1],
      initial.tokens[2],
      initial.tokens[3],
    ],
  };
  assert.equal(roll(blocked, 2).phase, "pass");
  assert.equal(roll(blocked, 4).phase, "pass");
  assert.deepEqual(legalMoves(roll(blocked, 1)), [0]);
});

test("home requires an exact roll and four finished tokens end the game", () => {
  const initial = newGame();
  const almost = {
    ...initial,
    tokens: [[56, 56, 56, 53], ...initial.tokens.slice(1)],
  };
  assert.equal(roll(almost, 4).phase, "pass");
  const won = move(roll(almost, 3), 3);
  assert.equal(won.winner, 0);
  assert.equal(won.phase, "finished");
  assert.deepEqual(won.tokens[0], [56, 56, 56, 56]);
  assert.equal(roll(won, 6), won);
  assert.equal(move(won, 3), won);
  assert.equal(computerMove(won), null);
});

test("computer picks a winning or capturing move over an ordinary move", () => {
  const initial = newGame();
  const capturing = {
    ...initial,
    tokens: [
      [10, 3, -1, -1],
      [1, -1, -1, -1],
      initial.tokens[2],
      initial.tokens[3],
    ],
  };
  assert.equal(computerMove(roll(capturing, 4)), 0);
  const finishing = {
    ...initial,
    tokens: [[53, 15, -1, -1], ...initial.tokens.slice(1)],
  };
  assert.equal(computerMove(roll(finishing, 3)), 0);
});

test("multiple complete seeded matches preserve legal positions and determine a winner", () => {
  for (const seed of [54, 819, 1952, 12345, 4412]) {
    let randomState = seed;
    function random() {
      randomState = (Math.imul(1664525, randomState) + 1013904223) >>> 0;
      return randomState / 2 ** 32;
    }
    let game = newGame();
    for (let step = 0; step < 8000 && game.phase !== "finished"; step++) {
      if (game.phase === "roll") game = roll(game, rollDie(random));
      else if (game.phase === "pass") game = pass(game);
      else {
        const choice = computerMove(game);
        assert.ok(legalMoves(game).includes(choice));
        game = move(game, choice);
      }
      for (const tokens of game.tokens) {
        assert.equal(tokens.length, 4);
        for (const progress of tokens)
          assert.ok(progress >= tokenYard && progress <= tokenHome);
      }
      const occupied = new Map();
      for (const player of players) {
        for (const progress of game.tokens[player]) {
          const index = sharedIndex(player, progress);
          if (index === null || safeSquares.has(index)) continue;
          assert.ok(!occupied.has(index) || occupied.get(index) === player);
          occupied.set(index, player);
        }
      }
    }
    assert.equal(game.phase, "finished");
    assert.ok(game.tokens[game.winner].every((piece) => piece === tokenHome));
  }
});

test("a rounded die displays the selected face after every possible roll", () => {
  for (let value = 1; value <= 6; value++) {
    assert.equal(facingValue(settledRotation(value)), value);
    for (let previous = 1; previous <= 6; previous++) {
      const start = settledRotation(previous);
      assert.deepEqual(rollRotation(start, value, 0), start);
      assert.equal(facingValue(rollRotation(start, value, 1)), value);
    }
  }
});
