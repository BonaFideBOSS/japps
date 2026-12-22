// Streams the city around the camera and draws it.
import * as THREE from "three";
import { FreeCamera } from "./controls";
import { deckHeight, decks } from "./decks";
import { bakeDetail } from "./detail";
import {
  buildFoliage,
  EDGING,
  type Foliage,
  leafRange,
  PLANTS,
  type Plant,
  setPlantTime,
  wind,
} from "./foliage";
import { fetchPacked } from "./format";
import type { Fitout, MeshData, TileData } from "./geometry";
import { BLOCK, heightAt, type MapIndex, STEP, TILE, toLatLon } from "./grid";
import { SURFACE } from "./ground-paint";
import { type Label, LabelLayer } from "./labels";
import {
  buildLandmarks,
  coat,
  raiseLandmark,
  setLandmarkNight,
} from "./landmarks";
import {
  buildingMaterial,
  fitRange,
  type GroundUniforms,
  groundMaterial,
  horizonMaterial,
  lidMaterial,
  railMaterial,
  roadMaterial,
  skylineMaterial,
  skyMaterial,
} from "./materials";
import { NearGround } from "./near-ground";
import { outdoorGeometries } from "./outdoor";
import { landmarks, type Pose } from "./places";
import { lampGeometries, mosqueGeometries, propGeometries } from "./props";
import {
  FINE,
  groundMesh,
  type ReliefMesh,
  reliefAt,
  rim,
  strengthAt,
} from "./relief";
import { haze, noiseTexture, patch, shared, waveTexture } from "./shaders";
import { SignLayer } from "./signs";
import {
  mirrored,
  nearestInland,
  StillWater,
  waterInView,
} from "./still-water";
import { CHUNK, lampCold, lampHeads, lampPools } from "./street";
import { letteringMaterial, streetMaterial } from "./street-material";
import type {
  BlockResult,
  Request,
  Response,
  StreetResult,
  TileResult,
} from "./worker";

export type TimeOfDay = "day" | "sunset" | "night";

export interface Status {
  /** 0 to 1 while the surroundings load. */
  loaded: number;
  street: string;
  district: string;
  lat: number;
  lon: number;
  pose: Pose;
  error: string | null;
}

const BASE = "/dubai";
const GROVE = 250;
const NOWHERE = new THREE.Sphere();
/** Squares that get real balconies, canopies and signs; PLOT in fitout.ts. */
const PLOT = 250;

interface Quality {
  blockRadius: number;
  tileRadius: number;
  paint: number;
  shadow: number;
  pixelRatio: number;
  trees: number;
  /** Distance up to which plants show every leaf. */
  leaves: number;
  /** Distance up to which kerbs and street furniture are shown. */
  streets: number;
  /** Distance up to which facades have real balconies and signs. */
  fit: number;
}

function pickQuality(): Quality {
  const small =
    window.matchMedia("(pointer: coarse)").matches ||
    (navigator.hardwareConcurrency ?? 8) <= 4;
  return small
    ? {
        blockRadius: 12000,
        tileRadius: 1500,
        paint: 1024,
        shadow: 1024,
        pixelRatio: Math.min(devicePixelRatio, 1.5),
        trees: 0.5,
        leaves: 90,
        streets: 140,
        fit: 110,
      }
    : {
        blockRadius: 21000,
        tileRadius: 2700,
        paint: 2048,
        shadow: 2048,
        pixelRatio: Math.min(devicePixelRatio, 1.5),
        trees: 1,
        leaves: 170,
        streets: 220,
        fit: 200,
      };
}

const suns: Record<
  TimeOfDay,
  {
    elevation: number;
    azimuth: number;
    sun: string;
    power: number;
    sky: string;
    horizon: string;
    ambient: number;
    /** Light thrown back up by sand, walls and paving. */
    bounce: string;
    night: number;
    exposure: number;
  }
> = {
  day: {
    elevation: 41,
    azimuth: 222,
    sun: "#fff6ea",
    power: 4.3,
    sky: "#4a80bd",
    horizon: "#d3dadd",
    ambient: 1.35,
    bounce: "#b9ab98",
    night: 0,
    exposure: 1.1,
  },
  sunset: {
    elevation: 7,
    azimuth: 248,
    sun: "#ffa05a",
    power: 3.3,
    sky: "#4a6796",
    horizon: "#e6b594",
    ambient: 1.15,
    bounce: "#a98570",
    night: 0.3,
    exposure: 1.05,
  },
  night: {
    elevation: 38,
    azimuth: 140,
    sun: "#9fb0d0",
    power: 0.07,
    sky: "#04070e",
    horizon: "#0a0a0d",
    ambient: 0.2,
    bounce: "#a86a30",
    night: 1,
    exposure: 1.5,
  },
};

interface GroundTile {
  mesh: THREE.Mesh;
  fine: THREE.BufferGeometry;
  coarse: THREE.BufferGeometry;
  /** Sculpted dunes or rock, fetched when the camera comes near. */
  dense: THREE.BufferGeometry | "loading" | null;
  sculpted: boolean;
  uniforms: GroundUniforms;
}
interface Block {
  heights: Float32Array;
  relief: Int8Array | null;
  group: THREE.Group;
  tiles: Map<string, GroundTile>;
  textures: THREE.Texture[];
}
/** Plants of one kind in a 250 m square; the detailed mesh exists only nearby. */
interface Grove {
  mesh: THREE.InstancedMesh | null;
  plant: Plant;
  x: number;
  z: number;
  /** Offsets into the tile's plant list. */
  list: number[];
  source: Float32Array;
}
/** Kerbs, signs and furniture of a 250 m square near the camera. */
interface Street {
  mesh: THREE.Mesh | null;
  text: THREE.Mesh | null;
}
/** Street-level detail of one square: null while it is being built. */
type Plot = THREE.Group | null;
interface Tile {
  streets: Map<number, Street | "loading">;
  group: THREE.Group;
  plots: Map<number, Plot>;
  groves: Grove[];
  near: THREE.Object3D[];
  /** Small things on roofs. */
  /** Small parts, shown up to `reach` metres, further from high up. */
  close: { mesh: THREE.Mesh; reach: number; rise: number }[];
  data: TileData;
  paint: THREE.Texture | null;
  surface: THREE.Texture | null;
  labels: Label[];
}

