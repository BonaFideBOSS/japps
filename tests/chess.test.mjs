import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyChessAction,
  applyMove,
  computerMove,
  freshMatch,
  gameResult,
  inCheck,
  initialPosition,
  legalMoves,
  positionKey,
} from "../src/features/games/chess/engine.ts";

function square(name) {
  return (8 - Number(name[1])) * 8 + "abcdefgh".indexOf(name[0]);
}

function position(fen) {
  const [placement, turn, rights, target, halfmove] = fen.split(" ");
  const board = placement
    .replaceAll("/", "")
    .split("")
    .flatMap((char) => {
      if (/\d/.test(char)) return Array(Number(char)).fill(null);
      return [
        `${char === char.toUpperCase() ? "w" : "b"}${char.toLowerCase()}`,
      ];
    });
  assert.equal(board.length, 64);
  return {
    board,
    turn,
    castling: [..."KQkq"].reduce(
      (mask, char, index) => mask | (rights.includes(char) ? 1 << index : 0),
      0,
    ),
    enPassant: target === "-" ? null : square(target),
    halfmove: Number(halfmove ?? 0),
  };
}

function play(current, from, to, promotion) {
  const move = legalMoves(current).find(
    (candidate) =>
      candidate.from === square(from) &&
      candidate.to === square(to) &&
      candidate.promotion === promotion,
  );
  assert.ok(move, `${from}-${to} ${promotion ?? ""} is not legal`);
  return applyMove(current, move);
}

function perft(current, depth) {
  if (!depth) return 1;
  return legalMoves(current).reduce(
    (sum, move) => sum + perft(applyMove(current, move), depth - 1),
    0,
  );
}

test("legal-move counts match standard chess starting-position benchmarks", () => {
  const initial = initialPosition();
  assert.equal(perft(initial, 1), 20);
  assert.equal(perft(initial, 2), 400);
  assert.equal(perft(initial, 3), 8902);
  const kiwipete = position(
    "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0",
  );
  assert.equal(perft(kiwipete, 1), 48);
  assert.equal(perft(kiwipete, 2), 2039);
});

test("check forces legal king protection, and pinned pieces cannot expose the king", () => {
  const pin = position("k3r3/8/8/8/8/8/4R3/4K3 w - - 0");
  assert.ok(!inCheck(pin));
  const rookMoves = legalMoves(pin).filter(
    (move) => move.from === square("e2"),
  );
  assert.ok(rookMoves.length > 0);
  assert.ok(rookMoves.every((move) => move.to % 8 === 4));
  const checked = position("k3r3/8/8/8/8/8/1P6/4K3 w - - 0");
  assert.ok(inCheck(checked));
  assert.ok(legalMoves(checked).every((move) => move.from === square("e1")));
});

test("castling moves both pieces, loses rights, and cannot cross attack", () => {
  const current = position("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0");
  const castled = play(current, "e1", "g1");
  assert.equal(castled.board[square("g1")], "wk");
  assert.equal(castled.board[square("f1")], "wr");
  assert.equal(castled.castling, 12);
  const queenside = play(current, "e1", "c1");
  assert.equal(queenside.board[square("c1")], "wk");
  assert.equal(queenside.board[square("d1")], "wr");
  const attacked = position("r3kr1r/8/8/8/8/8/8/R3K2R w KQkq - 0");
  assert.ok(
    !legalMoves(attacked).some(
      (move) => move.from === square("e1") && move.to === square("g1"),
    ),
  );
  assert.equal(play(current, "a1", "a8").castling, 5);
});

