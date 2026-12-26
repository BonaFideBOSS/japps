// The words of a described tower. The descriptions lie in
// scripts/dubai-map/towers/*.json and travel with their map tile; every word is
// explained with an example in scripts/dubai-map/TOWERS.md.
//
// A tower has its own axes: x runs to the right for somebody who stands before
// its front, z out of the front towards them. Plans are in metres, heights in
// storeys counted from the ground: 0 is the street, 5 the floor above five
// storeys.

export type P2 = [x: number, z: number];

/** How a stretch of wall looks. `is` picks the kind, see SKINS in check.ts. */
export interface Skin {
  is:
    | "wall"
    | "windows"
    | "glass"
    | "balcony"
    | "loggia"
    | "decks"
    | "raw"
    | "slats"
    | "holes"
    | "checks"
    | "shops"
    | "lobby"
    | "lit"
    | "net"
    | "green";
  /** Wall, line or bars, as seen in the sun. */
  color?: string;
  /** Glass, as seen from the street. */
  glass?: string;
  /** What shows through the gaps, or the second colour. */
  back?: string;
  /** Metres from one window, column, mullion or door to the next. */
  each?: number;
  /** Width and height of a window or a panel, or metres from bar to bar. */
  size?: number | P2;
  /** Metres from the floor to the lower edge of the glass. */
  sill?: number;
  /** Metres the glass lies back, or a balcony stands out. */
  deep?: number;
  /** Storeys joined by one tall window. */
  tall?: number;
  /** Height in metres of the strip or the rail at every floor. */
  band?: number;
  /** How much glass mirrors: 0 clear, 1 tinted, 2 a mirror. */
  mirror?: number;
  /** Share of bars, panels or lit rooms, 0 to 1. */
  share?: number;
  way?: "level" | "upright" | "waves";
  form?: "square" | "round" | "diamond" | "hex";
  rail?: "solid" | "glass" | "bars";
  /** Slab and rail of a balcony, and its tinted glass. */
  edge?: string;
  tint?: string;
  /** Balconies on every n-th floor only. */
  every?: number;
  /** Balconies with gaps: one every `each` metres, moved on from floor to floor. */
  gap?: { each: number; wide: number; shift?: number };
  /** The front edge swings: how far, over how many metres, moved per floor. */
  wave?: [out: number, long: number, shift?: number];
  /** Metres over which both ends of a balcony curve back to the wall. */
  round?: number;
  /** False: a balcony ends at the corner instead of running round it. */
  join?: boolean;
  /** Metres the whole field stands out of the wall, or into it below 0. */
  out?: number;
  /** Panels with joints: width and height. */
  joints?: P2;
  metal?: boolean;
}

/** Fields of the sides by their names, from left to right as seen from outside. */
export type Sides = string | Record<string, string>;

export type Plan =
  | P2
  | number
  | { oval: P2 }
  /** The outline on the map, wider by so many metres. */
  | { map: number }
  | { points: P2[] }
  /** Radius behind and in front, and degrees. */
  | { arc: [number, number, number] }
  /** Radius outside and inside, number of teeth and their share. */
  | { gear: [number, number, number, number] };

interface OnSide {
  side?: string;
  color?: string;
  skin?: string;
}
/** A border around some fields: three sides, or four with `closed`. */
export interface Frame extends OnSide {
  /** From and to along the side; below 0 counts from its right end. */
  u?: P2;
  from?: number;
  to?: number;
  /** Metres above the roof. */
  over?: number;
  bar?: number;
  out?: number;
  deep?: number;
  closed?: boolean;
}
export interface Fins extends OnSide {
  u?: number[];
  each?: number;
  from?: number;
  to?: number;
  over?: number;
  wide?: number;
  out?: number;
  far?: boolean;
}
/** Level strips around the part. */
export interface Lines extends OnSide {
  every?: number;
  at?: number[];
  from?: number;
  to?: number;
  high?: number;
  out?: number;
  far?: boolean;
}
export interface Box extends OnSide {
  u: P2;
  from: number;
  to: number;
  out: number;
}
/** A flat slab along a side, cut to a shape: gables, blades, gates, arches. */
export interface Plate extends OnSide {
  /** Metres along the side and above the roof of the part. */
  points: P2[];
  /** Round holes: along, above, radius. */
  holes?: [number, number, number][];
  thick?: number;
  out?: number;
  /** Stands across the side instead of along it, at so many metres. */
  across?: number;
}
export interface Crown {
  is:
    | "box"
    | "lid"
    | "screen"
    | "spire"
    | "dome"
    | "pergola"
    | "hip"
    | "helipad"
    | "crane"
    | "posts"
    | "wedge"
    | "comb";
  plan?: P2 | number;
  at?: P2;
  turn?: number;
  high?: number;
  up?: number;
  out?: number;
  thick?: number;
  wide?: number;
  each?: number;
  arm?: number;
  /** Height of a wedge over its corners: front left, front right, back right, back left. */
  corners?: [number, number, number, number];
  color?: string;
  skin?: string;
}
export interface Word {
  text: string;
  side: string;
  u: number;
  /** Storeys above the ground of its middle. */
  at: number;
  /** Height of the letters in metres. */
  high: number;
  color?: string;
  on?: string;
}
export interface Garden {
  color?: string;
  pool?: P2;
  at?: P2;
  palms?: number;
  lawn?: boolean;
}

/** One body of the tower. */
export interface Part {
  plan: Plan;
  /** Metres of rounded or cut corners, or notches of so many metres. */
  round?: number;
  cut?: number;
  notch?: P2 | Partial<Record<"fl" | "fr" | "br" | "bl", P2>>;
  /** Sides that swell out by so many metres, or in below 0. */
  bow?: Record<string, number>;
  from?: number;
  to?: number;
  /** Metres instead of `to`. */
  high?: number;
  /** Middle of this part from the middle of the tower. */
  at?: P2;
  turn?: number;
  /** Size at the top as a share of that at the foot. */
  taper?: number | P2;
  /** Metres the top stands off, and degrees it is turned. */
  lean?: P2;
  twist?: number;
  /** Every storey a slab of its own, turned by so many degrees. */
  turnEach?: number;
  sides: Sides;
  levels?: { from: number; to: number; sides: Sides }[];
  roof?: string;
  /** Height and colour of the wall around the roof. */
  rim?: number;
  rimColor?: string;
  frames?: Frame[];
  fins?: Fins[];
  lines?: Lines[];
  boxes?: Box[];
  plates?: Plate[];
  crown?: Crown[];
  words?: Word[];
  garden?: Garden;
}

export interface Tower {
  /** First eight characters of the buildings of the map it replaces. */
  id: string | string[];
  name: string;
  /** Middle; without it that of the outline. */
  at?: [lat: number, lon: number];
  /** Compass bearing its front looks to; without it across its longest side. */
  front?: number;
  /** Storeys from the ground up: how many of which height. */
  floors: [count: number, height: number][];
  /** Height of the main roof as measured, to check the storeys with. */
  height?: number;
  skins: Record<string, Skin>;
  parts: Part[];
  /** Why a street of the map may run through it: the map is older than the tower. */
  road?: string;
  /** Things that are not built from pictures yet. */
  guess?: string;
  source?: string;
}

/** A tower as it lies in its map tile: place, turn and outline are settled. */
export interface Placed extends Tower {
  /** Metres from the middle of the tile, and the bearing of the front. */
  x: number;
  z: number;
  front: number;
  /** Corners x, z of the outline on the map, in metres of the tile. */
  ring?: number[];
}
