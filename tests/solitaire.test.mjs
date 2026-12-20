import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canMove,
  cardsHome,
  deal,
  draw,
  hasWon,
  hint,
  move,
  sourceCards,
} from "../src/features/games/solitaire/engine.ts";

const waste = { kind: "waste" };
const tableau = (column, index) => ({ kind: "tableau", column, index });
const foundation = (suit) => ({ kind: "foundation", suit });

function position({
  stock = [],
  waste = [],
  tableau = [],
  foundations = [[], [], [], []],
  drawCount = 1,
} = {}) {
  return {
    stock,
    waste,
    tableau: Array.from(
      { length: 7 },
      (_, index) => tableau[index] ?? { cards: [], hidden: 0 },
    ),
    foundations,
    drawCount,
    moves: 0,
  };
}

test("Klondike deals all 52 unique cards, exposing one card in each column", () => {
  const state = deal(3, () => 0.27);
  assert.deepEqual(
    state.tableau.map((column) => column.cards.length),
    [1, 2, 3, 4, 5, 6, 7],
  );
  assert.deepEqual(
    state.tableau.map((column) => column.hidden),
    [0, 1, 2, 3, 4, 5, 6],
  );
  assert.equal(state.stock.length, 24);
  const cards = state.tableau
    .flatMap((column) => column.cards)
    .concat(state.stock);
  assert.deepEqual(
    [...cards].sort((a, b) => a - b),
    Array.from({ length: 52 }, (_, index) => index),
  );
  assert.equal(state.drawCount, 3);
});

test("draw-three exposes the third card, including partial draws, and recycles waste in the original order", () => {
  const original = position({ stock: [0, 1, 2, 3, 4], drawCount: 3 });
  const first = draw(original);
  assert.deepEqual(first.waste, [4, 3, 2]);
  const second = draw(first);
  assert.deepEqual(second.waste, [4, 3, 2, 1, 0]);
  const recycled = draw(second);
  assert.deepEqual(recycled.stock, original.stock);
  assert.deepEqual(recycled.waste, []);
  assert.equal(recycled.moves, 3);
  assert.deepEqual(original.waste, []);
});

test("only the waste top, exposed tableau sequence, and foundation top can be moved", () => {
  const state = position({
    waste: [0, 1],
    tableau: [{ cards: [51, 12, 24, 10], hidden: 1 }],
    foundations: [[0, 1, 2], [], [], []],
  });
  assert.deepEqual(sourceCards(state, waste), [1]);
  assert.deepEqual(sourceCards(state, tableau(0, 0)), []);
  assert.deepEqual(sourceCards(state, tableau(0, 1)), [12, 24, 10]);
  assert.deepEqual(sourceCards(state, foundation(0)), [2]);
  const moved = move(state, tableau(0, 1), tableau(1));
  assert.deepEqual(moved.tableau[0], { cards: [51], hidden: 0 });
  assert.deepEqual(moved.tableau[1], { cards: [12, 24, 10], hidden: 0 });
  assert.deepEqual(state.tableau[0], { cards: [51, 12, 24, 10], hidden: 1 });
});

test("descending alternating-color tableau rules and king-only empty columns are enforced", () => {
  const state = position({
    waste: [24],
    tableau: [
      { cards: [12], hidden: 0 },
      { cards: [25], hidden: 0 },
      { cards: [10], hidden: 0 },
    ],
  });
  assert.equal(canMove(state, waste, tableau(0)), true);
  assert.equal(canMove(state, waste, tableau(1)), false);
  assert.equal(canMove(state, waste, tableau(2)), false);
  assert.equal(canMove(state, waste, tableau(3)), false);
  assert.equal(canMove(state, tableau(0, 0), tableau(0)), false);
  assert.equal(move(state, waste, tableau(1)), state);
  assert.deepEqual(move(state, waste, tableau(0)).tableau[0].cards, [12, 24]);
});

test("foundations accept single cards, in suit and rank order, and allow top-card returns", () => {
  const state = position({
    waste: [1, 0],
    tableau: [{ cards: [14], hidden: 0 }],
  });
  assert.equal(canMove(state, waste, foundation(1)), false);
  assert.equal(canMove(state, waste, foundation(0)), true);
  const ace = move(state, waste, foundation(0));
  const two = move(ace, waste, foundation(0));
  assert.deepEqual(two.foundations[0], [0, 1]);
  assert.equal(cardsHome(two), 2);
  const returnPosition = position({
    foundations: [[0], [], [], []],
    tableau: [{ cards: [14], hidden: 0 }],
  });
  const returned = move(returnPosition, foundation(0), tableau(0));
  assert.deepEqual(returned.tableau[0].cards, [14, 0]);
  assert.deepEqual(returned.foundations[0], []);
});

test("hint recommends a legal move and a final king wins the game", () => {
  const state = position({
    waste: [51],
    foundations: Array.from({ length: 4 }, (_, suit) =>
      Array.from(
        { length: suit === 3 ? 12 : 13 },
        (_, rank) => suit * 13 + rank,
      ),
    ),
  });
  const suggested = hint(state);
  assert.deepEqual(suggested, { source: waste, destination: foundation(3) });
  assert.equal(hasWon(state), false);
  assert.equal(
    hasWon(move(state, suggested.source, suggested.destination)),
    true,
  );
  assert.equal(hint(position({ stock: [1] })), "draw");
});

test("card motion settles at its new position and skips transitions for reduced motion", async () => {
  const { animateCardMoves } = await import(
    "../src/features/games/solitaire/motion.ts"
  );
  const transitions = [];
  const element = {
    dataset: { solitaireCard: "12" },
    getAnimations: () => [],
    getBoundingClientRect: () => ({ left: 100, top: 50 }),
    animate: (frames, options) => transitions.push({ frames, options }),
  };
  const board = { querySelectorAll: () => [element] };
  const previous = new Map([[12, { left: 20, top: 30 }]]);
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  try {
    globalThis.window = { matchMedia: () => ({ matches: false }) };
    animateCardMoves(board, previous);
    assert.equal(transitions.length, 1);
    assert.equal(
      transitions[0].frames[0].transform,
      "translate3d(-80px, -20px, 0)",
    );
    assert.equal(transitions[0].frames[1].transform, "translate3d(0, 0, 0)");
    assert.equal(transitions[0].options.duration, 210);
    globalThis.window = { matchMedia: () => ({ matches: true }) };
    animateCardMoves(board, previous);
    assert.equal(transitions.length, 1);
  } finally {
    if (originalWindow)
      Object.defineProperty(globalThis, "window", originalWindow);
    else delete globalThis.window;
  }
});