test("en passant lasts one turn, removes the pawn, and is illegal if it exposes the king", () => {
  let current = initialPosition();
  for (const [from, to] of [
    ["e2", "e4"],
    ["a7", "a6"],
    ["e4", "e5"],
    ["d7", "d5"],
  ])
    current = play(current, from, to);
  const captured = play(current, "e5", "d6");
  assert.equal(captured.board[square("d5")], null);
  assert.equal(captured.board[square("d6")], "wp");
  assert.equal(captured.enPassant, null);
  assert.equal(play(current, "a2", "a3").enPassant, null);
  const illegal = position("k7/8/8/r4pPK/8/8/8/8 w - f6 0");
  assert.ok(
    !legalMoves(illegal).some(
      (move) => move.from === square("g5") && move.to === square("f6"),
    ),
  );
  assert.equal(
    positionKey(illegal),
    positionKey({ ...illegal, enPassant: null }),
  );
  assert.notEqual(
    positionKey(current),
    positionKey({ ...current, enPassant: null }),
  );
});

test("promotion supports every choice, including capture promotions", () => {
  const current = position("1r5k/P7/8/8/8/8/8/7K w - - 0");
  for (const destination of ["a8", "b8"]) {
    for (const promotion of ["q", "r", "b", "n"]) {
      assert.equal(
        play(current, "a7", destination, promotion).board[square(destination)],
        `w${promotion}`,
      );
    }
  }
});

test("checkmate, stalemate, material, fifty-move rule, and repetition are recognized", () => {
  let mate = initialPosition();
  for (const [from, to] of [
    ["f2", "f3"],
    ["e7", "e5"],
    ["g2", "g4"],
    ["d8", "h4"],
  ])
    mate = play(mate, from, to);
  assert.deepEqual(gameResult(mate, []), { type: "checkmate", winner: "b" });
  assert.deepEqual(gameResult(position("7k/5Q2/6K1/8/8/8/8/8 b - - 0"), []), {
    type: "draw",
    reason: "Stalemate",
  });
  assert.deepEqual(gameResult(position("7k/8/8/8/8/8/8/K1B5 w - - 0"), []), {
    type: "draw",
    reason: "Insufficient material",
  });
  assert.deepEqual(gameResult(position("7k/8/8/8/8/8/8/K1R5 w - - 100"), []), {
    type: "draw",
    reason: "Fifty-move rule",
  });
  let repeated = initialPosition();
  const keys = [positionKey(repeated)];
  for (let cycle = 0; cycle < 2; cycle++) {
    for (const [from, to] of [
      ["g1", "f3"],
      ["g8", "f6"],
      ["f3", "g1"],
      ["f6", "g8"],
    ]) {
      repeated = play(repeated, from, to);
      keys.push(positionKey(repeated));
    }
  }
  assert.deepEqual(gameResult(repeated, keys), {
    type: "draw",
    reason: "Threefold repetition",
  });
});

test("the computer finds a mate in one and chooses only legal moves", () => {
  const current = position("7k/8/5KQ1/8/8/8/8/8 w - - 0");
  for (const difficulty of ["casual", "standard", "expert"]) {
    const move = computerMove(current, difficulty, 250);
    assert.ok(
      legalMoves(current).some(
        (candidate) => JSON.stringify(candidate) === JSON.stringify(move),
      ),
    );
    assert.deepEqual(gameResult(applyMove(current, move), []), {
      type: "checkmate",
      winner: "w",
    });
    assert.equal(computerMove(applyMove(current, move), difficulty), null);
  }
});

function matchMove(from, to, promotion) {
  return {
    type: "move",
    move: { from: square(from), to: square(to), promotion },
  };
}

