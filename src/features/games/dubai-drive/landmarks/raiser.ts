// Decides which hand-made models stand and who builds them. What is large, near
// and in view comes first; what is far away, or no longer fits into memory, goes
// again. Workers do the building, and only without them the page has to; what
// becomes of the finished parts is told in town.ts.
import * as THREE from "three";
import type { Packing } from "../compress";
import { shownTo, thrift } from "../layers";
import type { Body } from "./bodies";
import type { Answer, Order } from "./crew";
import type { Parcel, Step } from "./parcel";
import type { Place, Site } from "./yard";

/** One step of a model: what always shows, or its close-up parts. */
export interface Part {
  mark: Mark;
  step: Step;
  /** "here" is on the page but not yet in the picture; "lost" never will be. */
  state: "away" | "asked" | "here" | "up" | "lost";
  /** Memory it takes, a guess until it has been built once. */
  bytes: number;
  /** Rank among all parts, 0 if nobody needs it now. */
  worth: number;
  /** There is room for it. */
  wanted: boolean;
}
export interface Mark {
  id: number;
  /** Empty until something stands. */
  group: THREE.Group;
  place: Place;
  /** What is known of the model before it is built, see bodies.ts. */
  body: Body;
  early: Part;
  late: Part;
}

/** What the viewer sees, and how much may be kept in memory. */
export interface View {
  eye: THREE.Vector3;
  /** Where it will be in a moment, if that is known. */
  goal?: THREE.Vector3 | null;
  /** What it passes within the next seconds of a drive. */
  way?: readonly THREE.Vector3[];
  /** Whether a ball can be in the picture. */
  sees: (centre: THREE.Vector3, radius: number) => boolean;
  /** Bytes that models may take, and that they do take. */
  limit: number;
  taken: number;
}

interface Wishes {
  site: Site;
  /** Share of all leaves the plants of this world have, see foliage.ts. */
  leaves: number;
  /** The format this device packs pictures in. */
  packing: Packing;
  /** Materials and shapes of the page that models are made with. */
  stock: Record<string, THREE.BufferGeometry | THREE.Material> & {
    structure: THREE.Material;
  };
  /** Workers to be hired at most. */
  crew: number;
  /** New places, still empty. */
  onMarks: (marks: Mark[]) => void;
  onLost: () => void;
}

/** Orders that wait at each worker, so that it need not wait for a frame. */
const AHEAD = 2;
/** Finished parts that may wait for a quiet frame before the work rests. */
const PILE = 24;
/** Seconds after which workers with nothing to do are sent home. */
const REST = 25;
/** Metres within which small things count as much as large ones. */
const BESIDE = 60;

/** Somebody who builds: a worker, or the page itself. */
class Hand {
  /** Orders that were not answered yet. */
  readonly orders = new Set<Order>();
  post: (order: Order) => void = () => {};
  stop: () => void = () => {};
}

export class Raiser {
  readonly marks: Mark[] = [];
  private wishes: Wishes;
  private hands: Hand[] = [];
  /** The page itself, for what no worker can build. */
  private home: Hand | null = null;
  private arrived: { part: Part; parcel: Parcel }[] = [];
  /** Parts that are needed but not there, the most important first. */
  private queue: Part[] = [];
  private jobs = new Map<number, (image: ImageBitmap | null) => void>();
  private job = 0;
  /** No worker can work here. */
  private alone = false;
  /** All places are known. */
  complete = false;
  private closed = false;
  private idle = 0;

  constructor(wishes: Wishes) {
    this.wishes = wishes;
  }

  start() {
    this.hire(this.wishes.crew);
  }

  // ----- who builds -----

