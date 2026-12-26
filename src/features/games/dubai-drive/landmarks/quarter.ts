// Draws the hand-made models of one part of the city in one go. Their corners
// lie in a few large buffers on the graphics card, and nowhere else; which models
// are drawn is chosen anew for every picture, so each of them can come, fade and
// go on its own. For three.js this is a `BatchedMesh`, of which only the drawing
// is used: that class keeps a second copy of all numbers on the page.
import * as THREE from "three";
import { MIRRORED, REFLECTED, shownTo } from "../layers";
import type { Column } from "./parcel";
import type { Load } from "./unpack";

/** Seconds in which a model takes the place of its stand-in. */
const FADE = 0.45;
/** Room is added for at least so many corners at a time. */
const STEP = [16384, 98304];
/** Pieces that show in lakes and so in windows, too. */
const LAKES = 1 << MIRRORED;
/** Radius that counts in a window, as a share of the distance. */
const GRAIN = 0.035;
type Gl = WebGL2RenderingContext;

/** Hands out stretches of a line and takes them back. */
export class Room {
  size = 0;
  used = 0;
  /** Free stretches from start to end, in order. */
  private gaps: [number, number][] = [];

  /** Start of the smallest stretch that will do, or -1. */
  take(n: number) {
    let best = -1;
    this.gaps.forEach(([a, b], i) => {
      if (b - a < n) return;
      const [c, d] = this.gaps[best] ?? [0, Number.POSITIVE_INFINITY];
      if (b - a < d - c) best = i;
    });
    if (best < 0) return -1;
    const [from, to] = this.gaps[best];
    if (to - from === n) this.gaps.splice(best, 1);
    else this.gaps[best] = [from + n, to];
    this.used += n;
    return from;
  }

  give(from: number, n: number) {
    this.used -= n;
    this.free(from, from + n);
  }

  grow(size: number) {
    this.free(this.size, size);
    this.size = size;
  }

  private free(from: number, to: number) {
    const { gaps } = this;
    let i = gaps.findIndex(([a]) => a > from);
    if (i < 0) i = gaps.length;
    gaps.splice(i, 0, [from, to]);
    if (gaps[i + 1]?.[0] === to) gaps[i][1] = gaps.splice(i + 1, 1)[0][1];
    if (i && gaps[i - 1][1] === from) gaps[i - 1][1] = gaps.splice(i, 1)[0][1];
  }
}

/** One shape in a quarter. */
export interface Piece {
  /** Number of its matrix and its fading. */
  slot: number;
  /** Start and length of its corners, and of the numbers that join them. */
  from: number;
  corners: number;
  first: number;
  /** Counted from the first corner of this piece. */
  index: Uint32Array | Uint16Array;
  /** What is still on the page, until all of it has been sent. */
  columns: Record<string, Column> | null;
  /** Helpings that are still to be sent. */
  due: { name: string; from: number; to: number }[];
  /** Middle in the coordinates of the quarter. */
  centre: THREE.Vector3;
  radius: number;
  reach: number;
  /** In which pictures it appears. */
  mask: number;
  /** The model it belongs to is up. */
  on: boolean;
  /** Close enough, and large enough. */
  near: boolean;
  /** 0 to 1 while it comes or goes. */
  level: number;
}

const matrix = new THREE.Matrix4();
const frustum = new THREE.Frustum();
const ball = new THREE.Sphere();
const spot = new THREE.Vector3();
const eye = new THREE.Vector3();

interface Kind {
  size: number;
  /** Bytes of one corner. */
  bytes: number;
  type: number;
  normalized: boolean;
}

export class Quarter extends THREE.Mesh {
  readonly isBatchedMesh = true;
  // What three.js reads of a mesh of this kind.
  _multiDrawStarts = new Int32Array(0);
  _multiDrawCounts = new Int32Array(0);
  _multiDrawCount = 0;
  _matricesTexture = table(4);
  _indirectTexture = numbers(1);
  _colorsTexture = table(1);
  boundingSphere = new THREE.Sphere();

