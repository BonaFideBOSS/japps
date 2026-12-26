// Free camera: keys, wheel and joystick move, the mouse or a swipe looks around.
import type { Pose } from "./places";

const keys: Record<string, [axis: "x" | "y" | "z", sign: number]> = {
  KeyW: ["z", 1],
  ArrowUp: ["z", 1],
  KeyS: ["z", -1],
  ArrowDown: ["z", -1],
  KeyA: ["x", -1],
  ArrowLeft: ["x", -1],
  KeyD: ["x", 1],
  ArrowRight: ["x", 1],
  KeyE: ["y", 1],
  Space: ["y", 1],
  KeyQ: ["y", -1],
  KeyC: ["y", -1],
};

/** Degrees of turning for each pixel that the mouse or a finger travels. */
const MOUSE = 0.1;
const TOUCH = 0.28;

export const MIN_ALTITUDE = 1.7;
export const MAX_ALTITUDE = 90000;

/** Metres per second: gentle at street level, fast high above the city. */
export function flySpeed(altitude: number, boost: boolean) {
  return Math.min(14 + altitude * 0.9, 9000) * (boost ? 4 : 1);
}

/** Lets a page in fullscreen receive Escape; Chromium browsers only. */
const keyboard = () =>
  (
    navigator as Navigator & {
      keyboard?: { lock?(keys: string[]): Promise<void>; unlock?(): void };
    }
  ).keyboard;

export class FreeCamera {
  pose: Pose;
  /** Touch joystick and buttons, each from -1 to 1. */
  stick = { x: 0, y: 0, z: 0 };
  moved = false;
  private held = new Set<string>();
  private boost = false;
  private velocity = { x: 0, y: 0, z: 0 };
  private pointers = new Map<number, { x: number; y: number }>();
  private pinch = 0;
  private flight: { from: Pose; to: Pose; t: number; time: number } | null =
    null;
  /** In fullscreen Escape comes here first, not to the browser. */
  private ownsEscape = false;
  private stop = new AbortController();
  private element: HTMLElement;

  constructor(element: HTMLElement, pose: Pose) {
    this.element = element;
    this.pose = { ...pose };
    const on = { signal: this.stop.signal };
    element.addEventListener("keydown", this.keyDown, on);
    element.addEventListener("keyup", this.keyUp, on);
    element.addEventListener("blur", this.leave, on);
    window.addEventListener("keydown", this.firstKey, on);
    window.addEventListener("keydown", this.escape, on);
    document.addEventListener("pointerlockchange", this.lockChange, on);
    document.addEventListener("fullscreenchange", this.fullscreenChange, on);
    this.fullscreenChange();
    element.addEventListener("pointerdown", this.pointerDown, on);
    element.addEventListener("pointermove", this.pointerMove, on);
    for (const type of ["pointerup", "pointercancel"] as const)
      element.addEventListener(type, this.pointerUp, on);
    element.addEventListener("wheel", this.wheel, { ...on, passive: false });
    element.addEventListener("contextmenu", (e) => e.preventDefault(), on);
  }

  /** Size of the picture on the page. */
  get size() {
    const { clientWidth: width, clientHeight: height } = this.element;
    return { width, height };
  }

  dispose() {
    this.stop.abort();
    if (this.captured) document.exitPointerLock();
    if (this.ownsEscape) keyboard()?.unlock?.();
  }

  /** Whether the mouse belongs to the game, so that moving it looks around. */
  get captured() {
    return document.pointerLockElement === this.element;
  }

  /**
   * Takes the mouse until Tab or Escape gives it back. Browsers allow it only after a
   * click or a key press; without it, dragging looks around as well.
   */
  private capture() {
    if (this.captured || !this.element.requestPointerLock) return;
    if (!window.matchMedia("(any-pointer: fine)").matches) return;
    // Refused for a moment after Escape, and older browsers return nothing.
    Promise.resolve(this.element.requestPointerLock()).catch(() => undefined);
  }

  private lockChange = () => {
    if (this.captured) this.pointers.clear();
  };

