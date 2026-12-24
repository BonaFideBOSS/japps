// Sends large models to the graphics card in helpings, one per frame, shortly
// before they come into view. Left to the first picture that shows them, all of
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

export class Dock {
  private renderer: THREE.WebGLRenderer;
  /** Large meshes whose time has not come yet. */
  private ashore = new Set<Load>();
  private held = new Set<THREE.Object3D>();
  /** `free` ones only change something on the page. */
  private helpings: { send: () => void; free?: boolean }[] = [];
  private sent = new WeakSet<THREE.DataTexture>();
  private pier = new THREE.Mesh(
    new THREE.BufferGeometry(),
    // Nothing is drawn: three.js sends the numbers of whatever is in the scene.
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  private scene = new THREE.Scene();
  private camera = new THREE.Camera();
  private target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    this.pier.frustumCulled = false;
    this.pier.geometry.boundingSphere = new THREE.Sphere();
    this.scene.add(this.pier);
  }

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
        this.helpings.push({ send: () => this.sendColumns(load, now) });
      [some, bytes] = [[], 0];
    };
    for (const a of columns(load.mesh)) {
      if (bytes + a.array.byteLength > HELPING) flush();
      some.push(a);
      bytes += a.array.byteLength;
    }
    flush();
    for (const picture of load.pictures) this.shipPicture(picture);
    const send = () => {
      this.held.delete(load.holder);
      load.holder.visible = true;
      for (const done of load.done) done();
    };
    this.helpings.push({ send, free: true });
  }

  /** Sends the next helping, if there is one. */
  send() {
    this.helpings.shift()?.send();
    while (this.helpings[0]?.free) this.helpings.shift()?.send();
  }
  get busy() {
    return this.helpings.length > 0;
  }

  private sendColumns({ mesh }: Load, some: THREE.BufferAttribute[]) {
    // Taken down again meanwhile.
    if (!standing(mesh)) return;
    const { renderer, pier } = this;
    const { geometry } = pier;
    some.forEach((a, k) => {
      geometry.setAttribute(`a${k}`, a);
    });
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(before);
    some.forEach((_, k) => {
      geometry.deleteAttribute(`a${k}`);
    });
  }

  /** Rows of a picture go up in bands; the smaller sizes are made at the end. */
  private shipPicture(picture: THREE.DataTexture) {
    if (this.sent.has(picture)) return;
    this.sent.add(picture);
    const { renderer } = this;
    const { width, height } = picture.image;
    const pixels = picture.image.data as Uint8Array;
    const { generateMipmaps } = picture;
    const rows = Math.max(Math.floor(HELPING / (width * 4)), 1);
    const prepare = () => {
      picture.source.dataReady = false;
      renderer.initTexture(picture);
      picture.generateMipmaps = false;
    };
    this.helpings.push({ send: prepare });
    for (let y = 0; y < height; y += rows) {
      const high = Math.min(rows, height - y);
      const last = y + high >= height;
      const send = () => {
        picture.generateMipmaps = last && generateMipmaps;
        const band = new THREE.DataTexture(
          pixels.subarray(y * width * 4, (y + high) * width * 4),
          width,
          high,
        );
        const place = new THREE.Vector2(0, y);
        renderer.copyTextureToTexture(band, picture, null, place);
        // The pixels live on the card now; the page need not keep them.
        if (last) picture.image.data = null;
      };
      this.helpings.push({ send });
    }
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

  dispose() {
    this.ashore.clear();
    this.held.clear();
    this.helpings = [];
    this.pier.geometry.dispose();
    this.pier.material.dispose();
    this.target.dispose();
  }
}

const columns = ({ geometry }: THREE.Mesh) =>
  Object.values(geometry.attributes).filter(
    (a): a is THREE.BufferAttribute => a instanceof THREE.BufferAttribute,
  );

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