  private gl: Gl;
  private kinds = new Map<string, Kind>();
  private buffers = new Map<string, WebGLBuffer>();
  private corners = new Room();
  private joints = new Room();
  private pieces = new Set<Piece>();
  private fading = new Set<Piece>();
  private waiting: Piece[] = [];
  private slots: number[] = [];
  private places = 0;
  /** Indices kept on the page, for when the pieces move together. */
  private kept = 0;
  /** The ball around all of it has to be worked out again. */
  private loose = false;
  private list: { piece: Piece; far: number }[] = [];

  constructor(gl: Gl, material: THREE.Material) {
    super(new THREE.BufferGeometry(), material);
    this.gl = gl;
    this.castShadow = true;
    this.receiveShadow = true;
    // The shared one would switch between two shaders all the time.
    this.customDepthMaterial = new THREE.MeshDepthMaterial();
    this.matrixAutoUpdate = false;
  }

  /** Memory on the graphics card and on the page. */
  get bytes() {
    let each = 0;
    for (const { bytes } of this.kinds.values()) each += bytes;
    return this.corners.size * each + this.joints.size * 4 + this.kept;
  }
  get empty() {
    return !this.pieces.size;
  }
  /** Whether something still has to be sent. */
  get busy() {
    return this.waiting.length > 0;
  }

  /** Makes room for a shape; it shows once it was sent and is switched `on`. */
  lay({ columns, index, sphere, at, reach }: Load, mask: number): Piece {
    const { position } = columns;
    const corners = position.array.length / position.size;
    if (!this.kinds.size)
      for (const [name, { array, size, normalized }] of Object.entries(columns))
        this.kinds.set(name, {
          size,
          bytes: size * array.BYTES_PER_ELEMENT,
          type: typeOf(array),
          normalized,
        });
    for (const [name, { size, bytes }] of this.kinds) {
      const column = columns[name];
      if (column?.size !== size || column.array.byteLength !== corners * bytes)
        throw new Error(`Another kind of shape: ${name}`);
    }
    // An index that needs no more than two bytes is kept in two.
    const small = corners < 65536 && !(index instanceof Uint16Array);
    const piece: Piece = {
      slot: this.slots.pop() ?? this.places++,
      from: this.find(this.corners, corners),
      corners,
      first: this.find(this.joints, index.length),
      index: small ? new Uint16Array(index) : index,
      columns,
      due: [],
      centre: sphere.center.clone().applyMatrix4(at),
      radius: sphere.radius * at.getMaxScaleOnAxis(),
      reach,
      mask,
      on: false,
      near: false,
      level: 0,
    };
    this.kept += piece.index.byteLength;
    this.pieces.add(piece);
    this.layers.mask |= mask;
    // What stands large in a lake stands in the windows opposite as well.
    if (mask & LAKES) this.layers.enable(REFLECTED);
    this.fit(this.places);
    at.toArray(
      this._matricesTexture.image.data as Float32Array,
      piece.slot * 16,
    );
    this._matricesTexture.needsUpdate = true;
    this.paint(piece);
    this.loose = true;
    return piece;
  }

  /** Queues the numbers of a piece in helpings of at most so many bytes. */
  queue(piece: Piece, most: number) {
    const cut = (name: string, n: number, bytes: number) => {
      const step = Math.max(Math.floor(most / bytes), 1);
      for (let from = 0; from < n; from += step)
        piece.due.push({ name, from, to: Math.min(from + step, n) });
    };
    for (const [name, { bytes }] of this.kinds) cut(name, piece.corners, bytes);
    cut("", piece.index.length, 4);
    this.waiting.push(piece);
  }

  /**
   * Sends up to so many bytes, counting what others `sent` in this frame, and says
   * how many it are now.
   */
  send(most: number, sent = 0) {
    while (this.waiting.length && sent < most) {
      const [piece] = this.waiting;
      const helping = piece.due[0];
      if (!helping || !this.pieces.has(piece)) {
        this.waiting.shift();
        continue;
      }
      const { name, from, to } = helping;
      const bytes = (to - from) * (this.kinds.get(name)?.bytes ?? 4);
      if (sent && sent + bytes > most) break;
      piece.due.shift();
      if (name) this.sendColumn(piece, name, from, to);
      else this.sendIndex(piece, from, to);
      if (!piece.due.length) {
        piece.columns = null;
        this.waiting.shift();
      }
      sent += bytes;
    }
    return sent;
  }