export class World {
  camera = new THREE.PerspectiveCamera(58, 1, 0.5, 90000);
  controls: FreeCamera;
  quality = pickQuality();
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private sun = new THREE.DirectionalLight();
  /** Casts the wide shadow cascade; adds no light of its own. */
  private wide = new THREE.DirectionalLight("#fff", 0);
  private fill = new THREE.HemisphereLight();
  private sky: THREE.Mesh;
  private environment: THREE.WebGLRenderTarget | null = null;
  private fog = new THREE.FogExp2("#dcd6c8", 4e-5);
  private workers: Worker[] = [];
  private jobs = new Map<
    number,
    { done: (r: Response & { ok: true }) => void; fail: (e: Error) => void }
  >();
  private jobId = 0;
  private busy = 0;
  private arrived: Response[] = [];
  private blocks = new Map<string, Block | "loading" | "failed">();
  private tiles = new Map<string, Tile | "loading" | "failed">();
  private skyline = new Map<
    string,
    {
      mesh: THREE.Mesh;
      tops: Uint16Array;
      geometry: THREE.InstancedBufferGeometry;
    }
  >();
  private blockKinds = new Map<string, "land" | "sea" | "mixed">();
  private tileKeys = new Set<string>();
  private roadKeys = new Set<string>();
  /** Radius within which the detailed roads replace the coarse ones. */
  private clear = { value: 0 };
  private materials = {
    building: buildingMaterial(),
    structure: buildingMaterial(THREE.DoubleSide),
    skyline: skylineMaterial(),
    road: roadMaterial(),
    /** The same surface for the coarse roads of the far view. */
    farRoad: roadMaterial(this.clear),
    street: streetMaterial(),
    pool: new THREE.MeshBasicMaterial({
      map: glowTexture(),
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: 0,
      polygonOffsetUnits: -40,
      fog: false,
    }),
    /** Light of the shops on the pavement. */
    spill: new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 0,
      polygonOffsetUnits: -40,
      fog: false,
    }),
    lid: lidMaterial(),
    rail: railMaterial(),
    prop: patch(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
      "dubai-prop",
    ),
    solar: patch(
      new THREE.MeshStandardMaterial({
        color: "#1c2c49",
        roughness: 0.18,
        metalness: 0.4,
        side: THREE.DoubleSide,
      }),
      "dubai-solar",
    ),
    lamp: new THREE.PointsMaterial({
      vertexColors: true,
      size: 9,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      map: glowTexture(),
    }),
  };
  private foliage: Foliage;
  private detail: THREE.WebGLRenderTarget;
  private nearGround: NearGround;
  private props = { ...propGeometries(), ...outdoorGeometries() };
  private lamps = lampGeometries();
  private pool = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private streetKeys: Set<string>;
  private signs: SignLayer;
  private mosque = mosqueGeometries();
  private panel = new THREE.BoxGeometry(1, 0.06, 1);
  private landmarks: THREE.Group[];
  private raising = true;
  private raised = 0;
  private labelLayer: LabelLayer;
  private timer = 0;
  private lastFrame = 0;
  private sincePlan = 1;
  private sinceStatus = 1;
  private groundY = 0;
  private disposed = false;
  private error: string | null = null;
  private observer: ResizeObserver;
  private watcher: IntersectionObserver;
  private farLabels: Label[];
  private night = 0;
  private mirrors: THREE.MeshStandardMaterial[] = [];
  /** Shadow cascades that no longer match the city. */
  private shadowsStale = [true, true];
  private shadowKeys = ["", ""];
  private sunDirection = new THREE.Vector3(0, 1, 0);

  static async create(
    canvas: HTMLCanvasElement,
    overlay: HTMLCanvasElement,
    index: MapIndex,
    pose: Pose,
    onStatus: (status: Status) => void,
  ) {
    const world = new World(canvas, overlay, index, pose, onStatus);
    await world.warmUp();
    return world;
  }

  private constructor(
    private canvas: HTMLCanvasElement,
    overlay: HTMLCanvasElement,
    private index: MapIndex,
    pose: Pose,
    private onStatus: (status: Status) => void,
  ) {
    shared.uNoise.value = noiseTexture();
    shared.uWaves.value = waveTexture();
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      stencil: true,
      powerPreference: "high-performance",
    });
    this.detail = bakeDetail(
      this.renderer,
      window.matchMedia("(pointer: coarse)").matches ? 512 : 1024,
    );
    this.foliage = buildFoliage(this.renderer);
    leafRange.value = this.quality.leaves;
    wind.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 1;
    this.nearGround = new NearGround(wind);
    this.scene.add(this.nearGround.group);
    fitRange.value = this.quality.fit;
    this.signs = new SignLayer(this.renderer);
    this.scene.add(this.signs.mesh);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setPixelRatio(this.quality.pixelRatio);
    this.controls = new FreeCamera(canvas, pose);
    this.labelLayer = new LabelLayer(overlay);
    this.scene.fog = this.fog;

    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(10, 48, 24),
      skyMaterial(),
    );
    this.sky.frustumCulled = false;
    // Last of the solid things, so hidden sky costs nothing.
    this.sky.renderOrder = 100;
    this.scene.add(this.sky, this.sun, this.sun.target);
    this.scene.add(this.wide, this.wide.target, this.fill);
    for (const o of [this.sky, this.sun, this.wide, this.fill]) mirrored(o);
    for (const light of [this.sun, this.wide]) {
      light.castShadow = true;
      light.shadow.mapSize.setScalar(this.quality.shadow);
      light.shadow.bias = -0.0003;
      // The city stands still, so shadows are only redrawn after moving.
      light.shadow.autoUpdate = false;
    }

    for (const [i, j, kind] of index.blocks)
      this.blockKinds.set(`${i}_${j}`, kind);
    for (const [i, j] of index.tiles) this.tileKeys.add(`${i}_${j}`);
    for (const [i, j] of index.roads) this.roadKeys.add(`${i}_${j}`);
    this.streetKeys = new Set(index.streets);
    this.landmarks = buildLandmarks(
      index.footprints,
      this.materials.structure,
      [index.x0, index.z0],
    );
    this.scene.add(...this.landmarks);
    this.mirrors.push(coat());
    const known = new Set(landmarks.map((l) => l.name));
    this.farLabels = [
      ...landmarks.slice(0, -1).map((l) => ({
        x: l.x,
        y: l.height + 12,
        z: l.z,
        text: l.name,
        kind: "landmark" as const,
        weight: 5,
      })),
      ...[...index.districts]
        .sort((a, b) => b[3] - a[3])
        .filter(([name]) => !known.has(name) && known.add(name))
        .map(([text, x, y, size]) => ({
          x,
          y: 20,
          z: -y,
          text,
          kind: "district" as const,
          weight: size,
        })),
    ];
    this.addHorizon();
    for (let i = 0; i < 2; i++) {
      const worker = new Worker(new URL("./worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onmessage = this.receive;
      worker.onerror = () => this.fail("The map could not be prepared.");
      this.workers.push(worker);
    }
    void this.loadSkyline();
    this.setTime("day");
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    // Scrolled out of view, the city stops drawing altogether.
    this.watcher = new IntersectionObserver(([entry]) => {
      this.onScreen = entry.isIntersecting;
    });
    this.watcher.observe(canvas);
    canvas.addEventListener("webglcontextlost", this.contextLost);
    this.resize();
  }

  /**
   * Compile every shader in the background first. Left to the first frame that
   * needs them, each would freeze the page for a moment.
   */
  private async warmUp() {
    const room = new THREE.Scene();
    const blank = (names: Record<string, number>) => {
      const g = new THREE.BufferGeometry();
      for (const [name, size] of Object.entries({ position: 3, ...names }))
        g.setAttribute(
          name,
          new THREE.BufferAttribute(new Float32Array(size * 3), size),
        );
      return g;
    };
    const show = (g: THREE.BufferGeometry, m: THREE.Material, many = false) => {
      const mesh = many
        ? new THREE.InstancedMesh(g, m, 1)
        : new THREE.Mesh(g, m);
      mesh.receiveShadow = true;
      room.add(mesh);
      return mesh;
    };
    const wall = blank({ normal: 4, aWall: 4, aColor: 4, aLook: 4, aFit: 4 });
    const ground = groundMaterial({
      uPhoto: { value: null },
      uShore: { value: null },
      uPaint: { value: null },
      uWet: { value: 0 },
      uHasPaint: { value: 0 },
      uSurface: { value: null },
      uCorner: { value: new THREE.Vector4() },
    });
    const m = this.materials;
    const cube = new THREE.BoxGeometry(1, 1, 1);
    show(wall, m.building);
    show(wall, m.structure);
    show(cube, m.skyline).receiveShadow = false;
    const lane = blank({ normal: 3, aRoad: 3, aTrim: 2, aCode: 4 });
    show(lane, m.road);
    show(lane, m.farRoad);
    const furniture = blank({ normal: 4, aMat: 4, aUv: 2 });
    show(furniture, m.street);
    show(this.lamps[0], m.street, true);
    show(this.pool, m.pool, true).receiveShadow = false;
    const letters = letteringMaterial(new THREE.Texture());
    show(furniture, letters);
    show(blank({ normal: 4, aRelief: 1 }), ground);
    show(this.mosque.dome, m.prop, true).receiveShadow = false;
    show(this.panel, m.solar, true).receiveShadow = false;
    const far = show(this.foliage.far, this.foliage.farMaterial, true);
    (far as THREE.InstancedMesh).instanceColor =
      new THREE.InstancedBufferAttribute(new Float32Array(3), 3);
    show(this.foliage.edging.hedge, this.foliage.edgingMaterial, true);
    show(this.foliage.near.tree, this.foliage.nearMaterial, true);
    show(wall, m.rail);
    show(wall, m.lid).receiveShadow = false;
    try {
      await this.renderer.compileAsync(room, this.camera, this.scene);
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
      // Compiling on first use still works, only less smoothly.
    }
    ground.dispose();
    letters.dispose();
    lane.dispose();
    furniture.dispose();
    cube.dispose();
    wall.dispose();
    if (this.disposed) return;
    this.renderer.setAnimationLoop(this.frame);
  }

  private contextLost = (event: Event) => {
    event.preventDefault();
    this.fail("The graphics context was lost. Reload the page to continue.");
  };

  private fail(message: string) {
    this.error = message;
    this.sinceStatus = 1;
  }

  private receive = ({ data }: MessageEvent<Response>) => {
    this.arrived.push(data);
  };

  /** Shows a new landmark once the browser has prepared its materials. */
  private present(mark: THREE.Group) {
    mark.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.material === this.materials.structure)
        return;
      if (!this.mirrors.includes(o.material)) this.mirrors.push(o.material);
      o.material.envMap = this.environment?.texture ?? null;
      o.material.envMapIntensity = this.night === 1 ? 0.3 : 0.6;
    });
    setLandmarkNight([mark], this.night);
    mark.visible = false;
    void this.renderer
      .compileAsync(mark, this.camera, this.scene)
      .finally(() => {
        mark.visible = true;
        this.shadowsStale = [true, true];
      });
  }

  /** Hand over at most one finished piece per frame, so none feels heavy. */
  private unpack() {
    const data = this.arrived.shift();
    if (!data) {
      // Quiet frames each add one hand-made landmark, the nearest first.
      if (this.raising) {
        const { x, z } = this.controls.pose;
        const mark = raiseLandmark(this.landmarks, x, z);
        this.raising = mark !== null;
        if (mark) {
          mirrored(mark);
          this.raised++;
        }
        if (mark) this.present(mark);
      }
      return;
    }
    const job = this.jobs.get(data.id);
    this.jobs.delete(data.id);
    this.busy--;
    if (data.ok) job?.done(data);
    else job?.fail(new Error(data.error));
    this.sincePlan = 1;
  }

  private ask<T>(request: Omit<Request, "id" | "base">, worker: number) {
    const id = ++this.jobId;
    this.busy++;
    return new Promise<T>((done, fail) => {
      this.jobs.set(id, { done: (r) => done(r.result as T), fail });
      this.workers[worker % this.workers.length].postMessage({
        ...request,
        id,
        base: location.origin + BASE,
      } satisfies Request);
    });
  }

  // ----- scenery that is always present -----

  private addHorizon() {
    const { nx, ny, x0, z0 } = this.index;
    const texture = new THREE.TextureLoader().load(`${BASE}/overview.webp`);
    texture.anisotropy = 4;
    // The picture's edge pixels stretch outwards to meet the horizon.
    const reach = 5;
    // Many small squares: two triangles hundreds of kilometres long lose so much
    // precision that they flicker through the ground next to the camera.
    const geometry = new THREE.PlaneGeometry(nx * BLOCK, ny * BLOCK, 80, 60);
    const uv = geometry.getAttribute("uv");
    for (let k = 0; k < uv.count; k++)
      uv.setXY(
        k,
        (uv.getX(k) - 0.5) * reach + 0.5,
        (uv.getY(k) - 0.5) * reach + 0.5,
      );
    geometry.scale(reach, reach, 1).rotateX(-Math.PI / 2);
    const plane = new THREE.Mesh(geometry, horizonMaterial(texture));
    plane.position.set(x0 + (nx * BLOCK) / 2, -14, z0 + (ny * BLOCK) / 2);
    // So large a plane has too coarse a depth near the camera and would cover
    // the streets, so it is drawn last, only where nothing else has been.
    plane.renderOrder = 101;
    plane.material.depthWrite = false;
    plane.onBeforeRender = () => this.renderer.getContext().depthRange(1, 1);
    plane.onAfterRender = () => this.renderer.getContext().depthRange(0, 1);
    this.scene.add(plane);
  }

  private async loadSkyline() {
    try {
      const { meta, arrays } = await fetchPacked(`${BASE}/city.bin`);
      if (this.disposed) return;
      const { xy, wd, zh, r, s, c } = arrays;
      const total = r.length;
      // A box without its bottom, one unit tall.
      const unit = new THREE.BoxGeometry(2, 1, 2).translate(0, 0.5, 0);
      unit.setIndex(
        Array.from(unit.index?.array ?? []).filter((_, i) => i < 18 || i >= 24),
      );
      let from = 0;
      let batch = 0;
      for (const [i, j, count] of meta.tiles as number[][]) {
        // Hand the page back every few thousand buildings.
        batch += count;
        if (batch > 12000) {
          batch = 0;
          await new Promise((done) => setTimeout(done));
          if (this.disposed) return;
        }
        const box = new Float32Array(count * 4);
        const lift = new Float32Array(count * 4);
        const color = new Uint8Array(count * 4);
        const tops = new Uint16Array(count);
        let high = 0;
        for (let k = 0; k < count; k++) {
          const q = from + k;
          box.set(
            [xy[q] / 10, xy[total + q] / 10, wd[q] / 10, wd[total + q] / 10],
            k * 4,
          );
          lift.set(
            [zh[q] / 10, zh[total + q] / 10, (r[q] / 255) * Math.PI, 3],
            k * 4,
          );
          color.set([c[q], c[total + q], c[total * 2 + q], s[q]], k * 4);
          tops[k] = zh[total + q] / 10;
          high = Math.max(high, tops[k]);
        }
        from += count;
        const geometry = new THREE.InstancedBufferGeometry();
        geometry.setAttribute("position", unit.getAttribute("position"));
        geometry.setAttribute("normal", unit.getAttribute("normal"));
        geometry.setIndex(unit.index);
        geometry.setAttribute(
          "aBox",
          new THREE.InstancedBufferAttribute(box, 4),
        );
        geometry.setAttribute(
          "aLift",
          new THREE.InstancedBufferAttribute(lift, 4),
        );
        geometry.setAttribute(
          "aColor",
          new THREE.InstancedBufferAttribute(color, 4, true),
        );
        geometry.instanceCount = count;
        geometry.boundingSphere = new THREE.Sphere(
          new THREE.Vector3(0, high / 2, 0),
          1700 + high,
        );
        const mesh = new THREE.Mesh(geometry, this.materials.skyline);
        const [x, z] = this.tileCentre(i, j);
        mesh.position.set(x, 0, z);
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        this.scene.add(mesh);
        // The detailed version may have arrived first.
        mesh.visible = typeof this.tiles.get(`${i}_${j}`) !== "object";
        this.skyline.set(`${i}_${j}`, { mesh, tops, geometry });
        const block = this.blocks.get(`${i >> 2}_${j >> 2}`);
        if (typeof block === "object") this.settleSkyline(i, j, block.heights);
      }
      this.sincePlan = 1;
    } catch {
      this.fail("Part of the map did not load. Check your connection.");
    }
  }

  /** Put the simple buildings of a tile on the real terrain. */
  private settleSkyline(i: number, j: number, heights: Float32Array) {
    const entry = this.skyline.get(`${i}_${j}`);
    if (!entry) return;
    const box = entry.geometry.getAttribute("aBox");
    const lift = entry.geometry.getAttribute("aLift");
    let low = Infinity;
    let high = 0;
    for (let k = 0; k < box.count; k++) {
      const y = heightAt(
        heights,
        box.getX(k) + (i % 4) * TILE + TILE / 2,
        box.getY(k) + (j % 4) * TILE + TILE / 2,
      );
      lift.setW(k, y);
      low = Math.min(low, y);
      high = Math.max(high, y + entry.tops[k]);
    }
    lift.needsUpdate = true;
    entry.geometry.boundingSphere?.center.setY((low + high) / 2);
  }

  private tileCentre(i: number, j: number): [number, number] {
    return [this.index.x0 + (i + 0.5) * TILE, this.index.z0 + (j + 0.5) * TILE];
  }

  // ----- streaming -----

  private texture(image: ImageBitmap, color: boolean) {
    const texture = new THREE.Texture(image);
    // The ground shader decodes sRGB itself, so blending stays predictable.
    texture.colorSpace = THREE.NoColorSpace;
    texture.flipY = false;
    texture.anisotropy = color ? 8 : 2;
    if (!color) {
      texture.format = THREE.RedFormat;
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
    }
    texture.needsUpdate = true;
    texture.onUpdate = () => image.close();
    return texture;
  }

  private addBlock(key: string, result: BlockResult) {
    const [bi, bj] = key.split("_").map(Number);
    const { heights, relief } = result;
    const photo = this.texture(result.photo, true);
    const water = result.water && this.texture(result.water, false);
    const kind = this.blockKinds.get(key);
    const group = new THREE.Group();
    group.position.set(
      this.index.x0 + bi * BLOCK,
      0,
      this.index.z0 + bj * BLOCK,
    );
    const tiles = new Map<string, GroundTile>();
    for (let tj = 0; tj < 4; tj++)
      for (let ti = 0; ti < 4; ti++) {
        const [i, j] = [bi * 4 + ti, bj * 4 + tj];
        const { fine, coarse } = groundGeometry(
          groundMesh(heights, relief, i, j, STEP),
          STEP,
        );
        const uniforms: GroundUniforms = {
          uPhoto: { value: photo },
          uShore: { value: water },
          uPaint: { value: null },
          uWet: { value: kind === "mixed" ? 2 : kind === "sea" ? 1 : 0 },
          uSurface: { value: null },
          uHasPaint: { value: 0 },
          uCorner: {
            value: new THREE.Vector4(
              ti * TILE,
              tj * TILE,
              bi * BLOCK,
              bj * BLOCK,
            ),
          },
        };
        const mesh = new THREE.Mesh(coarse, groundMaterial(uniforms));
        mesh.receiveShadow = true;
        group.add(mesh);
        tiles.set(`${i}_${j}`, {
          mesh,
          fine,
          coarse,
          dense: null,
          sculpted: isSculpted(relief, ti, tj),
          uniforms,
        });
      }
    if (result.roads) {
      const roads = new THREE.Mesh(
        toGeometry(result.roads),
        this.materials.farRoad,
      );
      roads.position.set(BLOCK / 2, 0, BLOCK / 2);
      group.add(roads);
    }
    this.scene.add(group);
    this.blocks.set(key, {
      heights,
      relief,
      group,
      tiles,
      textures: water ? [photo, water] : [photo],
    });
    for (let tj = 0; tj < 4; tj++)
      for (let ti = 0; ti < 4; ti++)
        this.settleSkyline(bi * 4 + ti, bj * 4 + tj, heights);
    for (const mark of this.landmarks) {
      const { lift } = mark.userData;
      const { x, z } = mark.position;
      const y = lift ? this.bareTerrain(x, z) : this.terrain(x, z);
      if (y !== null) mark.position.y = y + (lift ?? 0);
    }
  }

  private removeBlock(key: string, block: Block) {
    this.scene.remove(block.group);
    for (const t of block.tiles.values()) {
      // The index buffers are shared by every tile and must survive.
      t.fine.setIndex(null).dispose();
      t.coarse.setIndex(null).dispose();
      if (t.dense instanceof THREE.BufferGeometry)
        t.dense.setIndex(null).dispose();
      (t.mesh.material as THREE.Material).dispose();
    }
    for (const child of block.group.children)
      if (
        child instanceof THREE.Mesh &&
        child.material === this.materials.farRoad
      )
        child.geometry.dispose();
    for (const t of block.textures) t.dispose();
    this.blocks.delete(key);
  }

  private addTile(key: string, { tile, paint, surface }: TileResult) {
    const [i, j] = key.split("_").map(Number);
    const [x, z] = this.tileCentre(i, j);
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const near: THREE.Object3D[] = [];
    const close: Tile["close"] = [];
    const add = (
      data: MeshData | null,
      material: THREE.Material,
      cast = true,
    ) => {
      if (!data) return null;
      const mesh = new THREE.Mesh(toGeometry(data), material);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    add(tile.buildings, this.materials.building);
    for (const data of tile.structures) add(data, this.materials.street);
    for (const data of tile.trims) {
      const mesh = add(data, this.materials.street);
      mesh?.geometry.computeBoundingSphere();
      if (mesh) close.push({ mesh, reach: 260, rise: 0 });
    }
    for (const data of tile.tops) {
      const tops = add(data, this.materials.building, false);
      tops?.geometry.computeBoundingSphere();
      if (tops) close.push({ mesh: tops, reach: 150, rise: 5 });
    }
    this.signs.add(key, x, z, tile);
    add(tile.walls, this.materials.structure);
    add(tile.roads, this.materials.road, false);
    const lids = add(tile.lids, this.materials.lid, false);
    if (lids) {
      lids.renderOrder = -50;
      lids.receiveShadow = false;
    }
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const at = new THREE.Vector3();
    const size = new THREE.Vector3();
    const instance = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      count: number,
      place: (k: number) => void,
    ) => {
      if (!count) return null;
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      for (let k = 0; k < count; k++) {
        place(k);
        mesh.setMatrixAt(k, matrix.compose(at, turn, size));
      }
      mesh.computeBoundingSphere();
      mesh.castShadow = true;
      group.add(mesh);
      return mesh;
    };
    const groves: Grove[] = [];
    // Every stand-in of the tile goes into one mesh.
    const stand: [Float32Array, number, number][] = [];
    PLANTS.forEach(([kind, plant], slot) => {
      const p = tile.points[kind];
      if (!p) return;
      const cells = new Map<number, number[]>();
      for (let k = 0; k < (p.length / 5) * this.quality.trees; k++) {
        // Thin evenly rather than by district.
        const q = Math.floor(k / this.quality.trees) * 5;
        const u = Math.floor((p[q] + TILE / 2) / GROVE);
        const v = Math.floor((p[q + 2] + TILE / 2) / GROVE);
        const cell = cells.get(v * 16 + u);
        if (cell) cell.push(q);
        else cells.set(v * 16 + u, [q]);
        stand.push([p, q, slot]);
      }
      for (const [cell, list] of cells)
        groves.push({
          mesh: null,
          plant,
          list,
          source: p,
          x: x - TILE / 2 + ((cell % 16) + 0.5) * GROVE,
          z: z - TILE / 2 + (Math.floor(cell / 16) + 0.5) * GROVE,
        });
    });
    const plants = instance(
      this.foliage.far,
      this.foliage.farMaterial,
      stand.length,
      (k) => {
        const [p, q] = stand[k];
        at.fromArray(p, q);
        turn.setFromAxisAngle(up, p[q + 3]);
        size.setScalar(p[q + 4]);
      },
    );
    if (plants) {
      const slots = new Float32Array(stand.length * 3);
      stand.forEach(([, , slot], k) => {
        slots[k * 3] = slot;
      });
      plants.instanceColor = new THREE.InstancedBufferAttribute(slots, 3);
      plants.customDepthMaterial = this.foliage.shadowMaterial;
      plants.receiveShadow = true;
      // The quads grow to the size of each plant in the shader.
      if (plants.boundingSphere) plants.boundingSphere.radius += 14;
    }
    for (const [kind, name] of EDGING) {
      const p = tile.points[kind];
      const row = instance(
        this.foliage.edging[name],
        this.foliage.edgingMaterial,
        (p?.length ?? 0) / 5,
        (k) => {
          at.fromArray(p, k * 5);
          turn.setFromAxisAngle(up, p[k * 5 + 3]);
          size.set(1, p[k * 5 + 4], p[k * 5 + 4]);
        },
      );
      if (!row) continue;
      row.receiveShadow = true;
      row.castShadow = name === "hedge";
      near.push(row);
    }
    for (const [kind, p] of Object.entries(tile.points)) {
      const geometry = this.props[Number(kind)];
      if (!geometry) continue;
      const mesh = instance(
        geometry,
        this.materials.prop,
        p.length / 5,
        (k) => {
          at.fromArray(p, k * 5);
          turn.setFromAxisAngle(up, p[k * 5 + 3]);
          size.setScalar(p[k * 5 + 4]);
        },
      );
      if (mesh && Number(kind) !== 4 && Number(kind) !== 6) near.push(mesh);
    }
    this.addLamps(tile.lamps, group, near, instance, at, turn, size);
    for (const [part, p] of [
      [this.mosque.dome, tile.domes],
      [this.mosque.minaret, tile.minarets],
    ] as const)
      instance(part, this.materials.prop, p.length / 5, (k) => {
        at.fromArray(p, k * 5);
        turn.setFromAxisAngle(up, p[k * 5 + 3]);
        size.setScalar(p[k * 5 + 4]);
      });
    const s = tile.solar;
    const tilt = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(1, 0, 0),
      0.38,
    );
    const lay = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 0, 1),
      -0.38,
    );
    instance(this.panel, this.materials.solar, s.length / 6, (k) => {
      at.set(s[k * 6], s[k * 6 + 1] + 1.5, s[k * 6 + 2]);
      const [w, d] = [s[k * 6 + 3], s[k * 6 + 4]];
      turn.setFromAxisAngle(up, s[k * 6 + 5]).multiply(w > d ? tilt : lay);
      size.set(w, 1, d);
    });
    group.traverse((o) => {
      o.matrixAutoUpdate = false;
      o.updateMatrix();
    });
    this.scene.add(group);

    const l = tile.labels;
    const all: Label[] = tile.names.map((text, k) => ({
      x: x + l[k * 5],
      y: l[k * 5 + 1] + 7,
      z: z + l[k * 5 + 2],
      text,
      kind: "place",
      weight: l[k * 5 + 4] / 100 + (l[k * 5 + 3] === 9 ? 0.6 : 0),
    }));
    // Only the names of buildings and stations float over the city. Shops stay
    // searchable and show their name on the shopfront.
    const labels = all.filter(
      (_, k) => l[k * 5 + 3] === 9 || l[k * 5 + 3] === 7,
    );
    const texture = paint && this.texture(paint, true);
    const cover = surface && new THREE.DataTexture(surface, SURFACE, SURFACE);
    if (cover) {
      cover.magFilter = THREE.LinearFilter;
      cover.minFilter = THREE.LinearMipmapLinearFilter;
      cover.generateMipmaps = true;
      cover.anisotropy = 4;
      cover.needsUpdate = true;
    }
    this.tiles.set(key, {
      group,
      streets: new Map(),
      plots: new Map(),
      groves,
      near,
      close,
      data: tile,
      paint: texture,
      surface: cover,
      labels,
    });
    this.applyPaint(key, texture, cover);
    for (const o of group.children)
      if (o instanceof THREE.Mesh && o.material === this.materials.building)
        mirrored(o);
    const far = this.skyline.get(key);
    if (far) far.mesh.visible = false;
    this.shadowsStale = [true, true];
  }

  /** Street lights of a tile: slim poles, their glow and light on the road. */
  private addLamps(
    lamps: Float32Array,
    group: THREE.Group,
    near: THREE.Object3D[],
    instance: (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      count: number,
      place: (k: number) => void,
    ) => THREE.InstancedMesh | null,
    at: THREE.Vector3,
    turn: THREE.Quaternion,
    size: THREE.Vector3,
  ) {
    const up = new THREE.Vector3(0, 1, 0);
    const kinds: number[][] = lampHeads.map(() => []);
    for (let k = 0; k < lamps.length; k += 5) kinds[lamps[k + 4]].push(k);
    const glow: number[] = [];
    const pools: number[] = [];
    const tint: number[] = [];
    const amber = new THREE.Color("#ffa94a");
    const white = new THREE.Color("#e4ecff");
    kinds.forEach((list, kind) => {
      const mesh = instance(
        this.lamps[kind],
        this.materials.street,
        list.length,
        (n) => {
          at.fromArray(lamps, list[n]);
          turn.setFromAxisAngle(up, lamps[list[n] + 3]);
          size.setScalar(1);
        },
      );
      if (mesh) near.push(mesh);
      for (const k of list) {
        const [s, c] = [Math.sin(lamps[k + 3]), Math.cos(lamps[k + 3])];
        const cold = lampCold.includes(kind);
        for (const [y, z, x = 0] of lampHeads[kind]) {
          glow.push(
            lamps[k] + s * z + c * x,
            lamps[k + 1] + y,
            lamps[k + 2] + c * z - s * x,
          );
          tint.push(...(cold ? white : amber));
        }
        const [wide, reach] = lampPools[kind];
        pools.push(
          lamps[k] + s * reach,
          lamps[k + 1] + 0.12,
          lamps[k + 2] + c * reach,
          wide,
          cold ? 1 : 0,
        );
      }
    });
    if (!glow.length) return;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(glow), 3),
    );
    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(new Float32Array(tint), 3),
    );
    const points = new THREE.Points(geometry, this.materials.lamp);
    group.add(points);
    const pool = instance(
      this.pool,
      this.materials.pool,
      pools.length / 5,
      (n) => {
        at.fromArray(pools, n * 5);
        turn.identity();
        size.setScalar(pools[n * 5 + 3]);
      },
    );
    if (pool)
      for (let n = 0; n < pools.length / 5; n++)
        pool.setColorAt(n, pools[n * 5 + 4] ? white : amber);
    for (const o of [points, pool]) {
      if (!o) continue;
      o.castShadow = false;
      o.userData.lamp = true;
      o.visible = this.night > 0;
    }
  }

  private applyPaint(
    key: string,
    texture: THREE.Texture | null,
    surface: THREE.Texture | null,
  ) {
    const [i, j] = key.split("_").map(Number);
    const block = this.blocks.get(`${i >> 2}_${j >> 2}`);
    if (typeof block !== "object") return;
    const ground = block.tiles.get(key);
    if (!ground) return;
    ground.uniforms.uPaint.value = texture;
    ground.uniforms.uSurface.value = surface;
    ground.uniforms.uHasPaint.value = texture ? 1 : 0;
  }

  private removeTile(key: string, tile: Tile) {
    this.scene.remove(tile.group);
    const sharedGeometry = new Set<THREE.BufferGeometry>([
      ...Object.values(this.props),
      ...this.lamps,
      this.pool,
      ...Object.values(this.foliage.near),
      ...Object.values(this.foliage.edging),
      this.foliage.far,
      ...Object.values(this.mosque),
      this.panel,
    ]);
    tile.group.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) o.dispose();
      if (
        (o instanceof THREE.Mesh || o instanceof THREE.Points) &&
        !sharedGeometry.has(o.geometry)
      )
        o.geometry.dispose();
    });
    for (const street of tile.streets.values())
      if (street !== "loading") this.dropStreet(street);
    this.applyPaint(key, null, null);
    this.signs.remove(key);
    tile.paint?.dispose();
    tile.surface?.dispose();
    this.tiles.delete(key);
    const far = this.skyline.get(key);
    if (far) far.mesh.visible = true;
  }

  /** Distance from the camera to the nearest point of a square cell. */
  private reach(i: number, j: number, size: number) {
    const x = this.index.x0 + i * size;
    const z = this.index.z0 + j * size;
    const { pose } = this.controls;
    const dx = Math.max(x - pose.x, 0, pose.x - x - size);
    const dz = Math.max(z - pose.z, 0, pose.z - z - size);
    return Math.hypot(dx, dz, pose.altitude * 0.8);
  }

  private plan() {
    const { pose } = this.controls;
    const radius = this.quality.blockRadius + Math.min(pose.altitude, 9000);
    const wanted: { score: number; run: () => void }[] = [];
    let pending = this.raising ? 1 : 0;
    let ready = 0;
    for (const [key, kind] of this.blockKinds) {
      const [i, j] = key.split("_").map(Number);
      const d = this.reach(i, j, BLOCK) - pose.altitude * 0.8;
      const state = this.blocks.get(key);
      const flat = Math.max(d, 0);
      if (typeof state === "object") {
        ready++;
        if (flat > radius * 1.25) this.removeBlock(key, state);
        else
          for (const [tk, t] of state.tiles) {
            const [ti, tj] = tk.split("_").map(Number);
            const reach = this.reach(ti, tj, TILE);
            const dense = reach < 1300 && t.sculpted;
            if (dense && !t.dense) this.requestRelief(t, ti, tj);
            else if (reach > 2600 && t.dense instanceof THREE.BufferGeometry) {
              if (t.mesh.geometry === t.dense) t.mesh.geometry = t.fine;
              t.dense.setIndex(null).dispose();
              t.dense = null;
            }
            t.mesh.geometry =
              dense && t.dense instanceof THREE.BufferGeometry
                ? t.dense
                : reach < 5200
                  ? t.fine
                  : t.coarse;
          }
      } else if (flat < radius && pose.altitude < 40000) {
        if (flat < 4000) pending += 1;
        if (!state)
          wanted.push({
            score: flat,
            run: () => this.requestBlock(key, i, j, kind),
          });
      }
    }
    for (const key of this.tileKeys) {
      const [i, j] = key.split("_").map(Number);
      const d = this.reach(i, j, TILE);
      const state = this.tiles.get(key);
      if (typeof state === "object") {
        ready++;
        if (d > this.quality.tileRadius * 1.35) this.removeTile(key, state);
        else {
          for (const o of state.near) o.visible = d < 1700;
          for (const { mesh, reach, rise } of state.close) {
            const { center, radius } = mesh.geometry.boundingSphere ?? NOWHERE;
            const [cx, cz] = this.tileCentre(i, j);
            mesh.visible =
              Math.hypot(center.x + cx - pose.x, center.z + cz - pose.z) <
              radius + reach + pose.altitude * rise;
          }
          for (const grove of state.groves)
            this.settleGrove(grove, state.group);
          if (d < this.quality.streets * 1.4 && this.streetKeys.has(key))
            this.settleStreets(key, i, j, state, wanted);
          this.settlePlots(state, i, j);
        }
      } else if (d < this.quality.tileRadius) {
        pending++;
        if (
          !state &&
          typeof this.blocks.get(`${i >> 2}_${j >> 2}`) === "object"
        )
          wanted.push({
            score: d * 0.8 - 500,
            run: () => this.requestTile(key, i, j),
          });
      }
    }
    wanted.sort((a, b) => a.score - b.score);
    for (const w of wanted.slice(0, Math.max(0, 5 - this.busy))) w.run();
    this.progress = ready + pending ? ready / (ready + pending) : 1;

    // Far away, only buildings tall enough to see are worth drawing.
    const cam = this.camera.position;
    for (const entry of this.skyline.values()) {
      if (!entry.mesh.visible) continue;
      const d = Math.max(entry.mesh.position.distanceTo(cam) - 1400, 0);
      const least = d * (this.quality.trees < 1 ? 0.0016 : 0.0009);
      let lo = 0;
      let hi = entry.tops.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (entry.tops[mid] >= least) lo = mid + 1;
        else hi = mid;
      }
      entry.geometry.instanceCount = lo;
    }
  }
  private progress = 0;

  /** Bring in or drop the kerbs and furniture around the camera. */
  private settleStreets(
    key: string,
    i: number,
    j: number,
    tile: Tile,
    wanted: { score: number; run: () => void }[],
  ) {
    const { pose } = this.controls;
    const x0 = this.index.x0 + i * TILE;
    const z0 = this.index.z0 + j * TILE;
    const near = this.quality.streets;
    const per = TILE / CHUNK;
    for (let square = 0; square < per * per; square++) {
      const x = x0 + ((square % per) + 0.5) * CHUNK;
      const z = z0 + (Math.floor(square / per) + 0.5) * CHUNK;
      const dx = Math.max(Math.abs(pose.x - x) - CHUNK / 2, 0);
      const dz = Math.max(Math.abs(pose.z - z) - CHUNK / 2, 0);
      const d = Math.hypot(dx, dz, pose.altitude * 0.8);
      const street = tile.streets.get(square);
      if (street && street !== "loading" && d > near * 1.3) {
        this.dropStreet(street);
        tile.streets.delete(square);
      } else if (!street && d < near)
        wanted.push({
          score: d - 900,
          run: () => {
            tile.streets.set(square, "loading");
            this.ask(
              { type: "street", i, j, square },
              (i >> 2) + (j >> 2),
            ).then(
              (result) => {
                if (this.disposed || this.tiles.get(key) !== tile) return;
                this.addStreet(tile, square, result as StreetResult);
              },
              () => tile.streets.delete(square),
            );
          },
        });
    }
  }

  private addStreet(tile: Tile, square: number, result: StreetResult) {
    const make = (data: MeshData | null, material: THREE.Material) => {
      if (!data) return null;
      const mesh = new THREE.Mesh(toGeometry(data), material);
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      tile.group.add(mesh);
      mesh.updateMatrixWorld(true);
      return mesh;
    };
    const mesh = make(result.street, this.materials.street);
    if (mesh) mesh.castShadow = true;
    let text: THREE.Mesh | null = null;
    if (result.text && result.letters) {
      const image = this.texture(result.letters, true);
      image.colorSpace = THREE.SRGBColorSpace;
      text = make(result.text, letteringMaterial(image));
    }
    tile.streets.set(square, { mesh, text });
    this.shadowsStale[0] = true;
  }

  private dropStreet({ mesh, text }: Street) {
    for (const o of [mesh, text]) {
      if (!o) continue;
      o.removeFromParent();
      o.geometry.dispose();
    }
    if (text) {
      const material = text.material as THREE.MeshStandardMaterial;
      material.map?.dispose();
      material.dispose();
    }
  }

  /** Bring in or drop the leafy version of one square. */
  private settleGrove(grove: Grove, group: THREE.Group) {
    const { pose } = this.controls;
    const dx = Math.max(Math.abs(pose.x - grove.x) - GROVE / 2, 0);
    const dz = Math.max(Math.abs(pose.z - grove.z) - GROVE / 2, 0);
    const d = Math.hypot(dx, dz, pose.altitude);
    if (grove.mesh && d > leafRange.value * 1.4) {
      group.remove(grove.mesh);
      grove.mesh.dispose();
      grove.mesh = null;
    }
    if (grove.mesh || d > leafRange.value) return;
    const { source: p, list, plant } = grove;
    const mesh = new THREE.InstancedMesh(
      this.foliage.near[plant],
      this.foliage.nearMaterial,
      list.length,
    );
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    list.forEach((q, k) => {
      turn.setFromAxisAngle(up, p[q + 3]);
      mesh.setMatrixAt(
        k,
        matrix.compose(
          new THREE.Vector3().fromArray(p, q),
          turn,
          new THREE.Vector3().setScalar(p[q + 4]),
        ),
      );
    });
    mesh.computeBoundingSphere();
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    grove.mesh = mesh;
    group.add(mesh);
    mesh.updateMatrixWorld(true);
  }

  /** Bring in or drop balconies and shop fronts around the camera. */
  private settlePlots(tile: Tile, i: number, j: number) {
    const { pose } = this.controls;
    const [cx, cz] = this.tileCentre(i, j);
    const n = TILE / PLOT;
    const range = fitRange.value;
    const u0 = Math.floor((pose.x - range - cx + TILE / 2) / PLOT);
    const v0 = Math.floor((pose.z - range - cz + TILE / 2) / PLOT);
    const far = (u: number, v: number) => {
      const dx = Math.abs(cx - TILE / 2 + (u + 0.5) * PLOT - pose.x) - PLOT / 2;
      const dz = Math.abs(cz - TILE / 2 + (v + 0.5) * PLOT - pose.z) - PLOT / 2;
      return Math.hypot(Math.max(dx, 0), Math.max(dz, 0), pose.altitude * 0.7);
    };
    for (const [key, plot] of tile.plots)
      if (plot && far(key % n, Math.floor(key / n)) > range * 1.5) {
        this.dropPlot(plot);
        tile.plots.delete(key);
      }
    for (let v = Math.max(v0, 0); v < n; v++)
      for (let u = Math.max(u0, 0); u < n; u++) {
        if (far(u, v) > range * 1.08) {
          if (u * PLOT + cx - TILE / 2 > pose.x + range) break;
          continue;
        }
        const key = v * n + u;
        // Two at a time, so whole tiles never wait behind details.
        if (tile.plots.has(key) || this.fitting > 1) continue;
        tile.plots.set(key, null);
        this.fitting++;
        this.ask(
          {
            type: "fit",
            i,
            j,
            x: u * PLOT - TILE / 2,
            z: v * PLOT - TILE / 2,
          },
          (i >> 2) + (j >> 2),
        ).then(
          (result) => {
            this.fitting--;
            // The tile may have been dropped meanwhile.
            if (this.disposed || !tile.group.parent) return;
            tile.plots.set(key, this.addPlot(tile, result as Fitout));
          },
          () => {
            this.fitting--;
            tile.plots.delete(key);
          },
        );
      }
  }
  private fitting = 0;

  private addPlot(tile: Tile, { solid, glass, spill }: Fitout) {
    const group = new THREE.Group();
    for (const [data, material] of [
      [solid, this.materials.building],
      [glass, this.materials.rail],
    ] as const) {
      if (!data) continue;
      const mesh = new THREE.Mesh(toGeometry(data), material);
      mesh.castShadow = material !== this.materials.rail;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      group.add(mesh);
    }
    if (spill) {
      const mesh = new THREE.Mesh(toGeometry(spill), this.materials.spill);
      mesh.matrixAutoUpdate = false;
      mesh.userData.lamp = true;
      mesh.visible = this.night > 0;
      group.add(mesh);
    }
    tile.group.add(group);
    group.updateMatrixWorld(true);
    this.shadowsStale[0] = true;
    return group;
  }

  private dropPlot(plot: THREE.Group) {
    plot.removeFromParent();
    for (const o of plot.children)
      if (o instanceof THREE.Mesh) o.geometry.dispose();
  }

  private requestBlock(
    key: string,
    i: number,
    j: number,
    kind: "land" | "sea" | "mixed",
  ) {
    this.blocks.set(key, "loading");
    this.ask<BlockResult>(
      {
        type: "block",
        i,
        j,
        water: kind === "mixed",
        roads: this.roadKeys.has(key),
      },
      i + j,
    ).then(
      (result) => {
        if (this.disposed) return;
        this.addBlock(key, result);
        for (const [tk, t] of this.tiles)
          if (typeof t === "object") this.applyPaint(tk, t.paint, t.surface);
      },
      () => this.retry(this.blocks, key),
    );
  }

  private requestRelief(tile: GroundTile, i: number, j: number) {
    tile.dense = "loading";
    this.ask<ReliefMesh>({ type: "relief", i, j }, i + j).then(
      (mesh) => {
        // The block may have gone while its dunes were being shaped.
        const block = this.blocks.get(`${i >> 2}_${j >> 2}`);
        tile.dense = null;
        if (this.disposed || typeof block !== "object") return;
        if (block.tiles.get(`${i}_${j}`) !== tile) return;
        tile.dense = groundGeometry(mesh, FINE).fine;
        this.shadowsStale = [true, true];
      },
      () => {
        tile.dense = null;
      },
    );
  }

  private requestTile(key: string, i: number, j: number) {
    this.tiles.set(key, "loading");
    this.ask<TileResult>(
      { type: "tile", i, j, size: this.quality.paint },
      (i >> 2) + (j >> 2),
    ).then(
      (result) => {
        if (!this.disposed) this.addTile(key, result);
      },
      () => this.retry(this.tiles, key),
    );
  }

  private retry(store: Map<string, unknown>, key: string) {
    if (this.disposed) return;
    store.set(key, "failed");
    this.fail("Part of the map did not load. Retrying…");
    window.setTimeout(() => {
      store.delete(key);
      this.error = null;
    }, 4000);
  }

  // ----- public controls -----

  /** Height of whatever can be stood on: the ground or a raised deck. */
  terrain(x: number, z: number): number | null {
    const bare = this.bareTerrain(x, z);
    if (bare === null) return bare;
    const { x0, z0 } = this.index;
    return deckHeight(
      decks,
      x - x0,
      z - z0,
      (u, v) => this.bareTerrain(u + x0, v + z0) ?? bare,
    );
  }

  private bareTerrain(x: number, z: number): number | null {
    const i = Math.floor((x - this.index.x0) / BLOCK);
    const j = Math.floor((z - this.index.z0) / BLOCK);
    const block = this.blocks.get(`${i}_${j}`);
    if (typeof block !== "object") return null;
    const u = x - this.index.x0 - i * BLOCK;
    const v = z - this.index.z0 - j * BLOCK;
    const base = heightAt(block.heights, u, v);
    if (!block.relief) return base;
    return base + reliefAt(block.relief, u, v, i * BLOCK, j * BLOCK);
  }

  setLabels(visible: boolean) {
    this.labelLayer.visible = visible;
  }

  setTime(time: TimeOfDay) {
    const s = suns[time];
    const e = (s.elevation * Math.PI) / 180;
    const a = (s.azimuth * Math.PI) / 180;
    this.sunDirection.set(
      Math.sin(a) * Math.cos(e),
      Math.sin(e),
      -Math.cos(a) * Math.cos(e),
    );
    this.night = s.night;
    shared.uNight.value = s.night;
    // The moon lights the night scene but should not be drawn as a sun.
    shared.uSun.value.copy(this.sunDirection);
    if (time === "night") shared.uSun.value.set(0, -1, 0);
    shared.uSky.value.set(s.sky);
    shared.uHorizon.value.set(s.horizon);
    this.sun.color.set(s.sun);
    this.sun.intensity = s.power;
    this.fill.color.set(s.sky).lerp(new THREE.Color("#ffffff"), 0.66);
    shared.uSunColor.value.set(s.sun);
    shared.uDay.value = time === "day" ? 1 : time === "sunset" ? 0.5 : 0.03;
    haze.uHazeDir.value.copy(shared.uSun.value);
    haze.uHazeSun.value.set(s.sun).multiplyScalar(0.16 * (1 - s.night));
    haze.uHazeSky.value.set(s.sky).lerp(new THREE.Color(s.horizon), 0.55);
    this.fill.groundColor.set(s.bounce);
    this.fill.intensity = s.ambient;
    this.fog.color.set(s.horizon);
    this.scene.background = this.fog.color;
    this.renderer.toneMappingExposure = s.exposure;
    setLandmarkNight(this.landmarks, s.night);
    this.scene.traverse((o) => {
      if (o.userData.lamp) o.visible = s.night > 0;
    });
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new THREE.Scene();
    const dome = new THREE.Mesh(this.sky.geometry, this.sky.material);
    room.add(dome);
    this.environment?.dispose();
    this.environment = pmrem.fromScene(room, 0, 1, 100);
    // Only the hand-made landmarks need a mirror of the sky.
    for (const m of this.mirrors) {
      m.envMap = this.environment.texture;
      m.envMapIntensity = time === "night" ? 0.3 : 0.6;
    }
    this.shadowsStale = [true, true];
    pmrem.dispose();
  }

  private poseKey() {
    const { x, z, altitude, heading, pitch } = this.controls.pose;
    return `${x},${z},${altitude},${heading},${pitch}`;
  }

  private resize() {
    const width = Math.max(this.canvas.clientWidth, 1);
    const height = Math.max(this.canvas.clientHeight, 1);
    this.renderer.setPixelRatio(this.quality.pixelRatio * this.scale);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.labelLayer.resize(width, height, this.quality.pixelRatio);
  }

  // ----- frame loop -----

  /**
   * Keep the picture smooth on any computer: when frames run late the
   * resolution drops a step, then detail; it climbs back once there is room.
   */
  private govern(gap: number, dt: number) {
    if (gap > 1500 || this.arrived.length) return;
    this.pace += (gap - this.pace) * 0.06;
    this.sinceStep += dt;
    if (this.sinceStep < 1.2) return;
    const slow = this.pace > 24;
    const quick = this.pace < 17.6 && this.sinceStep > this.patience;
    if (slow && this.scale > 0.5) this.scale = Math.max(this.scale * 0.84, 0.5);
    else if (slow && !this.eased) {
      this.eased = true;
      this.quality.tileRadius *= 0.65;
      this.quality.blockRadius *= 0.7;
      leafRange.value *= 0.6;
      fitRange.value *= 0.6;
    } else if (quick && this.scale < 1) {
      this.scale = Math.min(this.scale * 1.12, 1);
      // A step up that soon fails is retried ever less often.
      this.patience = Math.min(this.patience * 1.7, 60);
    } else return;
    this.sinceStep = 0;
    this.pace = 19;
    this.resize();
  }
  private pace = 17;
  private scale = 1;
  private eased = false;
  private patience = 4;
  private sinceStep = -2;
  private stillFor = 0;
  private skipped = false;
  private lastPose = "";
  private onScreen = true;
  private lastPlan = 0;

  private frame = (now: number) => {
    if (!this.onScreen) {
      // Keep loading quietly, but draw nothing.
      this.lastFrame = 0;
      this.unpack();
      if (now - this.lastPlan > 400) {
        this.lastPlan = now;
        this.plan();
        this.report(this.controls.pose);
      }
      return;
    }
    // Nothing moves but water and clouds: half the frames are plenty.
    if (
      this.stillFor > 1.5 &&
      this.signs.idle &&
      !this.arrived.length &&
      !this.skipped
    ) {
      this.skipped = true;
      this.controls.update(0);
      if (this.poseKey() === this.lastPose) return;
    }
    const idle = this.skipped;
    this.skipped = false;
    if (this.lastFrame) {
      // While idling, one drawn frame spans two refreshes.
      const gap = (now - this.lastFrame) / (idle ? 2 : 1);
      this.govern(gap, gap / 1000);
    }
    this.unpack();
    const dt = this.lastFrame
      ? Math.min((now - this.lastFrame) / 1000, 0.1)
      : 0;
    this.lastFrame = now;
    this.timer += dt;
    this.sincePlan += dt;
    this.sinceStatus += dt;
    this.sinceShadow += dt;
    this.controls.update(dt);
    const key = this.poseKey();
    this.stillFor = key === this.lastPose ? this.stillFor + dt : 0;
    this.lastPose = key;
    const { pose } = this.controls;
    const terrain = this.terrain(pose.x, pose.z);
    // Follow the ground smoothly so flying low over dunes feels steady.
    if (terrain !== null)
      this.groundY += (terrain - this.groundY) * (1 - Math.exp(-dt * 9 - 0.02));
    const y = Math.max(this.groundY + pose.altitude, (terrain ?? 0) + 1.2);
    const camera = this.camera;
    camera.position.set(pose.x, y, pose.z);
    camera.rotation.set(
      (pose.pitch * Math.PI) / 180,
      (-pose.heading * Math.PI) / 180,
      0,
      "YXZ",
    );
    camera.near = THREE.MathUtils.clamp(pose.altitude * 0.04, 0.4, 60);
    camera.far = 140000 + pose.altitude * 4;
    camera.updateProjectionMatrix();
    this.clear.value = Math.sqrt(
      Math.max(
        (this.quality.tileRadius * 0.95) ** 2 - (pose.altitude * 0.8) ** 2,
        0,
      ),
    );
    this.fog.density = 5.2e-5 / (1 + pose.altitude / 3500);
    shared.uTime.value = this.timer;
    setPlantTime(this.timer);
    this.placeSun(pose, y);
    this.dressGround(pose);
    if (this.sincePlan > 0.25) {
      this.sincePlan = 0;
      camera.updateMatrixWorld();
      this.plan();
      this.signs.choose(pose.x, pose.z, pose.altitude);
    }
    this.signs.paint();
    this.renderer.render(this.scene, camera);
    this.reflect(pose, key);
    this.drawLabels(pose);
    if (this.sinceStatus > 0.3) {
      this.sinceStatus = 0;
      this.report(pose);
    }
  };

  private water = new StillWater();
  private reflected = "";
  private turn = 0;
  /** Lakes and canals mirror the towers, redrawn every other moving frame. */
  private reflect(pose: Pose, key: string) {
    const { d, x, z } = nearestInland(pose.x, pose.z);
    const level = this.terrain(x, z);
    if (
      d > 450 ||
      pose.altitude > 260 ||
      this.eased ||
      level === null ||
      !waterInView(this.camera, 700)
    ) {
      shared.uMirrorOn.value = 0;
      this.reflected = "";
      return;
    }
    const state = `${key},${this.tiles.size},${this.night},${this.raised},${this.scale}`;
    if (state === this.reflected || ++this.turn % 2) return;
    if (!this.water.ready(this.renderer, this.scene)) return;
    this.reflected = state;
    this.water.draw(this.renderer, this.scene, this.camera, level);
  }

  /** Grass and stones belong to the tile under the camera. */
  private dressGround(pose: Pose) {
    const i = Math.floor((pose.x - this.index.x0) / TILE);
    const j = Math.floor((pose.z - this.index.z0) / TILE);
    // The tile may still be loading, or have been replaced since.
    this.under.age = (this.under.age + 1) % 30;
    if (
      !this.under.tile ||
      i !== this.under.i ||
      j !== this.under.j ||
      this.under.age === 0
    ) {
      const block = this.blocks.get(`${i >> 2}_${j >> 2}`);
      this.under.i = i;
      this.under.j = j;
      this.under.block = typeof block === "object" ? block : null;
      this.under.tile = this.under.block?.tiles.get(`${i}_${j}`) ?? null;
      this.under.corner.x = this.index.x0 + (i >> 2) * BLOCK;
      this.under.corner.z = this.index.z0 + (j >> 2) * BLOCK;
    }
    const { block, tile, corner } = this.under;
    const strength = block?.relief
      ? strengthAt(block.relief, pose.x - corner.x, pose.z - corner.z)
      : 0;
    this.nearGround.update(
      this.camera.position,
      pose.altitude,
      corner,
      block?.heights ?? null,
      tile?.uniforms ?? null,
      Math.abs(strength) > 0.1,
    );
  }
  private under = {
    i: Number.NaN,
    j: Number.NaN,
    age: 0,
    block: null as Block | null,
    tile: null as GroundTile | null,
    corner: { x: 0, z: 0 },
  };

  /**
   * Aim both cascades at the view. A map is redrawn only once the view has
   * moved a good way or the city around it has changed, one map per frame.
   */
  private placeSun(pose: Pose, y: number) {
    const near = THREE.MathUtils.clamp(110 + pose.altitude * 0.85, 130, 1300);
    const halves = [near, THREE.MathUtils.clamp(near * 5, 1300, 3400)];
    const h = (pose.heading * Math.PI) / 180;
    // Look down and the shadows are needed below, not ahead.
    const flat = Math.cos((Math.min(pose.pitch, 0) * Math.PI) / 180);
    const lights = [this.sun, this.wide];
    for (let k = 0; k < 2; k++) {
      const light = lights[k];
      // Sizes step up so small altitude changes do not redraw the map.
      const half = 1.25 ** Math.ceil(Math.log(halves[k]) / Math.log(1.25));
      const step = half * 0.12;
      const x = Math.round((pose.x + Math.sin(h) * half * 0.78 * flat) / step);
      const z = Math.round((pose.z - Math.cos(h) * half * 0.78 * flat) / step);
      const key = `${x},${z},${half.toFixed()}`;
      if (
        key === this.shadowKeys[k] &&
        !(this.shadowsStale[k] && this.sinceShadow > 0.3)
      )
        continue;
      this.shadowKeys[k] = key;
      this.shadowsStale[k] = false;
      this.sinceShadow = 0;
      light.target.position.set(x * step, y - pose.altitude, z * step);
      light.position
        .copy(light.target.position)
        .addScaledVector(this.sunDirection, 4200);
      light.target.updateMatrixWorld();
      light.updateMatrixWorld();
      const cam = light.shadow.camera;
      cam.left = cam.bottom = -half;
      cam.right = cam.top = half;
      cam.near = 300;
      cam.far = 8200;
      cam.updateProjectionMatrix();
      light.shadow.normalBias = (half / this.quality.shadow) * 2.6;
      light.shadow.needsUpdate = true;
      return;
    }
  }
  private sinceShadow = 1;

  private drawLabels(pose: Pose) {
    if (!this.labelLayer.visible) {
      this.labelLayer.draw(this.camera, [], pose);
      return;
    }
    const lists: Label[][] = [this.farLabels];
    if (pose.altitude < 420)
      for (const t of this.tiles.values())
        if (typeof t === "object") lists.push(t.labels);
    this.labelLayer.draw(this.camera, lists, pose);
  }

  private report(pose: Pose) {
    let street = "";
    let best = 45;
    if (pose.altitude < 400)
      for (const [key, tile] of this.tiles) {
        if (typeof tile !== "object") continue;
        const [i, j] = key.split("_").map(Number);
        if (this.reach(i, j, TILE) - pose.altitude * 0.8 > 50) continue;
        const [x, z] = this.tileCentre(i, j);
        const p = tile.data.streetPoints;
        for (let k = 0; k < p.length; k += 4) {
          const d =
            Math.hypot(p[k] + x - pose.x, p[k + 1] + z - pose.z) + p[k + 2] * 2;
          if (d < best) {
            best = d;
            street = tile.data.streets[p[k + 3]];
          }
        }
      }
    let district = "";
    let close = 9000;
    for (const [name, x, y, size] of this.index.districts) {
      // A small quarter only wins when the camera is really inside it.
      const d = Math.hypot(x - pose.x, -y - pose.z) + [1100, 450, 0, 500][size];
      if (d < close) {
        close = d;
        district = name;
      }
    }
    this.onStatus({
      loaded: this.progress,
      street,
      district,
      ...toLatLon(pose.x, pose.z, this.index.origin),
      pose: { ...pose },
      error: this.error,
    });
  }

  dispose() {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.observer.disconnect();
    this.watcher.disconnect();
    this.controls.dispose();
    this.canvas.removeEventListener("webglcontextlost", this.contextLost);
    for (const w of this.workers) w.terminate();
    for (const [key, t] of this.tiles)
      if (typeof t === "object") this.removeTile(key, t);
    for (const [key, b] of this.blocks)
      if (typeof b === "object") this.removeBlock(key, b);
    for (const { geometry } of this.skyline.values()) geometry.dispose();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    for (const m of Object.values(this.materials)) m.dispose();
    for (const g of Object.values(this.props)) g.dispose();
    for (const g of this.lamps) g.dispose();
    this.pool.dispose();
    grids.clear();
    this.environment?.dispose();
    this.water.dispose();
    this.foliage.dispose();
    this.detail.dispose();
    this.nearGround.dispose();
    this.signs.dispose();
    shared.uNoise.value?.dispose();
    shared.uWaves.value?.dispose();
    this.renderer.dispose();
  }
}

