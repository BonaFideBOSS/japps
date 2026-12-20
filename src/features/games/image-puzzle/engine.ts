export const defaultSize = 3;
export const puzzleSizes = [2, 3, 4, 5, 6, 7, 8, 9] as const;

export function orderedPieces(size: number) {
  return Array.from({ length: size * size }, (_, index) => index);
}

export function isSolved(pieces: readonly number[]) {
  return pieces.every((piece, index) => piece === index);
}

export function shuffledPieces(size: number) {
  const pieces = orderedPieces(size);
  for (let index = pieces.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [pieces[index], pieces[other]] = [pieces[other], pieces[index]];
  }
  if (isSolved(pieces)) [pieces[0], pieces[1]] = [pieces[1], pieces[0]];
  return pieces;
}