  private sendColumn(piece: Piece, name: string, from: number, to: number) {
    const { gl } = this;
    const { size, bytes } = this.kinds.get(name) as Kind;
    const array = piece.columns?.[name].array;
    if (!array) return;
    gl.bindBuffer(gl.COPY_WRITE_BUFFER, this.buffers.get(name) ?? null);
    gl.bufferSubData(
      gl.COPY_WRITE_BUFFER,
      (piece.from + from) * bytes,
      array,
      from * size,
      (to - from) * size,
    );
    gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
  }

  private sendIndex(piece: Piece, from: number, to: number) {
    const { gl } = this;
    const some = Uint32Array.from(piece.index.subarray(from, to));
    for (let i = 0; i < some.length; i++) some[i] += piece.from;
    gl.bindBuffer(gl.COPY_WRITE_BUFFER, this.buffers.get("") ?? null);
    gl.bufferSubData(gl.COPY_WRITE_BUFFER, (piece.first + from) * 4, some);
    gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
  }

  /** Switches a piece on or off, at once or with a short fade. */
  show(piece: Piece, on: boolean, fade: boolean) {
    piece.on = on;
    this.turn(piece, fade);
  }

  private turn(piece: Piece, fade: boolean) {
    const goal = piece.on && piece.near ? 1 : 0;
    if (piece.level === goal) return;
    if (fade) this.fading.add(piece);
    else {
      this.fading.delete(piece);
      piece.level = goal;
      this.paint(piece);
    }
  }

  /** Moves the fading on; true while there is any. */
  tick(dt: number) {
    if (this.loose) this.bound();
    for (const piece of this.fading) {
      const goal = piece.on && piece.near ? 1 : 0;
      const step = Math.min(dt / FADE, Math.abs(goal - piece.level));
      piece.level += goal > piece.level ? step : -step;
      if (Math.abs(piece.level - goal) < 1e-6) {
        piece.level = goal;
        this.fading.delete(piece);
      }
      this.paint(piece);
    }
    return this.fading.size > 0;
  }

  /**
   * Notes how much of a piece is drawn. What comes and what goes at the same
   * time fill each other's gaps: 0 to 1 is coming, 2 to 3 going, see `patch`.
   */
  private paint(piece: Piece) {
    const goes = piece.level < 1 && !(piece.on && piece.near);
    const a = goes ? 3 - piece.level : piece.level;
    (this._colorsTexture.image.data as Float32Array)[piece.slot * 4 + 3] = a;
    this._colorsTexture.needsUpdate = true;
  }

  /**
   * Chooses what can be made out from a place. `small` is the radius per metre
   * of distance below which a piece is left out.
   */
  look(from: THREE.Vector3, small: number) {
    eye.copy(from).sub(this.position);
    let changed = false;
    for (const piece of this.pieces) {
      const d = piece.centre.distanceTo(eye);
      const near = piece.reach
        ? // A little further on the way out, so that nothing flickers.
          d < shownTo(piece.reach) * (piece.near ? 1.04 : 1)
        : piece.radius > d * small;
      if (near === piece.near) continue;
      piece.near = near;
      if (piece.on && !piece.due.length) {
        this.turn(piece, piece.reach > 0);
        changed = true;
      }
    }
    return changed;
  }

  /** Moves a piece to another place, given as a matrix. */
  move(piece: Piece, at: THREE.Matrix4) {
    const rows = this._matricesTexture.image.data as Float32Array;
    spot.fromArray(rows, piece.slot * 16 + 12);
    piece.centre.sub(spot).add(eye.setFromMatrixPosition(at));
    at.toArray(rows, piece.slot * 16);
    this._matricesTexture.needsUpdate = true;
    this.loose = true;
  }

  lift(piece: Piece) {
    if (!this.pieces.delete(piece)) return;
    this.fading.delete(piece);
    this.corners.give(piece.from, piece.corners);
    this.joints.give(piece.first, piece.index.length);
    this.kept -= piece.index.byteLength;
    this.slots.push(piece.slot);
    piece.columns = null;
    this.loose = true;
  }

