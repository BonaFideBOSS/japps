// Sends the city to the graphics card in helpings, one per frame, before any of it is
// shown: hand-made models shortly before they come into view, and the tiles of the map
// with their streets and paintings. Left to the first picture that shows them, all of
// their megabytes would have to go at once and hold that picture up.
import * as THREE from "three";
import { extent } from "../layers";
import { recipes } from "../shaders";

/** Bytes per frame: well under a millisecond on most computers. */
export const HELPING = 2e6;
/** Anything smaller goes along with the picture that first shows it. */
const LARGE = 4e5;

interface Load {
  mesh: THREE.Mesh;
  /** Hidden until all has arrived: the mesh, or what fades it out. */
  holder: THREE.Object3D;
  lod: THREE.LOD | null;
  centre: THREE.Vector3;
  radius: number;
  pictures: THREE.DataTexture[];
  done: (() => void)[];
}
/** What is sent in one go. */
interface Crate {
  bytes: number;
  /** Pieces of the map go in company, as many as fit into a helping. */
  piece?: THREE.Object3D;
  send?: () => void;
  /** Called once everything up to here is there. */
  done?: () => void;
}
/** Something three.js sends the numbers of, see `land`. */
type Piece = THREE.Mesh | THREE.Points;

export class Dock {
  private renderer: THREE.WebGLRenderer;
  /** Large meshes whose time has not come yet. */
  private ashore = new Set<Load>();
  private held = new Set<THREE.Object3D>();
  private models: Crate[] = [];
  private map: Crate[] = [];
  /** Pieces of the map: false on their way, true once they are there. */
  private pieces = new WeakMap<THREE.Object3D, boolean>();
  private mapFirst = false;
  private sent = new WeakSet<THREE.Texture>();
  private pier = new THREE.Mesh(
    new THREE.BufferGeometry(),
    // Nothing is drawn: three.js sends the numbers of whatever is in the scene.
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  private scene = new THREE.Scene();
  /** Sees all there is, wherever it stands. */
  private camera = new THREE.OrthographicCamera(
    -1e7,
    1e7,
    1e7,
    -1e7,
    -1e7,
    1e7,
  );
  private target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  private blank = new THREE.ShaderMaterial({
    vertexShader: "void main() { gl_Position = vec4(0.); }",
    fragmentShader: "void main() { gl_FragColor = vec4(0.); }",
  });

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    this.pier.geometry.boundingSphere = new THREE.Sphere();
    this.camera.layers.enableAll();
    this.scene.matrixWorldAutoUpdate = false;
    this.scene.overrideMaterial = this.blank;
  }

  // ----- hand-made models -----

  /** Whether a mesh has to stay hidden for a few more frames. */
  holds(object: THREE.Object3D) {
    return this.held.has(object);
  }

