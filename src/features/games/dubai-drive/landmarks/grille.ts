// Screens and louvres made of real bars. Unlike a window pattern they stay
// dark at night and keep their depth from close by.
import { type Finish, type Model, paint } from "./coat";
import { panel } from "./jlt-kit";

interface Screen {
  /** Metres between bars, and how wide one bar is. */
  step: number;
  bar: number;
  finish: Finish;
  /** Colour behind the openings; left open without one. */
  back?: string;
  /** Only level bars, like timber slats or louvres. */
  level?: boolean;
}

export function grille(
  m: Model,
  [x0, x1]: [number, number],
  [y0, y1]: [number, number],
  z: number,
  { step, bar, finish, back, level }: Screen,
) {
  if (back) panel(m, x0, x1, y0, y1, z, paint(back, 0.35));
  const [w, h] = [x1 - x0, y1 - y0];
  const rows = Math.max(Math.round(h / step), 1);
  for (let i = 0; i <= rows; i++)
    m.box(
      [x0 + w / 2, y0 + (h * i) / rows - bar / 2, z + 0.06],
      [w, bar, 0.12],
      finish,
    );
  if (level) return;
  const columns = Math.max(Math.round(w / step), 1);
  for (let i = 0; i <= columns; i++)
    m.box([x0 + (w * i) / columns, y0, z + 0.06], [bar, h, 0.125], finish);
}
