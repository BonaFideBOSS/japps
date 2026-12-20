"use client";

import "./game.css";
import { Layers, Lightbulb, RotateCcw, Trophy, Undo2 } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { GameControls } from "@/components/game-controls";
import { PlayPanel } from "@/components/play-panel";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGameSound } from "@/lib/use-game-sound";
import { cn } from "@/lib/utils";
import {
  type Card,
  canMove,
  cardName,
  cardsHome,
  type Destination,
  type DrawCount,
  deal,
  draw,
  foundationDestination,
  type GameState,
  type Hint,
  hasWon,
  hint,
  isRed,
  move,
  rank,
  type Source,
  sameSource,
  sourceCards,
  suitIndex,
  suits,
} from "./engine";
import {
  animateCardMoves,
  type CardPositions,
  captureCardPositions,
  cardElements,
  positionDraggedCards,
  releaseDraggedCards,
} from "./motion";

const symbols = ["♣", "♦", "♥", "♠"];
const ranks = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];
const columnNumbers = [0, 1, 2, 3, 4, 5, 6];

function CardFace({ card }: { card: Card }) {
  return (
    <span
      className={cn("solitaire-card-face", isRed(card) && "solitaire-card-red")}
      aria-hidden="true"
    >
      <span className="solitaire-corner">
        {ranks[rank(card) - 1]}
        <span>{symbols[suitIndex(card)]}</span>
      </span>
      <span className="solitaire-pip">{symbols[suitIndex(card)]}</span>
      <span className="solitaire-corner solitaire-corner-bottom">
        {ranks[rank(card) - 1]}
        <span>{symbols[suitIndex(card)]}</span>
      </span>
    </span>
  );
}

function destinationName(destination: Destination) {
  return destination.kind === "foundation"
    ? `the ${suits[destination.suit]} foundation`
    : `column ${destination.column + 1}`;
}

function sameDestination(first: Destination, second: Destination) {
  if (first.kind === "tableau")
    return second.kind === "tableau" && first.column === second.column;
  return second.kind === "foundation" && first.suit === second.suit;
}