function toGeometry(data: MeshData) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(data.position, 3));
  for (const [name, [array, size]] of Object.entries(data.extra))
    g.setAttribute(
      name,
      new THREE.BufferAttribute(array, size, !(array instanceof Float32Array)),
    );
  g.setIndex(new THREE.BufferAttribute(data.index, 1));
  if (data.extra.aRoad) {
    // Roads are lit as level ground.
    const normal = new Int8Array(data.position.length);
    for (let i = 1; i < normal.length; i += 3) normal[i] = 127;
    g.setAttribute("normal", new THREE.BufferAttribute(normal, 3, true));
  }
  g.computeBoundingSphere();
  return g;
}

/** Every ground tile has the same triangles, so they share index buffers. */
const grids = new Map<string, THREE.BufferAttribute>();
function gridIndex(n: number, step: number) {
  const known = grids.get(`${n}/${step}`);
  if (known) return known;
  const side = n + 1;
  const index: number[] = [];
  for (let j = 0; j < n; j += step)
    for (let i = 0; i < n; i += step) {
      const a = j * side + i;
      const b = a + step;
      const c = a + step * side + step;
      const d = a + step * side;
      index.push(a, c, b, a, d, c);
    }
  for (let e = 0; e < 4; e++)
    for (let s = 0; s < n; s += step) {
      const [i0, j0] = rim(e, s, n);
      const [i1, j1] = rim(e, s + step, n);
      const a = j0 * side + i0;
      const b = j1 * side + i1;
      const c = side * side + e * side + s;
      const d = c + step;
      index.push(a, b, c, b, d, c);
    }
  const shared = new THREE.BufferAttribute(new Uint16Array(index), 1);
  grids.set(`${n}/${step}`, shared);
  return shared;
}

