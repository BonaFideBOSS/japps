// Keeps the picture smooth on any device. When frames run late it takes one
// step down a ladder of savings, the least visible first, and climbs back once
// there is room. Part of every frame stays free for driving physics.

export interface Effort {
  /** Share of the full width and height that is drawn. */
  scale: number;
  /** Soft shadows in corners. */
  corners: boolean;
  /** Live reflections of the city. */
  mirror: boolean;
  /** Share of the distances at which fine detail is shown. */
  range: number;
}

export const LADDER: readonly Effort[] = [
  { scale: 1, corners: true, mirror: true, range: 1 },
  { scale: 0.88, corners: true, mirror: true, range: 1 },
  { scale: 0.78, corners: true, mirror: true, range: 1 },
  { scale: 0.78, corners: true, mirror: false, range: 0.8 },
  { scale: 0.7, corners: false, mirror: false, range: 0.8 },
  { scale: 0.62, corners: false, mirror: false, range: 0.62 },
  { scale: 0.5, corners: false, mirror: false, range: 0.62 },
];

/** Rungs that only lower the resolution. */
const KEEPING = 2;

/** Milliseconds between frames that count as late, and as on time. */
const LATE = 23;
const EVEN = 17.8;
/**
 * Milliseconds of graphics work with which the next frame may come late. Alone they say
 * little: a card that keeps up slows its clock, until its work fills nearly the whole
 * frame. So as long as frames come on time, nothing is taken away.
 */
const FULL = 15.6;
/** What the work may grow to when the picture gets finer again. */
const ROOMY = 14.5;
/** After so many times the usual wait with even frames it is simply tried. */
const TRIED = 2;
/** Seconds after which a step up has held. */
const HELD = 12;

export class Governor {
  rung = 0;
  private pace = 17;
  private work = 10;
  /** Seconds since the last change; the first frames are not judged. */
  private since = -2;
  private patience = 4;
  /** The last change was a step up. */
  private climbed = false;

  /**
   * With a quality the player chose, nothing may vanish: only the resolution
   * is lowered a little when frames run late.
   */
  strict = false;

  get effort() {
    return LADDER[this.rung];
  }
  private get lowest() {
    return this.strict ? KEEPING : LADDER.length - 1;
  }

  /** Starts anew after a change of quality. */
  reset(strict: boolean) {
    this.strict = strict;
    this.rung = 0;
    this.patience = 4;
    this.climbed = false;
    this.settle();
    this.since = -2;
  }

  /**
   * Feed one frame: milliseconds since the last one and, where the browser
   * can measure it, of work on the graphics card. True if the effort changed.
   */
  feed(gap: number, card: number | null) {
    // Loading pauses and hidden tabs say nothing about the device.
    if (gap > 1500) return false;
    this.pace += (gap - this.pace) * 0.06;
    if (card !== null) this.work += (card - this.work) * 0.06;
    this.since += gap / 1000;
    if (this.since < 1.2) return false;
    const late =
      this.pace > LATE ||
      (card !== null && this.pace > EVEN && this.work > FULL);
    if (late && this.rung < this.lowest) {
      // Far too slow: skip a rung.
      const jump = this.pace > 45 ? 2 : 1;
      // A step up that soon fails is retried ever less often.
      if (this.climbed && this.since < HELD)
        this.patience = Math.min(this.patience * 2, 60);
      this.climbed = false;
      this.rung = Math.min(this.rung + jump, this.lowest);
      return this.settle();
    }
    if (this.rung === 0 || this.pace >= EVEN) return false;
    const finer = LADDER[this.rung - 1].scale / this.effort.scale;
    const room = card === null || this.work * finer ** 2 < ROOMY;
    if (this.since > this.patience * (room ? 1 : TRIED)) {
      this.rung--;
      if (this.climbed && this.since > HELD) this.patience = 4;
      this.climbed = true;
      return this.settle();
    }
    return false;
  }

  private settle() {
    this.since = 0;
    this.pace = 19;
    this.work = 10;
    return true;
  }
}
