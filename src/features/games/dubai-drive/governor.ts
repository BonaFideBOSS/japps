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

/** Milliseconds between frames that count as late, and as on time. */
const LATE = 23;
const EVEN = 17.8;
/** Milliseconds of graphics work per frame that leave room for phase 2. */
const FULL = 12.5;
const ROOMY = 8;

export class Governor {
  rung = 0;
  private pace = 17;
  private work = 10;
  /** Seconds since the last change; the first frames are not judged. */
  private since = -2;
  private patience = 4;

  get effort() {
    return LADDER[this.rung];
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
    const late = this.pace > LATE || (card !== null && this.work > FULL * 1.25);
    if (late && this.rung < LADDER.length - 1) {
      // Far too slow: skip a rung.
      const jump = this.pace > 45 ? 2 : 1;
      this.rung = Math.min(this.rung + jump, LADDER.length - 1);
      return this.settle();
    }
    const room = this.pace < EVEN && (card === null || this.work < ROOMY);
    if (room && this.rung > 0 && this.since > this.patience) {
      this.rung--;
      // A step up that soon fails is retried ever less often.
      this.patience = Math.min(this.patience * 1.7, 60);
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