  /** Gives back memory when much of it lies empty; true if it did. */
  tidy() {
    const { corners, joints } = this;
    const wasted = (room: Room, least: number) =>
      room.size > least && room.size - room.used > room.size * 0.45;
    if (!wasted(corners, STEP[0]) && !wasted(joints, STEP[0] * 2)) return false;
    const old = this.buffers;
    this.buffers = new Map();
    this.corners = new Room();
    this.joints = new Room();
    const list = [...this.pieces].sort((a, b) => a.from - b.from);
    this.enlarge(this.corners, corners.used);
    this.enlarge(this.joints, joints.used);
    const { gl } = this;
    for (const piece of list) {
      const from = this.corners.take(piece.corners);
      for (const [name, { bytes }] of this.kinds)
        this.carry(old.get(name), name, [
          piece.from * bytes,
          from * bytes,
          piece.corners * bytes,
        ]);
      piece.from = from;
      piece.first = this.joints.take(piece.index.length);
      const left = piece.due.find(({ name }) => !name)?.from;
      const sent = left ?? (piece.due.length ? 0 : piece.index.length);
      if (sent) this.sendIndex(piece, 0, sent);
    }
    for (const buffer of old.values()) gl.deleteBuffer(buffer);
    return true;
  }

  private find(room: Room, n: number) {
    const from = room.take(n);
    if (from >= 0) return from;
    // Rather a little more than needed than too often, but never very much.
    const step = Math.min(Math.max(room.size / 4, STEP[0]), STEP[1]);
    this.enlarge(room, room.size + Math.max(n, step));
    return room.take(n);
  }

  private enlarge(room: Room, size: number) {
    const { gl } = this;
    const whole = Math.ceil(size / 1024) * 1024;
    const names = room === this.corners ? [...this.kinds.keys()] : [""];
    for (const name of names) {
      const bytes = this.kinds.get(name)?.bytes ?? 4;
      const old = this.buffers.get(name);
      const next = gl.createBuffer() as WebGLBuffer;
      this.buffers.set(name, next);
      if (!name) this.reserve(next);
      gl.bindBuffer(gl.COPY_WRITE_BUFFER, next);
      gl.bufferData(gl.COPY_WRITE_BUFFER, whole * bytes, gl.STATIC_DRAW);
      gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
      if (!old) continue;
      this.carry(old, name, [0, 0, room.size * bytes]);
      gl.deleteBuffer(old);
    }
    room.grow(whole);
    this.dress();
  }

  /**
   * A buffer for joining corners has to be used as one first; WebGL allows no
   * other order. That must not touch what three.js has bound.
   */
  private reserve(buffer: WebGLBuffer) {
    const { gl } = this;
    const bound = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
    gl.bindVertexArray(bound);
  }

  private carry(
    from: WebGLBuffer | undefined,
    to: string,
    [at, there, bytes]: [number, number, number],
  ) {
    const { gl } = this;
    if (!from || !bytes) return;
    gl.bindBuffer(gl.COPY_READ_BUFFER, from);
    gl.bindBuffer(gl.COPY_WRITE_BUFFER, this.buffers.get(to) ?? null);
    gl.copyBufferSubData(
      gl.COPY_READ_BUFFER,
      gl.COPY_WRITE_BUFFER,
      at,
      there,
      bytes,
    );
    gl.bindBuffer(gl.COPY_READ_BUFFER, null);
    gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
  }

  /** Tells three.js about new buffers. */
  private dress() {
    const { gl, geometry, corners, joints } = this;
    for (const [name, { type, size, bytes, normalized }] of this.kinds) {
      const buffer = this.buffers.get(name);
      if (buffer)
        geometry.setAttribute(
          name,
          new THREE.GLBufferAttribute(
            buffer,
            type as THREE.GLBufferAttribute["type"],
            size,
            (bytes / size) as THREE.GLBufferAttribute["elementSize"],
            corners.size,
            normalized,
          ) as unknown as THREE.BufferAttribute,
        );
    }
    const buffer = this.buffers.get("");
    if (buffer)
      geometry.index = new THREE.GLBufferAttribute(
        buffer,
        gl.UNSIGNED_INT,
        1,
        4,
        joints.size,
      ) as unknown as THREE.BufferAttribute;
  }

