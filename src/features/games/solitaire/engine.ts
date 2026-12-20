export const suits = ["clubs", "diamonds", "hearts", "spades"] as const;
export type Suit = (typeof suits)[number];
export type Card = number;
export type DrawCount = 1 | 3;

export interface Column {
  cards: Card[];
  hidden: number;
}

export interface GameState {
  stock: Card[];
  waste: Card[];
  tableau: Column[];
  foundations: Card[][];
  drawCount: DrawCount;
  moves: number;
}

export type Source =
  | { kind: "waste" }
  | { kind: "tableau"; column: number; index: number }
  | { kind: "foundation"; suit: number };

export type Destination =
  { kind: "tableau"; column: number } | { kind: "foundation"; suit: number };

export interface Move {
  source: Source;
  destination: Destination;
}

export type Hint = Move | "draw";

export function rank(card: Card) {
  return (card % 13) + 1;
}

export function suitIndex(card: Card) {
  return Math.floor(card / 13);
}

export function isRed(card: Card) {
  return suitIndex(card) === 1 || suitIndex(card) === 2;
}

export function cardName(card: Card) {
  const names = [
    "Ace",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "Jack",
    "Queen",
    "King",
  ];
  return `${names[rank(card) - 1]} of ${suits[suitIndex(card)]}`;
}

export function deal(
  drawCount: DrawCount = 1,
  random = Math.random,
): GameState {
  const deck = Array.from({ length: 52 }, (_, index) => index);
  for (let index = deck.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [deck[index], deck[other]] = [deck[other], deck[index]];
  }
  const tableau = Array.from({ length: 7 }, (_, index) => ({
    cards: deck.splice(0, index + 1),
    hidden: index,
  }));
  return {
    stock: deck,
    waste: [],
    tableau,
    foundations: [[], [], [], []],
    drawCount,
    moves: 0,
  };
}

export function draw(state: GameState): GameState {
  if (!state.stock.length) {
    if (!state.waste.length) return state;
    return {
      ...state,
      stock: [...state.waste].reverse(),
      waste: [],
      moves: state.moves + 1,
    };
  }
  const stock = [...state.stock];
  const drawn = stock.splice(-state.drawCount).reverse();
  return {
    ...state,
    stock,
    waste: [...state.waste, ...drawn],
    moves: state.moves + 1,
  };
}

function canStack(card: Card, below: Card) {
  return rank(card) + 1 === rank(below) && isRed(card) !== isRed(below);
}

export function sourceCards(state: GameState, source: Source): Card[] {
  if (source.kind === "waste") return state.waste.slice(-1);
  if (source.kind === "foundation")
    return state.foundations[source.suit]?.slice(-1) ?? [];
  const column = state.tableau[source.column];
  if (
    !column ||
    source.index < column.hidden ||
    source.index >= column.cards.length
  )
    return [];
  const cards = column.cards.slice(source.index);
  if (
    !cards.every(
      (card, index) => index === 0 || canStack(card, cards[index - 1]),
    )
  )
    return [];
  return cards;
}

export function sameSource(first: Source, second: Source) {
  if (first.kind === "waste") return second.kind === "waste";
  if (first.kind === "foundation")
    return second.kind === "foundation" && first.suit === second.suit;
  return (
    second.kind === "tableau" &&
    first.column === second.column &&
    first.index === second.index
  );
}

export function canMove(
  state: GameState,
  source: Source,
  destination: Destination,
) {
  const cards = sourceCards(state, source);
  if (!cards.length) return false;
  const card = cards[0];
  if (destination.kind === "foundation") {
    const foundation = state.foundations[destination.suit];
    return (
      !!foundation &&
      cards.length === 1 &&
      suitIndex(card) === destination.suit &&
      rank(card) === foundation.length + 1
    );
  }
  if (source.kind === "tableau" && source.column === destination.column)
    return false;
  const column = state.tableau[destination.column];
  if (!column) return false;
  const top = column.cards.at(-1);
  return top === undefined ? rank(card) === 13 : canStack(card, top);
}

export function move(
  state: GameState,
  source: Source,
  destination: Destination,
): GameState {
  if (!canMove(state, source, destination)) return state;
  const cards = sourceCards(state, source);
  const next = {
    ...state,
    waste: [...state.waste],
    tableau: state.tableau.map((column) => ({
      ...column,
      cards: [...column.cards],
    })),
    foundations: state.foundations.map((foundation) => [...foundation]),
    moves: state.moves + 1,
  };
  if (source.kind === "waste") next.waste.pop();
  else if (source.kind === "foundation") next.foundations[source.suit].pop();
  else {
    const column = next.tableau[source.column];
    column.cards.splice(source.index);
    column.hidden = Math.min(
      column.hidden,
      Math.max(0, column.cards.length - 1),
    );
  }
  if (destination.kind === "foundation")
    next.foundations[destination.suit].push(...cards);
  else next.tableau[destination.column].cards.push(...cards);
  return next;
}

export function foundationDestination(
  state: GameState,
  source: Source,
): Destination | undefined {
  const card = sourceCards(state, source)[0];
  if (card === undefined) return undefined;
  const destination: Destination = {
    kind: "foundation",
    suit: suitIndex(card),
  };
  return canMove(state, source, destination) ? destination : undefined;
}

function availableSources(state: GameState): Source[] {
  const sources: Source[] = [{ kind: "waste" }];
  state.tableau.forEach((column, columnIndex) => {
    for (let index = column.hidden; index < column.cards.length; index++) {
      sources.push({ kind: "tableau", column: columnIndex, index });
    }
  });
  return sources;
}

export function hint(state: GameState): Hint | undefined {
  const sources = availableSources(state);
  for (const source of sources) {
    const destination = foundationDestination(state, source);
    if (destination) return { source, destination };
  }
  for (const source of sources) {
    for (let column = 0; column < state.tableau.length; column++) {
      const destination: Destination = { kind: "tableau", column };
      // Moving an entire king pile to another empty column changes nothing.
      if (
        source.kind === "tableau" &&
        source.index === 0 &&
        !state.tableau[column].cards.length
      )
        continue;
      if (canMove(state, source, destination)) return { source, destination };
    }
  }
  if (state.stock.length || state.waste.length) return "draw";
  // Pulling a card back from a foundation can reopen a blocked tableau.
  for (let suit = 0; suit < state.foundations.length; suit++) {
    const source: Source = { kind: "foundation", suit };
    for (let column = 0; column < state.tableau.length; column++) {
      const destination: Destination = { kind: "tableau", column };
      if (canMove(state, source, destination)) return { source, destination };
    }
  }
  return undefined;
}

export function cardsHome(state: GameState) {
  return state.foundations.reduce((total, pile) => total + pile.length, 0);
}

export function hasWon(state: GameState) {
  return cardsHome(state) === 52;
}