  /** Sees to it that so many are at work. */
  private hire(count: number) {
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined")
      return this.giveUp("no workers here");
    while (!this.alone && this.hands.length < count)
      try {
        const worker = new Worker(new URL("./worker.ts", import.meta.url), {
          type: "module",
        });
        const hand = new Hand();
        hand.post = (order) => worker.postMessage(order);
        hand.stop = () => worker.terminate();
        worker.onmessage = ({ data }: MessageEvent<Answer>) =>
          this.hear(hand, data);
        worker.onerror = () => this.giveUp("a worker could not start");
        worker.onmessageerror = () => this.giveUp("it was not understood");
        this.hands.push(hand);
        this.open(hand);
      } catch (error) {
        this.giveUp(String(error));
      }
  }

  private open(hand: Hand) {
    const { site, leaves, packing } = this.wishes;
    hand.post({ type: "open", site, packing, leaves } as Order);
  }

  /** Whatever the workers still owed is built here from now on. */
  private giveUp(reason: string) {
    if (this.alone || this.closed) return;
    this.alone = true;
    console.warn(`Landmarks are built on the page: ${reason}`);
    const orders = this.hands.flatMap((hand) => [...hand.orders]);
    for (const hand of this.hands) hand.stop();
    this.hands = [this.atHome()];
    for (const order of orders) this.order(this.hands[0], order);
  }

  private atHome() {
    if (this.home) return this.home;
    const hand = new Hand();
    this.home = hand;
    const waiting: Order[] = [];
    hand.post = (order) => waiting.push(order);
    this.open(hand);
    // The code of all models, which the page does without otherwise.
    const fetch = async (tries: number): Promise<typeof import("./crew")> => {
      try {
        return await import("./crew");
      } catch (error) {
        if (tries <= 1 || this.closed) throw error;
        await new Promise((done) => setTimeout(done, 4000));
        return fetch(tries - 1);
      }
    };
    fetch(3).then(
      ({ Crew }) => {
        if (this.closed) return;
        const crew = new Crew(this.wishes.stock, (answer) =>
          this.hear(hand, answer),
        );
        hand.post = (order) => crew.hear(order);
        waiting.forEach(hand.post);
      },
      () => {
        if (this.closed) return;
        for (const order of hand.orders)
          if (order.type === "build") this.part(order).state = "lost";
        this.complete = true;
        this.wishes.onLost();
      },
    );
    return hand;
  }

  private order(hand: Hand, order: Order) {
    hand.orders.add(order);
    hand.post(order);
  }

  private part = ({ id, step }: { id: number; step: Step }) =>
    this.marks[id][step];

  private hear(hand: Hand, answer: Answer) {
    if (this.closed) return;
    if (answer.type === "places") {
      this.expect(answer.places, answer.from);
      this.complete ||= answer.last;
    } else if (answer.type === "lost") {
      this.complete = true;
      this.wishes.onLost();
    } else if (answer.type === "unable") this.giveUp(answer.reason);
    else {
      const [done] = hand.orders;
      hand.orders.delete(done);
      if (answer.type === "drawn") {
        this.jobs.get(answer.job)?.(answer.image);
        this.jobs.delete(answer.job);
      } else if (answer.type === "built")
        this.arrived.push({ part: this.part(answer), parcel: answer.parcel });
      else this.fail(this.part(answer), answer.reason, hand === this.home);
      // Not only with the next frame, which may take its time while loading.
      this.ask();
    }
  }

  /** Lets the page try what a worker could not; one failure stops nothing. */
  fail(part: Part, reason: string, atHome = false) {
    const { mark, step } = part;
    const name = mark.place.name || `Landmark ${mark.id}`;
    if (atHome) {
      console.error(`${name} could not be built: ${reason}`);
      part.state = "lost";
      return;
    }
    console.warn(`${name} is built on the page: ${reason}`);
    part.state = "asked";
    this.order(this.atHome(), { type: "build", id: mark.id, step });
  }