function groundGeometry(mesh: ReliefMesh, step: number) {
  const n = TILE / step;
  const fine = new THREE.BufferGeometry();
  fine.setAttribute("position", new THREE.BufferAttribute(mesh.position, 3));
  fine.setAttribute("normal", new THREE.BufferAttribute(mesh.normal, 4, true));
  fine.setAttribute("aRelief", new THREE.BufferAttribute(mesh.aRelief, 1));
  const coarse = new THREE.BufferGeometry();
  for (const [name, data] of Object.entries(fine.attributes))
    coarse.setAttribute(name, data);
  fine.setIndex(gridIndex(n, 1));
  coarse.setIndex(gridIndex(n, 4));
  fine.computeBoundingSphere();
  coarse.boundingSphere = fine.boundingSphere;
  return { fine, coarse };
}

/** Whether a tile has any dunes or rock worth a finer mesh. */
function isSculpted(relief: Int8Array | null, ti: number, tj: number) {
  if (!relief) return false;
  const n = TILE / STEP;
  for (let j = tj * n; j <= tj * n + n; j++)
    for (let i = ti * n; i <= ti * n + n; i++)
      if (Math.abs(relief[j * (BLOCK / STEP + 1) + i]) > 4) return true;
  return false;
}

function glowTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,255,255,.75)");
    g.addColorStop(0.45, "rgba(255,255,255,.16)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}
