import { fetchPacked } from "./format";

export interface Place {
  name: string;
  x: number;
  z: number;
  kind: number;
}

export interface SearchIndex {
  names: string[];
  lower: string[];
  xy: Int32Array;
  kinds: Uint8Array;
}

const labels: Record<number, string> = {
  1: "Food",
  2: "Stay",
  3: "Shop",
  4: "Health",
  5: "Learn",
  6: "Faith",
  7: "Travel",
  8: "Leisure",
  9: "Building",
  10: "District",
  11: "Street",
};

export const kindLabel = (kind: number) => labels[kind] ?? "Place";

const STATION =
  /^[^,]*\b(metro|tram|bus|monorail|railway) (station|terminal)\b|\bairport\b/i;
/**
 * Whether a name floats over the city: buildings and stations do. The map data
 * files many offices under transport as well; those are only found by search.
 */
export const floats = (kind: number, name: string) =>
  kind === 9 || (kind === 7 && !name.includes(",") && STATION.test(name));

/** Letters only, without accents, so "Zaabeel" finds "Za'abeel". */
export function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’‘`\-.]/g, "")
    .toLowerCase();
}

let index: Promise<SearchIndex> | null = null;

export function loadSearch(): Promise<SearchIndex> {
  index ??= fetchPacked("/dubai/search.bin").then(({ arrays }) => {
    const names = new TextDecoder()
      .decode(arrays.t as Uint8Array<ArrayBuffer>)
      .split("\n");
    return {
      names,
      lower: names.map(fold),
      xy: arrays.xy as Int32Array,
      kinds: arrays.k as Uint8Array,
    };
  });
  index.catch(() => {
    index = null;
  });
  return index;
}

export function searchPlaces(
  index: SearchIndex,
  query: string,
  limit = 7,
): Place[] {
  const q = fold(query.trim());
  if (q.length < 2) return [];
  const words = q.split(/\s+/);
  const found: [number, number][] = [];
  for (let i = 0; i < index.lower.length; i++) {
    const name = index.lower[i];
    if (!words.every((w) => name.includes(w))) continue;
    const kind = index.kinds[i];
    const score =
      (name === q
        ? 0
        : name.startsWith(q)
          ? 1
          : name.includes(` ${q}`)
            ? 2
            : 3) +
      (kind === 10 ? -0.6 : kind === 11 ? -0.5 : kind === 9 ? -0.4 : 0) +
      name.length / 200;
    found.push([score, i]);
  }
  found.sort((a, b) => a[0] - b[0]);
  return found.slice(0, limit).map(([, i]) => ({
    name: index.names[i],
    x: index.xy[i * 2],
    z: index.xy[i * 2 + 1],
    kind: index.kinds[i],
  }));
}