  private expect(places: Place[], from: number) {
    // Every worker tells the same; only what is new counts.
    const fresh = places.slice(Math.max(this.marks.length - from, 0));
    const marks = fresh.map((place, k) => {
      const group = new THREE.Group();
      group.name = place.name;
      group.position.set(...place.at);
      const mark = { id: this.marks.length + k, group, place } as Mark;
      mark.body = unknown;
      for (const step of ["early", "late"] as const)
        mark[step] = {
          mark,
          step,
          state: "away",
          bytes: unknown[step],
          worth: 0,
          wanted: false,
        };
      return mark;
    });
    if (!marks.length) return;
    this.marks.push(...marks);
    this.wishes.onMarks(marks);
  }

  // ----- what is needed -----

  /** Puts down what is known of a model, see bodies.ts. */
  tell(mark: Mark, body: Body) {
    mark.body = body;
    for (const step of ["early", "late"] as const)
      if (mark[step].state === "away") mark[step].bytes = body[step];
  }

  /**
   * Ranks all parts as seen from a place. Returns what has to go, and whether
   * anything is still missing in the picture.
   */
  plan({ eye, goal, way = [], sees, limit, taken }: View): {
    drop: Part[];
    missing: boolean;
  } {
    const near: Part[] = [];
    let up = 0;
    for (const mark of this.marks) {
      for (const part of [mark.early, mark.late]) {
        part.worth = 0;
        if (part.state === "up" || part.state === "here") up += part.bytes;
      }
      this.judge(mark, eye, sees);
      if (goal) this.judge(mark, goal, () => true, 4);
      for (const spot of way) this.judge(mark, spot, sees, 0.95);
      if (mark.early.worth) near.push(mark.early);
      if (mark.late.worth) near.push(mark.late);
    }
    near.sort((a, b) => b.worth - a.worth);
    // Buffers are never filled to the last byte.
    let room = limit - Math.max(taken - up, 0);
    const spare = limit * 0.1;
    const drop: Part[] = [];
    this.queue = [];
    let missing = false;
    for (const part of near) {
      const { state, bytes } = part;
      const there = state === "up" || state === "here";
      const left = room - bytes;
      part.wanted = left >= 0 || (there && left > -spare);
      // What does not fit leaves its place to smaller things behind it.
      if (!part.wanted) continue;
      room = left;
      if (state === "away") this.queue.push(part);
      missing ||= state !== "up" && state !== "lost";
    }
    for (const { early, late } of this.marks)
      for (const part of [early, late]) {
        if (part.state !== "up" || (part.worth && part.wanted)) continue;
        // Somebody who turns round at the border would see it come and go, so it
        // stays a little longer, if there is room.
        if (!part.worth && !this.beyond(part, eye) && room >= part.bytes)
          room -= part.bytes;
        else drop.push(part);
      }
    return { drop, missing: missing || !this.complete };
  }

  /** Metres up to which a part is worth having, from the rim of the model. */
  private sight({ mark: { body, place }, step }: Part) {
    if (step === "late") return shownTo(body.near) * 1.05 + 60;
    return Math.min(sightOf(body), place.within);
  }

  private distance({ body, group, place }: Mark, eye: THREE.Vector3Like) {
    // What was surveyed counts its heights from the sea.
    middle.copy(group.position).setY(place.placed ? 0 : group.position.y);
    middle.y += body.middle;
    return Math.max(middle.distanceTo(eye) - body.radius * 0.8, 0);
  }

  private beyond(part: Part, eye: THREE.Vector3) {
    return this.distance(part.mark, eye) > this.sight(part) * 1.25;
  }

  /** Raises the rank of the parts that are worth having at `eye`. */
  private judge(
    mark: Mark,
    eye: THREE.Vector3,
    sees: View["sees"],
    weight = 1,
  ) {
    const { body, early, late } = mark;
    const d = this.distance(mark, eye);
    const size = sizeOf(body) / (d + 20);
    // Whatever stands beside the viewer comes before all that is far away, however
    // small it is: signs, counters, letters. Together it is a tenth of the memory.
    const beside = 1 - d / BESIDE;
    const seen = (sees(middle, body.radius) ? 1 : 0.3) * weight;
    if (body.early && d < this.sight(early))
      early.worth = Math.max(early.worth, Math.max(size, beside * 1.4) * seen);
    // Railings are small, however large the building that has them, and nobody misses
    // them while the house ahead is not there.
    if (body.late && d < this.sight(late))
      late.worth = Math.max(
        late.worth,
        Math.max(size * 0.12, beside * 0.9) * seen,
      );
  }