export function Solitaire() {
  const [state, setState] = useState<GameState | null>(null);
  const [history, setHistory] = useState<GameState[]>([]);
  const [selected, setSelected] = useState<Source | null>(null);
  const [suggestion, setSuggestion] = useState<Hint | undefined>();
  const [message, setMessage] = useState(
    "Select a card, then choose where it goes.",
  );
  const [drawCount, setDrawCount] = useState<DrawCount>(1);
  const board = useRef<HTMLElement>(null);
  const pendingMotion = useRef<CardPositions | null>(null);
  const dragged = useRef<{
    source: Source;
    pointerId: number;
    x: number;
    y: number;
    moved: boolean;
    elements: HTMLElement[];
  } | null>(null);
  const suppressClick = useRef(false);
  const sound = useGameSound();

  useEffect(() => {
    const frame = requestAnimationFrame(() => setState(deal()));
    return () => cancelAnimationFrame(frame);
  }, []);

  useLayoutEffect(() => {
    const previous = pendingMotion.current;
    if (!state || !previous) return;
    pendingMotion.current = null;
    animateCardMoves(board.current, previous);
  }, [state]);

  const won = state ? hasWon(state) : false;

  function releaseDrag() {
    const drag = dragged.current;
    if (drag) releaseDraggedCards(drag.elements);
    dragged.current = null;
  }

  function cancelDrag() {
    if (!dragged.current?.moved) {
      releaseDrag();
      return;
    }
    const previous = captureCardPositions(board.current);
    releaseDrag();
    animateCardMoves(board.current, previous);
  }

  function reset(nextDrawCount = drawCount) {
    releaseDrag();
    pendingMotion.current = null;
    setDrawCount(nextDrawCount);
    setState(deal(nextDrawCount));
    setHistory([]);
    setSelected(null);
    setSuggestion(undefined);
    setMessage("A fresh deal. Select a card or turn the stock.");
    sound.play("reset");
  }

  function commit(next: GameState, notice: string, toFoundation = false) {
    if (!state || state === next) return;
    releaseDrag();
    setHistory((previous) => [...previous.slice(-199), state]);
    setState(next);
    setSelected(null);
    setSuggestion(undefined);
    setMessage(notice);
    sound.play(hasWon(next) ? "win" : toFoundation ? "merge" : "move");
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous) return;
    releaseDrag();
    pendingMotion.current = captureCardPositions(board.current);
    setState(previous);
    setHistory((entries) => entries.slice(0, -1));
    setSelected(null);
    setSuggestion(undefined);
    setMessage("Last move undone.");
    sound.play("move");
  }

  function drawCards() {
    if (!state || won) return;
    const next = draw(state);
    if (next === state) return;
    releaseDrag();
    const previous = captureCardPositions(board.current);
    const newWaste = next.waste.at(-1);
    const stock = board.current?.querySelector<HTMLElement>(
      "[data-solitaire-stock]",
    );
    if (newWaste !== undefined && stock)
      previous.set(newWaste, stock.getBoundingClientRect());
    pendingMotion.current = previous;
    commit(
      next,
      state.stock.length ? "Cards turned from the stock." : "Stock recycled.",
    );
  }

  function makeMove(source: Source, destination: Destination) {
    if (!state || won) return false;
    const next = move(state, source, destination);
    if (next === state) return false;
    pendingMotion.current = captureCardPositions(board.current);
    commit(
      next,
      `Moved to ${destinationName(destination)}.`,
      destination.kind === "foundation",
    );
    return true;
  }

  function choose(source: Source | null, destination?: Destination) {
    if (!state || won) return;
    if (source && selected && sameSource(source, selected)) {
      setSelected(null);
      setMessage("Selection cleared.");
      return;
    }
    if (selected && destination && makeMove(selected, destination)) return;
    setSuggestion(undefined);
    if (source) {
      const cards = sourceCards(state, source);
      if (!cards.length) return;
      setSelected(source);
      setMessage(
        `Selected ${cardName(cards[0])}${cards.length > 1 ? ` and ${cards.length - 1} more` : ""}. Choose a destination.`,
      );
      sound.play("move");
    } else if (selected) {
      setMessage("That destination is unavailable. Try another pile.");
    } else {
      setMessage("Choose a face-up card first.");
    }
  }

  function sendHome(source: Source) {
    if (!state || won) return;
    const destination = foundationDestination(state, source);
    if (destination) makeMove(source, destination);
    else setMessage("This card cannot move to a foundation yet.");
  }

  function showHint() {
    if (!state || won) return;
    const nextHint = hint(state);
    setSelected(null);
    setSuggestion(nextHint);
    if (nextHint === "draw") setMessage("Try turning over the stock.");
    else if (nextHint) {
      const card = sourceCards(state, nextHint.source)[0];
      setMessage(
        `Try moving the ${cardName(card)} to ${destinationName(nextHint.destination)}.`,
      );
    } else
      setMessage("No move found. Try undoing a move or starting a fresh deal.");
  }

  function beginDrag(event: PointerEvent<HTMLButtonElement>, source: Source) {
    suppressClick.current = false;
    if (!state || won || !event.isPrimary || event.button !== 0) return;
    releaseDrag();
    const elements = cardElements(board.current, sourceCards(state, source));
    if (!elements.length) return;
    for (const element of elements) {
      for (const animation of element.getAnimations()) animation.cancel();
    }
    dragged.current = {
      source,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      elements,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function trackDrag(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragged.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(x, y) < 7) return;
      drag.moved = true;
      setSelected(drag.source);
      setSuggestion(undefined);
    }
    positionDraggedCards(drag.elements, x, y);
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragged.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    trackDrag(event);
    if (!drag.moved) {
      releaseDrag();
      return;
    }
    suppressClick.current = true;
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>(
        "[data-solitaire-column], [data-solitaire-foundation]",
      );
    const { solitaireColumn, solitaireFoundation } = target?.dataset ?? {};
    const destination: Destination | undefined =
      solitaireColumn !== undefined
        ? { kind: "tableau", column: Number(solitaireColumn) }
        : solitaireFoundation !== undefined
          ? { kind: "foundation", suit: Number(solitaireFoundation) }
          : undefined;
    if (destination && makeMove(drag.source, destination)) return;
    cancelDrag();
    setMessage("That destination is unavailable. Try another pile.");
  }

  function isHinted(source: Source) {
    return (
      suggestion &&
      suggestion !== "draw" &&
      sameSource(suggestion.source, source)
    );
  }

  function isDestination(destination: Destination) {
    return (
      !!state &&
      ((selected && canMove(state, selected, destination)) ||
        (suggestion &&
          suggestion !== "draw" &&
          sameDestination(suggestion.destination, destination)))
    );
  }

  function cardButton(
    card: Card,
    source: Source,
    label: string,
    destination?: Destination,
    isTop = true,
  ) {
    const isSelected = selected !== null && sameSource(selected, source);
    const isSelectedStack =
      selected?.kind === "tableau" &&
      source.kind === "tableau" &&
      selected.column === source.column &&
      selected.index <= source.index;
    return (
      <button
        key={card}
        type="button"
        className={cn(
          "solitaire-card",
          (isSelected || isSelectedStack) && "solitaire-card-selected",
          isHinted(source) && "solitaire-card-hinted",
          isTop &&
            destination &&
            isDestination(destination) &&
            "solitaire-card-target",
        )}
        aria-label={`${cardName(card)}, ${label}`}
        aria-pressed={isSelected}
        data-solitaire-card={card}
        draggable={false}
        disabled={won}
        onClick={(event) => {
          if (suppressClick.current && event.detail > 0) {
            suppressClick.current = false;
            return;
          }
          choose(source, destination);
        }}
        onDoubleClick={() => sendHome(source)}
        onPointerDown={(event) => beginDrag(event, source)}
        onPointerMove={trackDrag}
        onPointerUp={finishDrag}
        onPointerCancel={cancelDrag}
        onLostPointerCapture={cancelDrag}
      >
        <CardFace card={card} />
      </button>
    );
  }

  function emptySlot(
    label: string,
    content: ReactNode,
    destination: Destination,
  ) {
    return (
      <button
        type="button"
        className={cn(
          "solitaire-card solitaire-empty",
          isDestination(destination) && "solitaire-card-target",
        )}
        aria-label={label}
        onClick={() => choose(null, destination)}
        disabled={won}
      >
        {content}
      </button>
    );
  }

  const wasteCard = state?.waste.at(-1);
  const wastePeeks = drawCount === 3 ? (state?.waste.slice(-3, -1) ?? []) : [];
  const home = state ? cardsHome(state) : 0;

  return (
    <PlayPanel
      toolbar={
        <>
          <GameControls sound={sound} onReset={() => reset()} />
          <div className="game-setting">
            <label htmlFor="solitaire-draw-count">Draw mode</label>
            <Select
              value={String(drawCount)}
              onValueChange={(value) => reset(value === "3" ? 3 : 1)}
            >
              <SelectTrigger id="solitaire-draw-count">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Draw 1 card</SelectItem>
                <SelectItem value="3">Draw 3 cards</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="stat-pair">
            <div className="stat-card">
              <span>Cards home</span>
              <strong>{home}/52</strong>
            </div>
            <div className="stat-card">
              <span>Moves</span>
              <strong>{state?.moves ?? 0}</strong>
            </div>
          </div>
        </>
      }
      details={
        <>
          <h2>Need a hand?</h2>
          <div className="solitaire-actions">
            <Button variant="outline" onClick={undo} disabled={!history.length}>
              <Undo2 /> Undo
            </Button>
            <Button
              variant="outline"
              onClick={showHint}
              disabled={!state || won}
            >
              <Lightbulb /> Hint
            </Button>
          </div>
          {selected && (
            <Button
              variant="outline"
              onClick={() => sendHome(selected)}
              disabled={!state || !foundationDestination(state, selected)}
            >
              Send to foundation
            </Button>
          )}
          <p className="sidebar-hint">
            Build down in alternating red and black. Empty spaces accept kings.
            Collect aces through kings in the four foundations.
          </p>
        </>
      }
    >
      <div className="play-area solitaire-area">
        <div className="turn-banner solitaire-banner" role="status">
          {won ? <Trophy size={22} /> : <Layers size={22} />}
          {won
            ? `You won in ${state?.moves} moves!`
            : "Build all four foundations"}
        </div>
        <section
          ref={board}
          className="solitaire-board"
          aria-label="Solitaire board"
        >
          <div className="solitaire-top">
            <div className="solitaire-pile">
              <span className="solitaire-pile-label">Stock</span>
              <button
                type="button"
                className={cn(
                  "solitaire-card",
                  state?.stock.length
                    ? "solitaire-card-back"
                    : "solitaire-empty",
                  suggestion === "draw" && "solitaire-card-hinted",
                )}
                data-solitaire-stock
                aria-label={
                  state?.stock.length
                    ? `Draw ${drawCount === 1 ? "card" : "cards"} (${state.stock.length} in stock)`
                    : "Recycle stock"
                }
                disabled={
                  !state || won || (!state.stock.length && !state.waste.length)
                }
                onClick={drawCards}
              >
                {state?.stock.length ? (
                  <span className="solitaire-stock-count" aria-hidden="true">
                    {state.stock.length}
                  </span>
                ) : (
                  <RotateCcw aria-hidden="true" />
                )}
              </button>
            </div>
            <div className="solitaire-pile">
              <span className="solitaire-pile-label">Waste</span>
              {wasteCard === undefined ? (
                <span className="solitaire-card solitaire-empty">
                  <span className="sr-only">Empty waste pile</span>
                  <span aria-hidden="true">—</span>
                </span>
              ) : (
                <div
                  className="solitaire-waste-cards"
                  style={{ "--fan-count": wastePeeks.length } as CSSProperties}
                >
                  {wastePeeks.length > 0 && (
                    <span className="sr-only">
                      Under the top card: {wastePeeks.map(cardName).join(", ")}
                    </span>
                  )}
                  {wastePeeks.map((card, index) => (
                    <span
                      key={card}
                      className="solitaire-card solitaire-waste-peek"
                      style={{ "--fan-index": index } as CSSProperties}
                      aria-hidden="true"
                    >
                      <CardFace card={card} />
                    </span>
                  ))}
                  {cardButton(wasteCard, { kind: "waste" }, "waste pile")}
                </div>
              )}
            </div>
            <div className="solitaire-spacer" />
            {suits.map((suit, index) => {
              const destination = { kind: "foundation", suit: index } as const;
              const card = state?.foundations[index].at(-1);
              return (
                <div
                  className="solitaire-pile"
                  key={suit}
                  data-solitaire-foundation={index}
                >
                  <span className="solitaire-pile-label">{suit}</span>
                  {card === undefined
                    ? emptySlot(
                        `Empty ${suit} foundation`,
                        <span aria-hidden="true">{symbols[index]}</span>,
                        destination,
                      )
                    : cardButton(
                        card,
                        destination,
                        `${suit} foundation`,
                        destination,
                      )}
                </div>
              );
            })}
          </div>
          <div className="solitaire-tableau">
            {columnNumbers.map((column) => {
              const pile = state?.tableau[column];
              const destination = { kind: "tableau", column } as const;
              return (
                <div
                  key={column}
                  className="solitaire-column"
                  data-solitaire-column={column}
                  style={
                    {
                      "--hidden-count": pile?.hidden ?? 0,
                      "--face-count": Math.max(
                        0,
                        (pile?.cards.length ?? 0) - (pile?.hidden ?? 0) - 1,
                      ),
                    } as CSSProperties
                  }
                >
                  {!pile?.cards.length
                    ? emptySlot(
                        `Empty column ${column + 1}`,
                        <span aria-hidden="true">K</span>,
                        destination,
                      )
                    : pile.cards.map((card, index) =>
                        index < pile.hidden ? (
                          <span
                            key={card}
                            className="solitaire-card solitaire-card-back"
                            aria-hidden="true"
                          />
                        ) : (
                          cardButton(
                            card,
                            { kind: "tableau", column, index },
                            `column ${column + 1}`,
                            destination,
                            index === pile.cards.length - 1,
                          )
                        ),
                      )}
                </div>
              );
            })}
          </div>
        </section>
        {won && (
          <Button onClick={() => reset()}>
            <Trophy /> Play again
          </Button>
        )}
        <p className="board-hint solitaire-message" aria-live="polite">
          {message}
        </p>
        <p className="board-hint">
          Tap cards to move them, drag, or double-click to send to a foundation.
          Use Tab and Enter for keyboard play.
        </p>
      </div>
    </PlayPanel>
  );
}