  /**
   * One Escape would end fullscreen together with the mouse look. So the game
   * keeps the key for as long as it fills the screen, see `escape`.
   */
  private fullscreenChange = () => {
    this.ownsEscape = false;
    if (!document.fullscreenElement?.contains(this.element)) return;
    keyboard()
      ?.lock?.(["Escape"])
      .then(() => {
        this.ownsEscape = document.fullscreenElement !== null;
      })
      .catch(() => undefined);
  };

  /** First gives the mouse back, then leaves fullscreen. */
  private escape = (event: KeyboardEvent) => {
    // An open menu or the search field uses the key for itself.
    if (event.code !== "Escape" || event.defaultPrevented) return;
    if (this.captured) document.exitPointerLock();
    else if (this.ownsEscape && !event.repeat)
      document.exitFullscreen().catch(() => undefined);
  };

  private leave = () => {
    this.release();
    if (this.captured) document.exitPointerLock();
  };

  /** Where a glide ends, while there is one. */
  get goal(): Pose | null {
    return this.flight?.to ?? null;
  }

  /** Glide to a view, or jump when it is far away or motion is reduced. */
  goTo(to: Pose, instant: boolean) {
    const far = Math.hypot(to.x - this.pose.x, to.z - this.pose.z) > 9000;
    this.velocity = { x: 0, y: 0, z: 0 };
    this.moved = true;
    if (instant || far) {
      this.pose = { ...to };
      this.flight = null;
    } else this.flight = { from: { ...this.pose }, to, t: 0, time: 1.8 };
  }

  release = () => {
    this.held.clear();
    this.boost = false;
  };

  /**
   * The letters steer at once, before the first click and after using the
   * menus, unless something is being typed. Arrows still scroll the page.
   */
  private firstKey = (event: KeyboardEvent) => {
    const at = document.activeElement;
    if (at === this.element || event.defaultPrevented) return;
    if (at?.closest("input, textarea, [role=combobox], [role=listbox]")) return;
    if (!keys[event.code] || !event.code.startsWith("Key")) return;
    const { top, bottom } = this.element.getBoundingClientRect();
    if (bottom < 0 || top > window.innerHeight) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    this.element.focus({ preventScroll: true });
    this.keyDown(event);
  };

  private keyDown = (event: KeyboardEvent) => {
    this.boost = event.shiftKey;
    if (event.code === "Tab" && this.captured) {
      // The next one moves on to the buttons, as everywhere.
      event.preventDefault();
      document.exitPointerLock();
      return;
    }
    if (!keys[event.code] || event.ctrlKey || event.metaKey || event.altKey)
      return;
    event.preventDefault();
    this.held.add(event.code);
    this.flight = null;
    if (!event.repeat) this.capture();
  };

  private keyUp = (event: KeyboardEvent) => {
    this.boost = event.shiftKey;
    this.held.delete(event.code);
  };

  private pointerDown = (event: PointerEvent) => {
    if (this.captured) return;
    this.element.focus({ preventScroll: true });
    this.element.setPointerCapture(event.pointerId);
    if (event.pointerType === "mouse" && event.button === 0) this.capture();
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.pinch = 0;
    this.flight = null;
  };

  /** Turns the view as the hand moves: right looks right, up looks up. */
  private look(dx: number, dy: number, turn: number) {
    this.pose.heading = (this.pose.heading + dx * turn + 360) % 360;
    this.pose.pitch = clamp(this.pose.pitch - dy * turn, -89, 89);
    this.moved = true;
  }

