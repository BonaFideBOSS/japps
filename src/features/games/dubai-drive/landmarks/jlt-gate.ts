// The places before the ramps of Jumeirah Lakes Towers: paving, beds, trees and the
// slab with the letter of the cluster. All have the design of the corner of Cluster
// M, see jlt-plaza.ts; jlt-gate-plans.ts says what lies where before each deck.
import type * as THREE from "three";
import { age } from "../roads";
import { type Model as Coat, Model, metal, stone, type Vec } from "./coat";
import { type Garden, gateGarden } from "./jlt-gate-garden";
import { type Lie, PAVED, Paving, type Spot, square } from "./jlt-gate-ground";
import { gatePlans } from "./jlt-gate-plans";
import { type TotemLook, totem } from "./jlt-gate-totem";
import type { Point } from "./kit";

export interface GatePlan extends Garden {
  /** Letter of the cluster. */
  letter: string;
  /** Where the lattice of the paving starts, in the world, and where it leads. */
  at: Point;
  azimuth: number;
  /** How the street rises per metre to the right and ahead. */
  rise: Spot;
  slabs: Spot[][];
  /** Small pavers between the slabs and the kerbs. */
  setts: Spot[][];
  /** Street that the map leaves out up to our kerbs. */
  asphalt: Spot[][];
  /** Bare sand and white pebbles among the beds. */
  sand: Spot[][];
  pebbles: Spot[][];
  /** Earth below the strips along the street, up to the kerbs. */
  soil: Spot[][];
  /** Kerbs, the street on their left. */
  kerbs: Spot[][];
  /** Middles of the square beds in the paving, a tree in each. */
  squares: Spot[];
  /** The same with clipped hedges and rounder trees. */
  boxes: Spot[];
  /** The slab with the letter, its broad sides across the walk. */
  totem?: Spot;
  look?: TotemLook;
  bollards: Spot[];
  /** Crossings: from and to along the middle, and how wide. */
  zebras: [Spot, Spot, number][];
}

/** The street that all of our own asphalt belongs to. */
const STREET = "First Al Khail Street";
/** Half a square bed, metres. */
const BED = 1.05;
const STEEL = metal("#c6c4bf");

/** Brushed steel, cut at a slant, 80 cm high. */
function bollard(m: Coat, [b, a]: Spot, y: number) {
  const n = 12;
  m.sheet(
    n,
    1,
    (u, v) => {
      const t = -u * Math.PI * 2;
      const [x, z] = [Math.cos(t) * 0.11, Math.sin(t) * 0.11];
      return [b + x, y + v * (0.78 + x * 0.45), z - a];
    },
    STEEL,
    [0.7, 0.8],
  );
  m.plate(
    {
      y: y + 0.7,
      p: Array.from({ length: n }, (_, i): Point => {
        const t = (i / n) * Math.PI * 2;
        return [b + Math.cos(t) * 0.1, Math.sin(t) * 0.1 - a];
      }),
    },
    metal("#3c3d3d"),
  );
}

export function jltGate(plan: GatePlan): THREE.Group {
  const [rb, ra] = plan.rise;
  const lie: Lie = (b, a) => b * rb + a * ra;
  const ground = (x: number, z: number) => lie(x, -z) + PAVED;
  const m = new Model(90);
  const g = new Paving(lie);
  const { squares, boxes } = plan;
  const spots = [...squares, ...boxes];
  const beds = spots.map((spot) => square(spot, BED));
  // Squares are cut out of the slabs that hold them.
  const holds = (ring: Spot[], [b, a]: Spot) => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [[p, q], [r, s]] = [ring[i], ring[j]];
      if (q > a !== s > a && b < p + ((a - q) / (s - q)) * (r - p)) hit = !hit;
    }
    return hit;
  };
  for (const ring of plan.asphalt)
    g.lay(ring, "asphalt", 0.075 - PAVED, [], age(STREET));
  for (const ring of plan.slabs)
    g.lay(
      ring,
      "slabs",
      0,
      beds.filter((_, i) => holds(ring, spots[i])),
    );
  for (const ring of plan.setts) g.lay(ring, "pale", -0.004);
  for (const ring of plan.pebbles) g.lay(ring, "gravel", -0.01);
  for (const ring of plan.soil) g.lay(ring, "soil", -0.05);
  for (const line of plan.kerbs) g.kerb(line);
  for (const bed of beds) g.lay(bed, "soil", -0.05);

  // The paving stands on the lowest corner of the sand, which is level.
  for (const ring of plan.sand) {
    const y = Math.min(...ring.map((p) => lie(...p))) + PAVED - 0.03;
    const p = ring.map(([b, a]): Point => [b, -a]);
    m.plate({ y, p }, stone("#a08d74", 0.05));
  }
  m.fine = true;
  for (const spot of plan.bollards)
    bollard(m, spot, lie(...spot) + PAVED - 0.02);
  m.fine = false;
  for (const [[b0, a0], [b1, a1], wide] of plan.zebras) {
    const l = Math.hypot(b1 - b0, a1 - a0);
    const turn = Math.atan2(b1 - b0, a1 - a0);
    for (let s = 0.35; s < l - 0.2; s += 1) {
      const [b, a] = [b0 + ((b1 - b0) * s) / l, a0 + ((a1 - a0) * s) / l];
      m.box(
        [b, lie(b, a) + 0.05, -a],
        [wide, 0.034, 0.5],
        stone("#d8d7d0", 0.2),
        -turn,
      );
    }
  }

  const garden = gateGarden(
    m,
    {
      ...plan,
      covers: [
        ...plan.covers,
        ...spots.map((spot, i): Garden["covers"][number] => [
          i < squares.length ? "collar" : "box",
          square(spot, BED * 0.92),
        ]),
      ],
      trees: [
        ...plan.trees,
        ...spots.map((spot, i): Garden["trees"][number] => [
          i < squares.length ? "parasol" : "round",
          ...spot,
        ]),
      ],
    },
    ground,
  );
  const faces: THREE.Object3D[] = [];
  if (plan.totem) {
    const [b, a] = plan.totem;
    const foot: Vec = [b, lie(b, a) + PAVED, -a];
    faces.push(totem(m, foot, 0, plan.letter, plan.look));
  }
  const group = m.build();
  group.add(g.build(), ...garden, ...faces);
  group.rotation.y = (-plan.azimuth * Math.PI) / 180;
  return group;
}

export const jltGates = gatePlans.map((plan) => ({
  name: `JLT gate ${plan.letter}`,
  at: plan.at,
  build: () => jltGate(plan),
}));