test("match actions reject invalid remote input and enforce seat ownership", () => {
  const initial = freshMatch();
  const move = matchMove("e2", "e4");
  assert.equal(applyChessAction(initial, 1, move), null);
  assert.equal(applyChessAction(initial, 2, move), null);
  assert.equal(applyChessAction(initial, 0, matchMove("e2", "e5")), null);
  assert.equal(applyChessAction(initial, 0, matchMove("e2", "e4", "q")), null);
  assert.equal(
    applyChessAction(initial, 0, { type: "move", move: null }),
    null,
  );
  assert.equal(
    applyChessAction(initial, 0, { type: "move", move: { from: -1, to: 100 } }),
    null,
  );
  assert.equal(applyChessAction(initial, 0, { type: "reset" }), null);
  assert.equal(applyChessAction(initial, 0, null), null);

  const first = applyChessAction(initial, 0, move);
  assert.ok(first);
  assert.equal(first.position.turn, "b");
  assert.equal(first.position.board[square("e4")], "wp");
  assert.equal(first.entries.length, 1);
  assert.deepEqual(first.entries[0].previous, initial.position);
  assert.equal(initial.position.board[square("e2")], "wp");
  assert.equal(applyChessAction(first, 0, matchMove("d2", "d4")), null);

  const black = matchMove("e7", "e5");
  const next = applyChessAction(first, 1, black);
  assert.ok(next);
  assert.deepEqual(
    next,
    applyChessAction(applyChessAction(freshMatch(), 0, move), 1, black),
  );
});

test("a network rematch requires both players and never diverges after checkmate", () => {
  let match = freshMatch();
  assert.equal(applyChessAction(match, 0, { type: "rematch" }), null);
  for (const [seat, from, to] of [
    [0, "f2", "f3"],
    [1, "e7", "e5"],
    [0, "g2", "g4"],
    [1, "d8", "h4"],
  ]) {
    match = applyChessAction(match, seat, matchMove(from, to));
    assert.ok(match);
  }
  assert.deepEqual(gameResult(match.position, match.keys), {
    type: "checkmate",
    winner: "b",
  });
  assert.equal(applyChessAction(match, 0, { type: "resign" }), null);
  assert.equal(applyChessAction(match, 0, matchMove("e2", "e4")), null);
  const voted = applyChessAction(match, 0, { type: "rematch" });
  assert.ok(voted);
  assert.deepEqual(voted.rematchVotes, ["w"]);
  assert.equal(applyChessAction(voted, 0, { type: "rematch" }), null);
  assert.deepEqual(
    applyChessAction(voted, 1, { type: "rematch" }),
    freshMatch(),
  );
});

test("resignation attributes the result to the connection seat even out of turn", () => {
  const resigned = applyChessAction(freshMatch(), 1, {
    type: "resign",
    seat: 0,
  });
  assert.ok(resigned);
  assert.equal(resigned.resigned, "b");
  assert.equal(applyChessAction(resigned, 0, matchMove("e2", "e4")), null);
  assert.equal(applyChessAction(resigned, 0, { type: "resign" }), null);
  assert.deepEqual(
    applyChessAction(applyChessAction(resigned, 1, { type: "rematch" }), 0, {
      type: "rematch",
    }),
    freshMatch(),
  );
});

test("network move validation requires the chosen promotion and rejects post-draw moves", () => {
  const promotionPosition = position("1r5k/P7/8/8/8/8/8/7K w - - 0");
  const beforePromotion = {
    ...freshMatch(),
    position: promotionPosition,
    keys: [positionKey(promotionPosition)],
  };
  assert.equal(
    applyChessAction(beforePromotion, 0, matchMove("a7", "b8")),
    null,
  );
  assert.equal(
    applyChessAction(beforePromotion, 0, matchMove("a7", "b8", "k")),
    null,
  );
  const promoted = applyChessAction(
    beforePromotion,
    0,
    matchMove("a7", "b8", "n"),
  );
  assert.ok(promoted);
  assert.equal(promoted.position.board[square("b8")], "wn");
  assert.equal(promoted.entries[0].captured, "br");

  let match = freshMatch();
  for (let cycle = 0; cycle < 2; cycle++) {
    for (const [seat, from, to] of [
      [0, "g1", "f3"],
      [1, "g8", "f6"],
      [0, "f3", "g1"],
      [1, "f6", "g8"],
    ]) {
      match = applyChessAction(match, seat, matchMove(from, to));
      assert.ok(match);
    }
  }
  assert.deepEqual(gameResult(match.position, match.keys), {
    type: "draw",
    reason: "Threefold repetition",
  });
  assert.equal(applyChessAction(match, 0, matchMove("e2", "e4")), null);
});
