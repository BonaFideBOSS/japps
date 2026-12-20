import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isSolved,
  orderedPieces,
  puzzleSizes,
  shuffledPieces,
} from "../src/features/games/image-puzzle/engine.ts";
import {
  computerMove,
  emptyBoard,
  winningLine,
} from "../src/features/games/tic-tac-toe/engine.ts";

test("each difficulty shuffles every unique piece and never starts solved", () => {
  assert.deepEqual(puzzleSizes, [2, 3, 4, 5, 6, 7, 8, 9]);
  for (const size of puzzleSizes) {
    const pieces = shuffledPieces(size);
    assert.equal(pieces.length, size * size);
    assert.deepEqual(
      [...pieces].sort((a, b) => a - b),
      orderedPieces(size),
    );
    assert.equal(isSolved(pieces), false);
    assert.equal(isSolved(orderedPieces(size)), true);
  }
});

test("the computer takes a winning move and blocks immediate losses", () => {
  const winning = ["O", "O", null, "X", "X", null, "X", null, null];
  const blocking = ["X", "X", null, null, "O", null, null, null, null];
  for (const difficulty of ["casual", "expert"]) {
    assert.equal(computerMove(winning, difficulty), 2);
    assert.equal(computerMove(blocking, difficulty), 2);
  }
});

test("expert computer cannot lose against any sequence of legal X moves", () => {
  function tryHumanMove(board) {
    for (let index = 0; index < board.length; index++) {
      if (board[index] !== null) continue;
      const next = [...board];
      next[index] = "X";
      assert.equal(winningLine(next), undefined, "Expert allowed a human win");
      const response = computerMove(next, "expert");
      if (response === null) {
        assert.equal(next.every(Boolean), true);
        continue;
      }
      assert.equal(next[response], null);
      next[response] = "O";
      if (!winningLine(next) && !next.every(Boolean)) tryHumanMove(next);
    }
  }
  tryHumanMove(emptyBoard());
});

test("the computer never moves on a finished board", () => {
  assert.equal(
    computerMove(["X", "X", "X", null, "O", null, null, null, "O"], "expert"),
    null,
  );
  assert.equal(
    computerMove(["X", "O", "X", "X", "O", "O", "O", "X", "X"], "casual"),
    null,
  );
});