  /** Room in the tables that the shader reads, one row for each piece. */
  private fit(places: number) {
    if (this._multiDrawStarts.length >= places) return;
    const n = Math.max(this._multiDrawStarts.length * 2, 64);
    this._multiDrawStarts = new Int32Array(n);
    this._multiDrawCounts = new Int32Array(n);
    this._indirectTexture.dispose();
    this._indirectTexture = numbers(n);
    this._matricesTexture = moved(this._matricesTexture, table(n * 4));
    this._colorsTexture = moved(this._colorsTexture, table(n));
  }

  private bound() {
    const { boundingSphere } = this;
    this.loose = false;
    boundingSphere.makeEmpty();
    for (const { centre, radius } of this.pieces)
      boundingSphere.union(ball.set(centre, radius));
  }

  onBeforeRender = (
    _renderer: THREE.WebGLRenderer,
    _scene: THREE.Scene,
    camera: THREE.Camera,
  ) => this.choose(camera);

  onBeforeShadow = (
    _renderer: THREE.WebGLRenderer,
    _object: THREE.Object3D,
    _camera: THREE.Camera,
    shadowCamera: THREE.Camera,
  ) => this.choose(shadowCamera);

  /** Lists what one picture shows, the nearest first. */
  private choose(camera: THREE.Camera) {
    const { mask } = camera.layers;
    const view = (mask & 1) > 0;
    const glass = mask === 1 << REFLECTED;
    const wanted = glass ? LAKES : mask;
    matrix
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(this.matrixWorld);
    frustum.setFromProjectionMatrix(
      matrix,
      camera.coordinateSystem,
      camera.reversedDepth,
    );
    spot.setFromMatrixPosition(camera.matrixWorld).sub(this.position);
    const { list } = this;
    list.length = 0;
    for (const piece of this.pieces) {
      if (!piece.level || !(piece.mask & wanted) || piece.due.length) continue;
      // In so small a picture small things are only grain.
      if (glass && piece.radius < piece.centre.distanceTo(spot) * GRAIN)
        continue;
      // Only the view itself fades; elsewhere what goes is gone.
      if (!view && !(piece.on && piece.near)) continue;
      if (!frustum.intersectsSphere(ball.set(piece.centre, piece.radius)))
        continue;
      const far = view ? piece.centre.distanceTo(spot) - piece.radius : 0;
      list.push({ piece, far });
    }
    if (view) list.sort((a, b) => a.far - b.far);
    const slots = this._indirectTexture.image.data as Uint32Array;
    list.forEach(({ piece: { first, index, slot } }, i) => {
      this._multiDrawStarts[i] = first * 4;
      this._multiDrawCounts[i] = index.length;
      slots[i] = slot;
    });
    this._indirectTexture.needsUpdate = true;
    this._multiDrawCount = list.length;
  }

  dispose() {
    this.removeFromParent();
    this.pieces.clear();
    this.fading.clear();
    this.waiting = [];
    this.geometry.dispose();
    for (const buffer of this.buffers.values()) this.gl.deleteBuffer(buffer);
    this.buffers.clear();
    this.customDepthMaterial?.dispose();
    this._matricesTexture.dispose();
    this._indirectTexture.dispose();
    this._colorsTexture.dispose();
  }
}

function typeOf(array: Column["array"]) {
  if (array instanceof Float32Array) return 5126;
  if (array instanceof Uint32Array) return 5125;
  if (array instanceof Uint16Array) return 5123;
  if (array instanceof Int16Array) return 5122;
  return array instanceof Int8Array ? 5120 : 5121;
}

/** Side of a square table; a matrix takes four pixels of one row. */
const side = (n: number) => Math.max(Math.ceil(Math.sqrt(n) / 4) * 4, 4);
/** A table of so many times four numbers, all 1. */
function table(n: number) {
  const s = side(n);
  const data = new Float32Array(s * s * 4).fill(1);
  return new THREE.DataTexture(data, s, s, THREE.RGBAFormat, THREE.FloatType);
}
function numbers(n: number) {
  const s = side(n);
  return new THREE.DataTexture(
    new Uint32Array(s * s),
    s,
    s,
    THREE.RedIntegerFormat,
    THREE.UnsignedIntType,
  );
}
/** The numbers of a table in a larger one, whose rows are read on end. */
function moved(old: THREE.DataTexture, next: THREE.DataTexture) {
  (next.image.data as Float32Array).set(old.image.data as Float32Array);
  old.dispose();
  next.needsUpdate = true;
  return next;
}