  /**
   * Takes charge of a new model whose matrices are up to date. Resolves once
   * all is there that shows at once.
   */
  add(model: THREE.Group, eye: THREE.Vector3, small: number) {
    const urgent: Promise<void>[] = [];
    model.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return;
      const pictures = this.pictures(mesh.material);
      let bytes = 0;
      for (const a of columns(mesh)) bytes += a.array.byteLength;
      for (const t of pictures) bytes += t.image.data?.byteLength ?? 0;
      if (bytes < LARGE) return;
      const { center, radius } = extent(mesh);
      const lod = mesh.parent instanceof THREE.LOD ? mesh.parent : null;
      const load: Load = {
        mesh,
        holder: lod ?? mesh,
        lod,
        centre: lod
          ? new THREE.Vector3().setFromMatrixPosition(lod.matrixWorld)
          : center.clone().applyMatrix4(mesh.matrixWorld),
        radius,
        pictures,
        done: [],
      };
      this.held.add(load.holder);
      load.holder.visible = false;
      this.ashore.add(load);
      if (soon(load, eye, small))
        urgent.push(new Promise((done) => load.done.push(done)));
    });
    this.look(eye, small);
    return Promise.all(urgent);
  }

  /** Queues what will soon be seen from a place. */
  look(eye: THREE.Vector3, small: number) {
    for (const load of this.ashore)
      if (!standing(load.mesh)) {
        this.ashore.delete(load);
        this.held.delete(load.holder);
      } else if (soon(load, eye, small)) {
        this.ashore.delete(load);
        this.ship(load);
      }
  }

  private ship(load: Load) {
    let some: THREE.BufferAttribute[] = [];
    let bytes = 0;
    const flush = () => {
      const now = some;
      if (now.length)
        this.models.push({ bytes, send: () => this.sendColumns(load, now) });
      [some, bytes] = [[], 0];
    };
    for (const a of columns(load.mesh)) {
      if (bytes + a.array.byteLength > HELPING) flush();
      some.push(a);
      bytes += a.array.byteLength;
    }
    flush();
    for (const picture of load.pictures) this.shipPicture(picture, this.models);
    const done = () => {
      this.held.delete(load.holder);
      load.holder.visible = true;
      for (const done of load.done) done();
    };
    this.models.push({ bytes: 0, done });
  }

  private sendColumns({ mesh }: Load, some: THREE.BufferAttribute[]) {
    // Taken down again meanwhile.
    if (!standing(mesh)) return;
    const { geometry } = this.pier;
    some.forEach((a, k) => {
      geometry.setAttribute(`a${k}`, a);
    });
    this.show([this.pier]);
    some.forEach((_, k) => {
      geometry.deleteAttribute(`a${k}`);
    });
  }

  private pictures(material: THREE.Material | THREE.Material[]) {
    const found = new Set<THREE.DataTexture>();
    const look = (value: unknown) => {
      if (value instanceof THREE.DataTexture && !this.sent.has(value))
        found.add(value);
    };
    for (const m of [material].flat()) {
      Object.values(m).forEach(look);
      for (const u of Object.values(recipes.get(m)?.edits.uniforms ?? {}))
        look(u.value);
    }
    return [...found];
  }

  // ----- pieces of the map -----

  /** Whether a piece of the map is on the card. If not, it is sent from now on. */
  has(piece: THREE.Object3D) {
    const there = this.pieces.get(piece);
    if (there === undefined) {
      this.pieces.set(piece, false);
      this.map.push({ bytes: weigh(piece), piece });
    }
    return there === true;
  }

  /** Sends pieces of the map and pictures. Resolves once all of them are there. */
  bring(
    pieces: Iterable<THREE.Object3D>,
    ...pictures: (THREE.Texture | null | undefined)[]
  ) {
    for (const piece of pieces) this.has(piece);
    for (const picture of pictures)
      if (picture) this.shipPicture(picture, this.map);
    return new Promise<void>((done) => this.map.push({ bytes: 0, done }));
  }

  /** Leaves out what is still waiting of something that was taken down. */
  forget(pieces: Iterable<THREE.Object3D>) {
    for (const piece of pieces) this.pieces.delete(piece);
  }

  /**
   * three.js sends all numbers of what it draws, the order of the corners too.
   * Here it draws no triangle of it, in a picture of a single pixel.
   */
  private land(pieces: Piece[]) {
    const before = pieces.map(({ visible, geometry }) => ({
      visible,
      count: geometry.drawRange.count,
    }));
    for (const piece of pieces) {
      piece.visible = true;
      piece.geometry.drawRange.count = 0;
    }
    this.show(pieces);
    pieces.forEach((piece, k) => {
      piece.visible = before[k].visible;
      piece.geometry.drawRange.count = before[k].count;
      this.pieces.set(piece, true);
    });
  }

  // ----- every frame -----

  /**
   * Sends up to so many bytes, in turns of the map and of the models, so that
   * neither waits for all of the other. Counts what others `sent` in this frame
   * and says how many it are now.
   */
  send(most = HELPING, sent = 0) {
    this.mapFirst = !this.mapFirst;
    const { map, models } = this;
    for (const queue of this.mapFirst ? [map, models] : [models, map])
      sent = this.unload(queue, most, sent);
    return sent;
  }
  get busy() {
    return this.map.length + this.models.length > 0;
  }

  private unload(queue: Crate[], most: number, sent: number) {
    const pieces: Piece[] = [];
    const done: (() => void)[] = [];
    while (queue.length && (!sent || sent + queue[0].bytes <= most)) {
      const crate = queue.shift() as Crate;
      if (crate.done) done.push(crate.done);
      if (crate.piece) {
        // Taken down again meanwhile.
        if (!this.pieces.has(crate.piece)) continue;
        pieces.push(crate.piece as Piece);
      }
      try {
        crate.send?.();
      } catch (error) {
        // One broken picture must not keep all others, and whoever waits, for ever.
        console.error("A picture could not be sent", error);
      }
      sent += crate.bytes;
    }
    try {
      if (pieces.length) this.land(pieces);
    } finally {
      for (const call of done) call();
    }
    return sent;
  }

  /** Draws meshes that belong elsewhere into a picture nobody sees. */
  private show(objects: THREE.Object3D[]) {
    const { renderer, scene } = this;
    const before = renderer.getRenderTarget();
    scene.children = objects;
    renderer.setRenderTarget(this.target);
    renderer.render(scene, this.camera);
    renderer.setRenderTarget(before);
    scene.children = [];
  }

  /** Rows of a picture go up in bands; the smaller sizes are made at the end. */
  private shipPicture(picture: THREE.Texture, queue: Crate[]) {
    if (this.sent.has(picture)) return;
    this.sent.add(picture);
    const { renderer } = this;
    const { generateMipmaps, onUpdate } = picture;
    const bands = bandsOf(picture);
    // What it belongs to may be taken down before its turn comes. The page has given
    // its pixels away by then, and three.js would look for them to send it again.
    let gone = false;
    const leave = () => {
      gone = true;
      this.sent.delete(picture);
      picture.removeEventListener("dispose", leave);
    };
    picture.addEventListener("dispose", leave);
    const prepare = () => {
      if (gone) return;
      // Something drew it already, so three.js has sent all of it.
      if (hollow(picture)) return leave();
      // Only makes room for it.
      picture.source.dataReady = false;
      picture.onUpdate = null;
      renderer.initTexture(picture);
      picture.generateMipmaps = false;
    };
    queue.push({ bytes: 0, send: prepare });
    bands.forEach(({ bytes, from, region, y, level }, k) => {
      const last = k === bands.length - 1;
      const send = () => {
        if (gone) return;
        picture.generateMipmaps = last && generateMipmaps;
        const place = new THREE.Vector2(0, y);
        renderer.copyTextureToTexture(from, picture, region, place, 0, level);
        if (!last) return;
        picture.removeEventListener("dispose", leave);
        // The pixels live on the card now; the page need not keep them, nor what is
        // called once that is so, as it may hold on to them.
        if (picture instanceof THREE.DataTexture) picture.image.data = null;
        onUpdate?.(picture);
      };
      queue.push({ bytes, send });
    });
  }

  dispose() {
    this.ashore.clear();
    this.held.clear();
    this.models = [];
    // Whoever waits for a piece of the map may take it down again.
    for (const { done } of this.map.splice(0)) done?.();
    this.pier.geometry.dispose();
    this.pier.material.dispose();
    this.blank.dispose();
    this.target.dispose();
  }
}