  private pointerMove = (event: PointerEvent) => {
    if (this.captured) {
      if (!event.movementX && !event.movementY) return;
      this.flight = null;
      // Some systems report a wild jump now and then.
      const most = window.innerWidth / 2;
      this.look(
        clamp(event.movementX, -most, most),
        clamp(event.movementY, -most, most),
        MOUSE,
      );
      return;
    }
    const last = this.pointers.get(event.pointerId);
    if (!last) return;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size === 1) {
      if (event.buttons & 2) this.pan(dx, dy);
      else this.look(dx, dy, event.pointerType === "touch" ? TOUCH : MOUSE);
    } else if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      const spread = Math.hypot(a.x - b.x, a.y - b.y);
      if (this.pinch) this.dolly((spread - this.pinch) / 220);
      this.pinch = spread;
      this.pan(dx / 2, dy / 2);
    }
    this.moved = true;
  };

  private pointerUp = (event: PointerEvent) => {
    this.pointers.delete(event.pointerId);
    this.pinch = 0;
  };

  private wheel = (event: WheelEvent) => {
    // Let the page scroll until the player is in the game.
    if (document.activeElement !== this.element) return;
    event.preventDefault();
    this.flight = null;
    const unit = event.deltaMode === 1 ? 30 : 1;
    this.dolly(-clamp(event.deltaY * unit, -240, 240) / 700);
    this.moved = true;
  };

  private direction() {
    const h = (this.pose.heading * Math.PI) / 180;
    const p = (this.pose.pitch * Math.PI) / 180;
    return {
      x: Math.sin(h) * Math.cos(p),
      y: Math.sin(p),
      z: -Math.cos(h) * Math.cos(p),
    };
  }

  private dolly(amount: number) {
    const d = this.direction();
    const step = Math.max(this.pose.altitude, 12) * amount * 1.4;
    this.pose.x += d.x * step;
    this.pose.z += d.z * step;
    this.pose.altitude = clamp(
      this.pose.altitude + d.y * step,
      MIN_ALTITUDE,
      MAX_ALTITUDE,
    );
  }

  private pan(dx: number, dy: number) {
    const h = (this.pose.heading * Math.PI) / 180;
    const k = Math.max(this.pose.altitude, 12) * 0.0022;
    this.pose.x += (-dx * Math.cos(h) + dy * Math.sin(h)) * k;
    this.pose.z += (-dx * Math.sin(h) - dy * Math.cos(h)) * k;
  }

  update(dt: number) {
    if (this.flight) {
      const f = this.flight;
      f.t = Math.min(f.t + dt / f.time, 1);
      const e = f.t * f.t * (3 - 2 * f.t);
      const turn = ((f.to.heading - f.from.heading + 540) % 360) - 180;
      const rise = Math.hypot(f.to.x - f.from.x, f.to.z - f.from.z) * 0.12;
      this.pose = {
        x: f.from.x + (f.to.x - f.from.x) * e,
        z: f.from.z + (f.to.z - f.from.z) * e,
        altitude:
          f.from.altitude +
          (f.to.altitude - f.from.altitude) * e +
          Math.sin(e * Math.PI) * rise,
        heading: (f.from.heading + turn * e + 360) % 360,
        pitch: f.from.pitch + (f.to.pitch - f.from.pitch) * e,
      };
      this.moved = true;
      if (f.t >= 1) this.flight = null;
      return;
    }
    const want = { ...this.stick };
    for (const code of this.held) {
      const [axis, sign] = keys[code];
      want[axis] += sign;
    }
    const speed = flySpeed(this.pose.altitude, this.boost);
    const ease = 1 - Math.exp(-dt * 7);
    for (const axis of ["x", "y", "z"] as const)
      this.velocity[axis] +=
        (clamp(want[axis], -1, 1) * speed - this.velocity[axis]) * ease;
    const v = this.velocity;
    if (Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.z) < 0.02) return;
    this.moved = true;
    const d = this.direction();
    const h = (this.pose.heading * Math.PI) / 180;
    this.pose.x += (d.x * v.z + Math.cos(h) * v.x) * dt;
    this.pose.z += (d.z * v.z + Math.sin(h) * v.x) * dt;
    this.pose.altitude = clamp(
      this.pose.altitude + (d.y * v.z + v.y * 0.7) * dt,
      MIN_ALTITUDE,
      MAX_ALTITUDE,
    );
  }
}

function clamp(value: number, low: number, high: number) {
  return Math.min(Math.max(value, low), high);
}
