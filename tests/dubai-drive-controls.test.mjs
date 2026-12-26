import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

const { FreeCamera } = await import(
  "../src/features/games/dubai-drive/controls.ts"
);

/** Just enough of a page: a canvas that can hold the mouse. */
class Canvas extends EventTarget {
  clientWidth = 800;
  clientHeight = 450;
  asked = 0;
  refuse = false;
  focus() {
    document.activeElement = this;
  }
  closest() {
    return null;
  }
  setPointerCapture() {}
  getBoundingClientRect() {
    return { top: 0, bottom: 450 };
  }
  requestPointerLock() {
    this.asked++;
    if (this.refuse) return Promise.reject(new Error("not now"));
    document.pointerLockElement = this;
    document.dispatchEvent(new Event("pointerlockchange"));
    return Promise.resolve();
  }
}

let canvas;
let camera;
let mouse;
const pose = { x: 0, z: 0, altitude: 100, heading: 90, pitch: 0 };

beforeEach(() => {
  mouse = true;
  const page = new EventTarget();
  page.body = { closest: () => null };
  page.activeElement = page.body;
  page.pointerLockElement = null;
  page.exitPointerLock = () => {
    page.pointerLockElement = null;
    page.dispatchEvent(new Event("pointerlockchange"));
  };
  globalThis.document = page;
  globalThis.window = Object.assign(new EventTarget(), {
    innerWidth: 1200,
    innerHeight: 800,
    matchMedia: () => ({ matches: mouse }),
  });
  canvas = new Canvas();
  camera = new FreeCamera(canvas, pose);
});
afterEach(() => {
  camera.dispose();
  delete globalThis.document;
  delete globalThis.window;
});

const send = (target, type, props) => {
  const event = Object.assign(new Event(type, { cancelable: true }), props);
  target.dispatchEvent(event);
  return event;
};
const press = (code, target = canvas, props = {}) =>
  send(target, "keydown", { code, ...props });
const point = (type, props) =>
  send(canvas, type, { pointerId: 1, pointerType: "mouse", ...props });
const move = (movementX, movementY) =>
  point("pointermove", { movementX, movementY, buttons: 0 });

test("after one click the mouse looks around without holding a button", () => {
  move(50, 0);
  assert.equal(camera.pose.heading, 90);
  point("pointerdown", { button: 0, clientX: 10, clientY: 10 });
  point("pointerup", { button: 0 });
  assert.ok(camera.captured);
  move(100, -50);
  assert.equal(Math.round(camera.pose.heading), 100, "right turns right");
  assert.ok(camera.pose.pitch > 0, "up looks up");
  move(0, -1e6);
  assert.ok(camera.pose.pitch <= 89);
  assert.equal(canvas.asked, 1);
});

test("a steering key takes the mouse as well, also before any click", () => {
  press("KeyW", window);
  assert.ok(camera.captured);
  camera.update(0.1);
  assert.ok(camera.pose.x > 0, "flies ahead");
  press("KeyW", canvas, { repeat: true });
  assert.equal(canvas.asked, 1);
});

test("typing, arrows on the page and shortcuts stay with the page", () => {
  const field = {
    closest: (query) => (query.includes("input") ? field : null),
  };
  document.activeElement = field;
  assert.ok(!press("KeyW", window).defaultPrevented);
  document.activeElement = document.body;
  assert.ok(!press("ArrowDown", window).defaultPrevented);
  assert.ok(!press("Space", window).defaultPrevented);
  press("KeyC", window, { ctrlKey: true });
  assert.ok(!camera.captured);
  camera.update(0.1);
  assert.deepEqual(camera.pose, pose);
});

test("Tab, Escape and leaving the map free the mouse", () => {
  press("KeyD");
  window.dispatchEvent(press("Escape"));
  assert.ok(!camera.captured);
  press("KeyD");
  assert.ok(press("Tab").defaultPrevented);
  assert.ok(!camera.captured);
  assert.ok(!press("Tab").defaultPrevented, "the next one moves on");
  press("KeyD");
  assert.ok(camera.captured);
  send(canvas, "blur", {});
  assert.ok(!camera.captured);
  const { heading } = camera.pose;
  move(300, 0);
  assert.equal(camera.pose.heading, heading);
});

test("in fullscreen Escape frees the mouse first and leaves only then", async () => {
  const asked = [];
  let left = 0;
  navigator.keyboard = {
    lock: async (keys) => asked.push(...keys),
    unlock: () => asked.push("given back"),
  };
  document.exitFullscreen = async () => left++;
  document.fullscreenElement = { contains: (other) => other === canvas };
  document.dispatchEvent(new Event("fullscreenchange"));
  await new Promise((done) => setTimeout(done));
  assert.deepEqual(asked, ["Escape"]);
  press("KeyW");
  press("Escape", window);
  assert.ok(!camera.captured);
  assert.equal(left, 0, "still fullscreen");
  assert.deepEqual(asked, ["Escape"], "the browser must not get this Escape");
  // A menu that closes with Escape keeps the key for itself.
  const event = new Event("keydown", { cancelable: true });
  event.code = "Escape";
  event.preventDefault();
  window.dispatchEvent(event);
  assert.equal(left, 0);
  press("Escape", window);
  assert.equal(left, 1);
  camera.dispose();
  assert.equal(asked.at(-1), "given back");
  delete navigator.keyboard;
});

test("dragging still looks around where the mouse cannot be taken", async () => {
  canvas.refuse = true;
  point("pointerdown", { button: 0, clientX: 100, clientY: 100 });
  await Promise.resolve();
  point("pointermove", { buttons: 1, clientX: 160, clientY: 100 });
  assert.ok(!camera.captured);
  assert.ok(camera.pose.heading > 90);
});

test("a swipe looks around, two fingers zoom, and touch never takes a mouse", () => {
  mouse = false;
  const touch = (type, pointerId, clientX, clientY) =>
    point(type, { pointerId, pointerType: "touch", clientX, clientY });
  touch("pointerdown", 1, 300, 200);
  touch("pointermove", 1, 400, 150);
  assert.ok(camera.pose.heading > 90 && camera.pose.pitch > 0);
  const { heading } = camera.pose;
  touch("pointerdown", 2, 500, 150);
  touch("pointermove", 2, 520, 150);
  touch("pointermove", 2, 600, 150);
  assert.equal(camera.pose.heading, heading);
  assert.notEqual(camera.pose.x, 0);
  assert.equal(canvas.asked, 0);
});