const columns = ({ geometry }: THREE.Mesh) =>
  Object.values(geometry.attributes).filter(
    (a): a is THREE.BufferAttribute => a instanceof THREE.BufferAttribute,
  );

/** Bytes of a piece of the map. The shape of things that repeat counts once. */
function weigh(piece: THREE.Object3D) {
  const { geometry } = piece as Piece;
  const parts =
    piece instanceof THREE.InstancedMesh
      ? [piece.instanceMatrix, piece.instanceColor]
      : [...Object.values(geometry.attributes), geometry.index];
  let bytes = 0;
  for (const a of parts)
    if (a instanceof THREE.BufferAttribute) bytes += a.array.byteLength;
  return bytes;
}

/** Whether the page has given the pixels of a packed picture away. */
const hollow = (picture: THREE.Texture) =>
  picture instanceof THREE.CompressedTexture && !picture.mipmaps?.length;

interface Band {
  bytes: number;
  /** A picture that holds these rows, or all of them and which to take. */
  from: THREE.Texture;
  region: THREE.Box2 | null;
  y: number;
  level: number;
}
/** Cuts a picture into bands that fit into a helping each. */
function bandsOf(picture: THREE.Texture): Band[] {
  const bands: Band[] = [];
  if (picture instanceof THREE.CompressedTexture) {
    const { mipmaps, format } = picture;
    mipmaps?.forEach((size, level) => {
      const data = size.data as Uint8Array;
      const { width, height } = size;
      // Four rows at a time are packed together.
      const lines = Math.ceil(height / 4);
      const line = data.byteLength / lines;
      const few = Math.max(Math.floor(HELPING / line), 1);
      for (let k = 0; k < lines; k += few) {
        const some = data.subarray(k * line, (k + few) * line);
        const high = Math.min(few * 4, height - k * 4);
        const levels = [];
        levels[level] = { data: some, width, height: high };
        const from = new THREE.CompressedTexture(levels, width, high, format);
        const { byteLength: bytes } = some;
        bands.push({ bytes, from, region: null, y: k * 4, level });
      }
    });
    return bands;
  }
  const { width, height, data } = picture.image as Partial<ImageData> &
    Pick<ImageData, "width" | "height">;
  const rows = Math.max(Math.floor(HELPING / (width * 4)), 1);
  const whole = data ? null : new THREE.Texture(picture.image);
  for (let y = 0; y < height; y += rows) {
    const high = Math.min(rows, height - y);
    const some = data?.subarray(y * width * 4, (y + high) * width * 4);
    bands.push({
      bytes: high * width * 4,
      from: whole ?? new THREE.DataTexture(some, width, high),
      region: whole && new THREE.Box2(...corners(0, y, width, y + high)),
      y,
      level: 0,
    });
  }
  return bands;
}
const corners = (x0: number, y0: number, x1: number, y1: number) =>
  [new THREE.Vector2(x0, y0), new THREE.Vector2(x1, y1)] as const;

/** Whether a mesh is part of the city, and not of something taken down. */
function standing(object: THREE.Object3D) {
  let top = object;
  while (top.parent) top = top.parent;
  return top instanceof THREE.Scene;
}

/** Whether a mesh is in sight, or will be in a moment; see `plan` in world.ts. */
function soon(
  { lod, centre, radius }: Load,
  eye: THREE.Vector3,
  small: number,
) {
  const d = centre.distanceTo(eye);
  return lod
    ? d < (lod.levels[1]?.distance ?? Number.POSITIVE_INFINITY) * 1.1 + 60
    : radius > d * small * 0.8;
}
