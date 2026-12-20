import type { Card } from "./engine";

export type CardPositions = Map<Card, DOMRect>;

export function cardElements(board: HTMLElement | null, cards: Card[]) {
  return cards.flatMap((card) => {
    const element = board?.querySelector<HTMLElement>(
      `[data-solitaire-card="${card}"]`,
    );
    return element ? [element] : [];
  });
}

function visibleCards(board: HTMLElement | null) {
  return Array.from(
    board?.querySelectorAll<HTMLElement>("[data-solitaire-card]") ?? [],
  );
}

export function captureCardPositions(board: HTMLElement | null): CardPositions {
  return new Map(
    visibleCards(board).map((element) => [
      Number(element.dataset.solitaireCard),
      element.getBoundingClientRect(),
    ]),
  );
}

export function animateCardMoves(
  board: HTMLElement | null,
  previous: CardPositions,
) {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  for (const [index, element] of visibleCards(board).entries()) {
    const first = previous.get(Number(element.dataset.solitaireCard));
    if (!first) continue;
    // A card can be moved again immediately, even while its previous motion is finishing.
    for (const animation of element.getAnimations()) animation.cancel();
    if (reducedMotion) continue;
    const last = element.getBoundingClientRect();
    const x = first.left - last.left;
    const y = first.top - last.top;
    if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
    const zIndex = String(100 + index);
    element.animate(
      [
        { transform: `translate3d(${x}px, ${y}px, 0)`, zIndex },
        { transform: "translate3d(0, 0, 0)", zIndex },
      ],
      { duration: 210, easing: "cubic-bezier(0.18, 0.72, 0.28, 1)" },
    );
  }
}

export function positionDraggedCards(
  elements: HTMLElement[],
  x: number,
  y: number,
) {
  elements.forEach((element, index) => {
    element.dataset.solitaireDragging = "";
    element.style.translate = `${x}px ${y}px`;
    element.style.zIndex = String(200 + index);
  });
}

export function releaseDraggedCards(elements: HTMLElement[]) {
  for (const element of elements) {
    delete element.dataset.solitaireDragging;
    element.style.removeProperty("translate");
    element.style.removeProperty("z-index");
  }
}