  /**
   * How many models are missing beside a road: whole ones up to `reach` metres from
   * one of its places, their finer parts up to half of that.
   */
  lacks(places: readonly THREE.Vector3Like[], reach: number) {
    let n = 0;
    for (const mark of this.marks)
      for (const [part, far] of [
        [mark.early, reach],
        [mark.late, reach / 2],
      ] as const) {
        const { wanted, worth, state } = part;
        if (!wanted || !worth || state === "up" || state === "lost") continue;
        if (places.some((at) => this.distance(mark, at) < far)) n++;
      }
    return n;
  }

  /** Keeps everybody busy with what matters most. */
  ask(dt = 0) {
    const { queue, hands } = this;
    this.idle = queue.length ? 0 : this.idle + dt;
    if (this.idle > REST && hands.length > 1 && !this.alone)
      for (const hand of hands.slice(1))
        if (!hand.orders.size) {
          hand.stop();
          hands.splice(hands.indexOf(hand), 1);
        }
    if (this.arrived.length >= PILE || !queue.length) return;
    if (queue.length > AHEAD && !this.alone) this.hire(this.wishes.crew);
    // The one with the least to do goes first.
    for (let ahead = 0; ahead < AHEAD; ahead++)
      for (const hand of this.hands) {
        if (hand.orders.size > ahead) continue;
        let part = queue.shift();
        while (part && part.state !== "away") part = queue.shift();
        if (!part) return;
        part.state = "asked";
        const { mark, step } = part;
        this.order(hand, { type: "build", id: mark.id, step });
      }
  }

  /** A part that is ready to be put up. */
  next() {
    const next = this.arrived.shift();
    if (next) next.part.state = "here";
    return next ?? null;
  }

  /** Has the ground drawn in more detail, `scale` points per metre. */
  draw({ mark, step }: Part, nth: number, scale: number) {
    const job = ++this.job;
    return new Promise<ImageBitmap | null>((done) => {
      this.jobs.set(job, done);
      const [first] = this.hands.toSorted(
        (a, b) => a.orders.size - b.orders.size,
      );
      const { id } = mark;
      this.order(first ?? this.atHome(), {
        ...{ type: "draw", id, step, nth, scale, job },
      });
    });
  }

  dispose() {
    this.closed = true;
    for (const hand of this.hands) hand.stop();
    this.hands = [];
    this.arrived = [];
    this.queue = [];
    for (const done of this.jobs.values()) done(null);
    this.jobs.clear();
  }
}

const middle = new THREE.Vector3();
/**
 * Metres up to which a model is built where its builder has not said so. Pavements
 * and gardens are lost at one or two kilometres, whatever their size; towers go by
 * the angle they fill. Where a body stands in, all of that comes a little later.
 */
export function sightOf(body: Body) {
  const keen = 0.6 + 0.25 * thrift.reach;
  const flat = Math.min(Math.max(body.radius * 20, 900), 2500) * keen;
  const bare = !body.rows.length;
  return Math.max(
    flat * (bare ? 1 : 0.6),
    sizeOf(body) * keen * (bare ? 60 : 34),
  );
}
/** Metres that count: a tower more than a deck, however wide that is. */
const sizeOf = ({ radius, middle: high }: Body) => Math.min(radius, high + 25);
/** A model of which nothing is known. */
const unknown: Body = {
  nth: -1,
  radius: 40,
  middle: 10,
  near: 1100,
  early: 2e5,
  late: 3e5,
  rows: [],
};
