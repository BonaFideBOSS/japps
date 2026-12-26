// Streams the city around the camera and draws it.
import * as THREE from "three";
import { Beacons, cornersOf, TALL } from "./beacons";
import { MemoryMeter } from "./bench";
import { CardTimer } from "./card-timer";
import type { Packing } from "./compress";
import { FreeCamera } from "./controls";
import { deckHeight, decks } from "./decks";
import { isReversed, orient, widenOffsets } from "./depth";
import { bakeDetail } from "./detail";
import { Flags, readPoles } from "./flags";
import {
  buildFoliage,
  EDGING,
  type Foliage,
  isThinned,
  leafRange,
  PLANTS,
  type Plant,
  plantShare,
  whenGrown,
} from "./foliage";
import { footingAt } from "./footings";
import { fetchPacked, stamped } from "./format";
import type { Lanes, MeshData, TileData } from "./geometry";
import { Governor } from "./governor";
import { BLOCK, heightAt, type MapIndex, STEP, TILE, toLatLon } from "./grid";
import { type Label, LabelLayer } from "./labels";
import { LampLight, onlyFar } from "./lamp-light";
import { mirrorLevel } from "./landmarks/khalifa-pool-levels";
import { ModelLamps } from "./landmarks/lights";
import { Town } from "./landmarks/town";
import {
  casts,
  extent,
  LIT,
  MIRRORED,
  REFLECTED,
  shadowLayers,
  thrift,
} from "./layers";
import { Living } from "./living/index";
import {
  AROUND,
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
import { ballAround, hash } from "./mesh";
import { NearGround } from "./near-ground";
import { outdoorGeometries } from "./outdoor";
import { setPacker, toTexture } from "./pictures";
import { Pipeline } from "./pipeline";
import { landmarks, type Pose } from "./places";
import {
  lampGeometries,
  mosqueGeometries,
  poolGeometry,
  propGeometries,
  propMaterial,
  stoneGeometry,
} from "./props";
import { PLAIN, type Quality, qualityOf } from "./quality";
import { CityReflection } from "./reflections";
import {
  FINE,
  groundMesh,
  type ReliefMesh,
  reliefAt,
  rim,
  strengthAt,
} from "./relief";
import { boulderGeometry, boulderMaterial } from "./rock";
import { BOULDER } from "./rubble";
import { floats } from "./search";
import { noiseTexture, patch, shading, shared, waveTexture } from "./shaders";
import { SignLayer } from "./signs";
import {
  mirrored,
  nearestInland,
  StillWater,
  waterInView,
} from "./still-water";
import { CHUNK, lampCold, lampHeads, lampPools } from "./street";
import { letteringMaterial, streetMaterial } from "./street-material";
import { terraceAt } from "./terraces";
import { NearTowers, type TowerParts } from "./towers/near-by";
import { lampOf } from "./verges";
import { Rain, under, weatherUniforms } from "./weather";
import type { Weather } from "./weathers";
import { around, blow, rest, windUniforms } from "./wind";
import type {
  BlockResult,
  FitResult,
  Picture,
  Request,
  Response,
  StreetResult,
  TileResult,
} from "./worker";

export type TimeOfDay =
  "morning" | "day" | "afternoon" | "sunset" | "dusk" | "night";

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
/** Squares that get real balconies, canopies and signs; PLOT in fitout.ts. */
const PLOT = 250;
/** Milliseconds before something that did not load is asked for again. */
const PAUSE = 4000;

const suns: Record<
  TimeOfDay,
  {
    /** Degrees above the horizon that the light throwing shadows comes from. */
    elevation: number;
    /** The same for the sun itself, where it is another. */
    disc?: number;
    azimuth: number;
    sun: string;
    power: number;
    sky: string;
    horizon: string;
    /** The same towards the open sea, where the air holds less dust. */
    seaward: string;
    /** Light added along the horizon above a sun that has set. */
    dusk?: [number, number, number];
    ambient: number;
    /** Colour of the light that comes from the whole sky. */
    shade: string;
    /** Light thrown back up by sand, walls and paving. */
    bounce: string;
    night: number;
    exposure: number;
    /** Density of the dust in the air at sea level. */
    haze: number;
    /** Brightness of sunlit surroundings, 1 at noon. */
    day: number;
  }
> = {
  day: {
    elevation: 41,
    azimuth: 222,
    sun: "#ffefdf",
    power: 6.3,
    sky: "#4a88cc",
    horizon: "#d6d3ce",
    seaward: "#acc4d6",
    ambient: 0.74,
    shade: "#eef2f8",
    bounce: "#a08e76",
    night: 0,
    exposure: 0.9,
    haze: 1.4e-4,
    day: 1,
  },
  // An hour after sunrise, low and golden from the desert side.
  morning: {
    elevation: 13,
    azimuth: 122,
    sun: "#ffdcb0",
    power: 4.9,
    sky: "#5b91cf",
    horizon: "#e5d6c0",
    seaward: "#c0cdd8",
    ambient: 0.68,
    shade: "#e4ecf8",
    bounce: "#a28a6c",
    night: 0,
    exposure: 1,
    haze: 2.1e-4,
    day: 0.85,
  },
  // Half past four in December, as on photographs of streets in the Marina.
  afternoon: {
    elevation: 13,
    azimuth: 233,
    sun: "#ffd09a",
    power: 4.7,
    sky: "#5f95d3",
    horizon: "#e4d3b8",
    seaward: "#d2d1ca",
    ambient: 0.66,
    shade: "#e6edf8",
    bounce: "#a68a68",
    night: 0,
    exposure: 1.02,
    haze: 1.9e-4,
    day: 0.85,
  },
  // Measured on photographs of 24 December, minutes after the sun was gone. What
  // little direction the light has comes from the bright sky above that place.
  sunset: {
    elevation: 14,
    disc: -1,
    azimuth: 243,
    sun: "#ffdcb4",
    power: 0.55,
    sky: "#92abce",
    horizon: "#c2b79a",
    seaward: "#c2b79a",
    dusk: [0.58, 0.448, 0.15],
    ambient: 2.4,
    shade: "#e4ecfa",
    bounce: "#6e686c",
    night: 0.32,
    exposure: 1.15,
    haze: 1.7e-4,
    day: 0.5,
  },
  // Half an hour after sunset: violet above, rose along the horizon, and all lamps
  // are lit. Measured on a photograph of the lakes with Almas Tower.
  dusk: {
    elevation: 38,
    azimuth: 140,
    sun: "#aaa2cc",
    power: 0.05,
    sky: "#534c70",
    horizon: "#6d5e74",
    seaward: "#655b79",
    ambient: 0.46,
    shade: "#cfc7ea",
    bounce: "#8c7363",
    night: 1,
    exposure: 2.35,
    haze: 1.2e-4,
    day: 0.17,
  },
  night: {
    elevation: 38,
    azimuth: 140,
    sun: "#9fb0d0",
    power: 0.07,
    // Deep blue above, pale from dust and lamps along the horizon: measured on
    // photographs of Jumeirah Lakes Towers and Downtown.
    sky: "#17213f",
    horizon: "#28242c",
    seaward: "#1b1d2a",
    ambient: 0.46,
    // Blue from the sky, amber from the streets.
    shade: "#ccd6f4",
    bounce: "#94785a",
    night: 1,
    exposure: 2.35,
    haze: 9e-5,
    day: 0.03,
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
/** Plants of one kind in a 250 m square. */
type P2 = [x: number, z: number];
interface Grove {
  plant: Plant | "boulder";
  x: number;
  z: number;
  /** Offsets into the tile's plant list. */
  list: number[];
  source: Float32Array;
}
/** Plain boxes for all buildings of a 4 km square, tallest first. */
interface Skyline {
  mesh: THREE.Mesh;
  geometry: THREE.InstancedBufferGeometry;
  tops: Uint16Array;
  /** Tile of each box, 0 to 3 within the square. */
  tile: Uint8Array;
  /** Mean height of the buildings per square metre of each tile. */
  built: number[];
}
/** What is gathered anew around the camera; a stone is a boulder further away. */
type Leafy = Plant | "boulder" | "stone";
/** Metres up to which boulders show all their facets, times `reach`. */
const FACETS = 60;
/** 0 for trees, 1 for large bushes, 2 for what is lost from sight first. */
const plantSize = (plant: Plant) =>
  plant === "shrub" || plant === "scrub"
    ? 2
    : plant === "ball" || plant === "bougainvillea"
      ? 1
      : 0;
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
  /** Metres that rocks of long breakwaters lie outside of the tile. */
  beyond: number;
  near: THREE.Object3D[];
  /** Small parts, shown up to `reach` metres, further from high up. */
  close: { mesh: THREE.Mesh; reach: number; rise: number }[];
  /** Plant stand-ins; bushes are left out first with distance. */
  woods: { mesh: THREE.InstancedMesh; counts: number[] }[];
  /** Finely shaped roads; further away the coarse ones of the block do. */
  lanes: THREE.Mesh[];
  /** Under roads on hand-made bridges, until those stand. */
  girders: { mesh: THREE.Mesh; x: number; z: number }[];
  /** All that is still needed of what the worker sent. */
  data: Pick<TileData, "streetPoints" | "streets">;
  paint: THREE.Texture | null;
  surface: THREE.Texture | null;
  labels: Label[];
}

export class World {
  camera = new THREE.PerspectiveCamera(58, 1, 0.5, 90000);
  controls: FreeCamera;
  quality: Quality;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private sun = new THREE.DirectionalLight();
  /** Casts the wide shadow cascade; adds no light of its own. */
  private wide = new THREE.DirectionalLight("#fff", 0);
  /** Never shown, but a shader goes with the last material that has it. */
  private seeds: THREE.Material[] = [];
  /** Casts the sharpest one, a few dozen metres around the viewer. */
  private close = new THREE.DirectionalLight("#fff", 0);
  private fill = new THREE.HemisphereLight();
  private sky: THREE.Mesh;
  private environment: THREE.WebGLRenderTarget | null = null;
  private haze = new THREE.Color("#dcd6c8");
  /** Null on weak devices, which draw straight to the screen. */
  private pipeline: Pipeline | null = null;
  private governor = new Governor();
  private timer_: CardTimer;
  meter: MemoryMeter | null = null;
  /** What the last frame took, for the test drive. */
  figures = {
    code: 0,
    card: null as number | null,
    draws: 0,
    triangles: 0,
    scale: 1,
    ready: false,
  };
  private lampLight: LampLight;
  private modelLamps: ModelLamps;
  /** The picture blocks this graphics card reads. */
  private packing: Packing = null;
  private city: CityReflection | null = null;
  private workers: Worker[] = [];
  private jobs = new Map<
    number,
    {
      done: (r: Response & { ok: true }) => void;
      fail: (e: Error) => void;
      worker: number;
    }
  >();
  private jobId = 0;
  /** Orders that each worker has not answered yet. */
  private open: number[] = [];
  private busy = 0;
  private arrived: Response[] = [];
  private blocks = new Map<string, Block | "loading" | "failed">();
  private tiles = new Map<string, Tile | "loading" | "failed">();
  private skyline = new Map<string, Skyline>();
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
    pool: onlyFar(
      new THREE.MeshBasicMaterial({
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
    ),
    /** Light of the shops on the pavement. */
    spill: onlyFar(
      new THREE.MeshBasicMaterial({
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
    ),
    lid: lidMaterial(),
    boulder: boulderMaterial(),
    rail: railMaterial(),
    prop: propMaterial(),
    solar: patch(
      new THREE.MeshStandardMaterial({
        color: "#1c2c49",
        roughness: 0.18,
        metalness: 0.4,
        side: THREE.DoubleSide,
      }),
      "dubai-solar",
    ),
    lamp: lampPoints(),
  };
  private foliage: Foliage;
  private detail: THREE.WebGLRenderTarget;
  private nearGround: NearGround;
  private props = { ...propGeometries(), ...outdoorGeometries() };
  private lamps = lampGeometries();
  private pool = poolGeometry();
  private streetKeys: Set<string>;
  private signs: SignLayer;
  private mosque = mosqueGeometries();
  private panel = new THREE.BoxGeometry(1, 0.06, 1);
  /** Hand-made models and what stands in for them. */
  private town: Town;
  /** Balconies of the towers that were described one by one. */
  private nearTowers: NearTowers;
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
  /** Shadow cascades that no longer match the city. */
  private shadowsStale = [true, true, true];
  private stale() {
    this.shadowsStale.fill(true);
    this.shifted = true;
  }
  /**
   * The city stands still. Working out anew where its thousands of parts are
   * is left to the frames in which something was put up or taken away.
   */
  private shifted = true;
  private sinceShift = 0;
  private sunDirection = new THREE.Vector3(0, 1, 0);

  static async create(
    canvas: HTMLCanvasElement,
    overlay: HTMLCanvasElement,
    index: MapIndex,
    pose: Pose,
    onStatus: (status: Status) => void,
    /** 0 for the smoothest picture, 1 for the most detailed one. */
    share: number,
    /** The player chose that share, so nothing may be left out of it. */
    strict: boolean,
    /** Count every byte on the graphics card, for the test drive. */
    measure = false,
  ) {
    const quality = qualityOf(share);
    // Materials are made with the world, so this comes first.
    const rich = share >= PLAIN;
    shading.lampSides = rich;
    thrift.reach = quality.reach;
    thrift.tinyShadows = rich;
    const world = new World(
      canvas,
      overlay,
      index,
      pose,
      onStatus,
      quality,
      rich,
      measure,
    );
    world.governor.reset(strict);
    await world.warmUp();
    return world;
  }

  private constructor(
    private canvas: HTMLCanvasElement,
    overlay: HTMLCanvasElement,
    private index: MapIndex,
    pose: Pose,
    private onStatus: (status: Status) => void,
    quality: Quality,
    /** Made for the finer light; decided once, see PLAIN. */
    private rich: boolean,
    measure: boolean,
  ) {
    this.quality = quality;
    shared.uNoise.value = noiseTexture();
    shared.uWaves.value = waveTexture();
    const wish = {
      alpha: false,
      antialias: !rich,
      stencil: true,
      powerPreference: "high-performance",
    } as const;
    // The meter must be there before the first byte is.
    const context = measure
      ? (canvas.getContext("webgl2", wish) as WebGL2RenderingContext | null)
      : null;
    if (context) this.meter = new MemoryMeter(context);
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      ...(context && { context }),
      antialias: !rich,
      stencil: true,
      powerPreference: "high-performance",
      reversedDepthBuffer: rich,
    });
    if (rich && Pipeline.fits(this.renderer))
      this.pipeline = new Pipeline(this.renderer, quality);
    const reversed = isReversed(this.renderer);
    if (reversed && this.pipeline) widenOffsets(this.renderer);
    orient(this.camera, reversed);
    // With a real glow around bright things, lamps shrink to their true size.
    if (this.pipeline) this.materials.lamp.color.setScalar(7);
    this.timer_ = new CardTimer(
      this.renderer.getContext() as WebGL2RenderingContext,
    );
    this.lampLight = new LampLight(this.renderer, quality);
    // Lanterns that can be seen themselves need only a small glow around them.
    const glow = this.materials.lamp.clone();
    glow.size = this.pipeline ? 1.15 : 5;
    this.modelLamps = new ModelLamps(this.pool, this.lampLight.lamp, glow);
    this.scene.add(this.modelLamps.group);
    const { extensions } = this.renderer;
    this.packing = extensions.has("WEBGL_compressed_texture_s3tc")
      ? "bc"
      : extensions.has("WEBGL_compressed_texture_etc")
        ? "etc"
        : null;
    if (rich && quality.mirror)
      this.city = new CityReflection(this.renderer, quality);
    this.detail = bakeDetail(this.renderer, quality.detail);
    this.foliage = buildFoliage(this.renderer, quality.foliage);
    leafRange.value = this.leafReach = quality.leaves;
    plantShare.value = quality.trees;
    windUniforms.uMotion.value = quality.motion;
    this.still.addEventListener("change", this.settleMotion);
    this.settleMotion();
    this.nearGround = new NearGround();
    this.scene.add(this.nearGround.group, this.flags.mesh);
    this.scene.add(this.beacons.points, this.rain.mesh, this.living.group);
    fitRange.value = this.quality.fit;
    this.signs = new SignLayer(this.renderer);
    this.scene.add(this.signs.mesh);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.controls = new FreeCamera(canvas, pose);
    this.labelLayer = new LabelLayer(overlay);

    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(10, 48, 24),
      skyMaterial(),
    );
    this.sky.frustumCulled = false;
    // Last of the solid things, so hidden sky costs nothing.
    this.sky.renderOrder = 100;
    this.scene.add(this.sky, this.sun, this.sun.target);
    this.scene.add(this.wide, this.wide.target, this.fill);
    if (rich) this.scene.add(this.close, this.close.target);
    const lights = this.lights();
    for (const o of [this.sky, this.fill, ...lights]) {
      mirrored(o);
      o.layers.enable(REFLECTED);
    }
    lights.forEach((light, k) => {
      light.castShadow = true;
      light.shadow.bias = -0.0003;
      // The city stands still, so shadows are only redrawn after moving.
      light.shadow.autoUpdate = false;
      shadowLayers(light.shadow.camera, k);
      orient(light.shadow.camera, reversed);
    });

    for (const [i, j, kind] of index.blocks)
      this.blockKinds.set(`${i}_${j}`, kind);
    for (const [i, j] of index.tiles) this.tileKeys.add(`${i}_${j}`);
    for (const [i, j] of index.roads) this.roadKeys.add(`${i}_${j}`);
    this.streetKeys = new Set(index.streets);
    this.town = this.foundTown(quality.foliage.full);
    this.nearTowers = new NearTowers({
      gl: this.renderer.getContext() as WebGL2RenderingContext,
      scene: this.scene,
      prepare: (object) => this.prepare(object),
      ask: (key, tower) => {
        const [i, j] = key.split("_").map(Number);
        const who = (i >> 2) + (j >> 2);
        return this.ask<TowerParts>({ type: "tower", i, j, tower }, who);
      },
      onChange: () => this.stale(),
    });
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
    this.scene.matrixWorldAutoUpdate = false;
    // Leave cores for the page, the browser and later the physics. They only work while
    // something new comes into sight.
    const cores = navigator.hardwareConcurrency ?? 4;
    const helpers = window.matchMedia("(pointer: coarse)").matches
      ? 2
      : Math.min(Math.max(Math.floor(cores / 2) - 1, 2), 4);
    for (let i = 0; i < helpers; i++) {
      const worker = new Worker(new URL("./worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onmessage = this.receive;
      worker.onerror = () => this.fail("The map could not be prepared.");
      this.workers.push(worker);
      this.open.push(0);
    }
    // Only colours that decode by themselves can take the place of drawings.
    if (extensions.has("WEBGL_compressed_texture_s3tc_srgb"))
      setPacker((image, alpha) =>
        this.pack({ image, alpha, wide: 2048, high: 2048 }),
      );
    this.sizeShadows();
    this.foliage.lighten();
    this.addHorizon();
    void this.loadSkyline();
    void this.loadFlags();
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

  /** People who prefer little motion: nothing sways, water and sky are slow. */
  private still = window.matchMedia("(prefers-reduced-motion: reduce)");
  private pace = 1;
  private settleMotion = () => {
    this.pace = rest(this.still.matches);
  };

  /** Lights in the order of their shadow maps. */
  private lights() {
    const { sun, wide, close } = this;
    return this.rich ? [sun, wide, close] : [sun, wide];
  }

  /** Gives the shadow maps the width the quality asks for. */
  private sizeShadows() {
    this.lights().forEach(({ shadow, userData }, k) => {
      const size = k === 2 ? this.quality.close : this.quality.shadow;
      // Without a map of its own the closest light simply never counts.
      if (!size) shadow.intensity = 0;
      if (shadow.mapSize.x === size) return;
      shadow.map?.depthTexture?.dispose();
      shadow.map?.dispose();
      shadow.map = null;
      shadow.mapSize.setScalar(size || 1);
      userData.drawn = false;
      this.shadowSpots[k].x = -1e9;
    });
  }

  /**
   * Changes the quality while the city stands. False if this world was made
   * without the finer light that is now asked for: then a new one is needed.
   */
  setQuality(share: number, strict: boolean) {
    if (!this.rich && share >= PLAIN + 0.08) return false;
    const before = this.quality;
    const quality = qualityOf(share);
    this.quality = quality;
    thrift.reach = quality.reach;
    this.town.adapt();
    plantShare.value = quality.trees;
    windUniforms.uMotion.value = quality.motion;
    this.pipeline?.adapt(quality);
    this.lampLight.adapt(quality);
    this.sizeShadows();
    if (this.rich && quality.mirror !== before.mirror) {
      this.city?.dispose();
      this.city = quality.mirror
        ? new CityReflection(this.renderer, quality)
        : null;
    }
    this.governor.reset(strict);
    this.ease();
    this.leafSpot.x = -1e9;
    this.sincePlan = 1;
    this.stale();
    return true;
  }

  /**
   * Compiles in the background what an object needs. The picture it is drawn
   * into decides which shader that is.
   */
  private async prepare(object: THREE.Object3D) {
    this.renderer.setRenderTarget(this.pipeline?.picture ?? null);
    const done = this.renderer.compileAsync(object, this.camera, this.scene);
    this.renderer.setRenderTarget(null);
    await done;
  }

  /**
   * Compile every shader in the background first. Left to the first frame that
   * needs them, each would freeze the page for a moment.
   */
  private async warmUp() {
    const room = new THREE.Scene();
    const { seeds, foliage } = this;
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
    const lane = blank({ normal: 3, aRoad: 3, aTrim: 4, aCode: 4 });
    show(lane, m.road);
    show(lane, m.farRoad);
    const furniture = blank({ normal: 4, aMat: 4, aUv: 2 });
    show(furniture, m.street);
    show(this.lamps[0], m.street, true);
    show(this.pool, m.pool, true).receiveShadow = false;
    const letters = letteringMaterial(new THREE.Texture());
    seeds.push(ground, letters);
    show(furniture, letters);
    show(blank({ normal: 4, aRelief: 1 }), ground);
    show(this.mosque.dome, m.prop, true).receiveShadow = false;
    show(this.panel, m.solar, true).receiveShadow = false;
    for (const paint of [foliage.farMaterial, foliage.shadowMaterial])
      (show(foliage.far, paint, true) as THREE.InstancedMesh).instanceColor =
        new THREE.InstancedBufferAttribute(new Float32Array(3), 3);
    show(foliage.edging.hedge, foliage.edgingMaterial, true);
    show(foliage.near.tree, foliage.nearMaterial, true);
    show(foliage.near.tree, foliage.leafShadowMaterial, true);
    show(this.rocks.boulder, m.boulder, true);
    show(wall, m.rail);
    show(blank({}), m.lid).receiveShadow = false;
    // three.js readies colours only: the first shadows would halt the picture.
    for (const side of [THREE.BackSide, THREE.DoubleSide] as const)
      for (const map of [null, new THREE.Texture()]) {
        const dark = new THREE.MeshDepthMaterial({ side, map });
        if (map) dark.alphaTest = 0.5;
        seeds.push(dark);
        show(cube, dark);
        show(cube, dark, true);
      }
    // Meanwhile the map is on its way.
    const errand = window.setInterval(() => {
      if (this.disposed) return;
      this.unpack(0);
      this.plan();
    }, 60);
    try {
      await this.prepare(room);
      await this.prepare(this.scene);
    } catch {
      // Compiling on first use still works, only less smoothly.
    } finally {
      window.clearInterval(errand);
    }
    lane.dispose();
    furniture.dispose();
    cube.dispose();
    wall.dispose();
    if (this.disposed) return;
    this.renderer.setAnimationLoop(this.frame);
    // Hand-made models come on top of a city that can be seen already.
    this.town.start();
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
    const job = this.jobs.get(data.id);
    if (job) this.open[job.worker]--;
    this.arrived.push(data);
  };

  /** The hand-made models, which arrive once the first picture stands. */
  private foundTown(leaves: number) {
    const { index, renderer, scene } = this;
    let greenery = {};
    whenGrown((grown) => {
      greenery = grown;
    });
    return new Town({
      renderer,
      scene,
      site: {
        footprints: index.footprints,
        corner: [index.x0, index.z0],
        base: location.origin + BASE,
      },
      leaves,
      packing: this.packing,
      stock: { structure: this.materials.structure, ...greenery },
      touch: window.matchMedia("(pointer: coarse)").matches,
      prepare: (object) => this.prepare(object),
      // Models at the terraces count from the ground of the map as well.
      ground: (x, z, lift) =>
        lift ? this.bareTerrain(x, z) : this.mapped(x, z),
      onChange: () => this.stale(),
      lamps: this.modelLamps,
      onLost: () =>
        this.fail("Part of the map did not load. Check your connection."),
    });
  }

  /** Hand over at most one finished piece per frame, so none feels heavy. */
  private unpack(dt: number) {
    const data = this.arrived.shift();
    // Quiet frames send to the graphics card what has come, and add hand-made
    // landmarks, for as long as nobody would notice.
    if (!data) return this.town.work(dt, this.haste);
    const job = this.jobs.get(data.id);
    this.jobs.delete(data.id);
    this.busy--;
    if (data.ok) job?.done(data);
    else job?.fail(new Error(data.error));
    this.sincePlan = 1;
  }

  private ask<T>(
    request: Omit<Request, "id" | "base">,
    /** The one that knows the place already. */
    who: number,
    gifts: Transferable[] = [],
    /** Whoever has least to do may take it as well. */
    anyone = false,
  ) {
    const id = ++this.jobId;
    this.busy++;
    const { workers, open } = this;
    const least = Math.min(...open);
    const own = who % workers.length;
    const worker = anyone && open[own] > least ? open.indexOf(least) : own;
    open[worker]++;
    return new Promise<T>((done, fail) => {
      this.jobs.set(id, { done: (r) => done(r.result as T), fail, worker });
      workers[worker].postMessage(
        {
          ...request,
          id,
          base: location.origin + BASE,
        } satisfies Request,
        gifts,
      );
    });
  }

  // ----- scenery that is always present -----

  /** Light of all streets as seen from far; every world brings its own picture. */
  private lit: THREE.Texture | null = null;
  private addHorizon() {
    const { nx, ny, x0, z0 } = this.index;
    const pictures = {
      own: { value: null as THREE.Texture | null },
      day: { value: null as THREE.Texture | null },
      night: { value: null as THREE.Texture | null },
    };
    shared.uLitBox.value.set(x0, z0, 1 / (nx * BLOCK), 1 / (ny * BLOCK));
    for (const [slot, file, wide, high] of [
      [pictures.own, "overview.webp", 2048, 1024],
      [pictures.day, "around.webp", 1024, 1024],
      [pictures.night, "around-night.webp", 1024, 1024],
      [shared.uLit, "lights.webp", 2048, 1024],
    ] as const)
      this.pack({ file, wide, high }).then(
        (image) => {
          if (this.disposed) return;
          slot.value = this.texture(image, true);
          if (slot === shared.uLit) this.lit = slot.value;
          this.city?.forget();
        },
        () => this.fail("Part of the map did not load. Check your connection."),
      );
    // Many small squares: two triangles hundreds of kilometres long lose so much
    // precision that they flicker through the ground next to the camera.
    const { wide, high } = AROUND;
    const geometry = new THREE.PlaneGeometry(wide, high, 96, 72);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(AROUND.x + wide / 2, 0, AROUND.z + high / 2);
    // Where a corner lies in the picture of the map itself, from its lower left.
    const [at, uv] = [
      geometry.getAttribute("position"),
      geometry.getAttribute("uv"),
    ];
    for (let k = 0; k < uv.count; k++)
      uv.setXY(
        k,
        (at.getX(k) - x0) / (nx * BLOCK),
        1 - (at.getZ(k) - z0) / (ny * BLOCK),
      );
    const plane = new THREE.Mesh(geometry, horizonMaterial(pictures));
    plane.position.y = -14;
    // So large a plane has too coarse a depth near the camera and would cover
    // the streets, so it is drawn last, only where nothing else has been.
    plane.renderOrder = 101;
    plane.material.depthWrite = false;
    const far = isReversed(this.renderer) ? 0 : 1;
    plane.onBeforeRender = () =>
      this.renderer.getContext().depthRange(far, far);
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
      // Four tiles share one draw call.
      const cells = new Map<string, [number, number][]>();
      let from = 0;
      const lights: [number, number, number][] = [];
      for (const [i, j, count] of meta.tiles as number[][]) {
        const key = `${i >> 1}_${j >> 1}`;
        const cell = cells.get(key) ?? [];
        cells.set(key, cell);
        const part = (i & 1) + (j & 1) * 2;
        for (let k = 0; k < count; k++) cell.push([from + k, part]);
        from += count;
      }
      let batch = 0;
      for (const [key, list] of cells) {
        // Hand the page back every few thousand buildings.
        batch += list.length;
        if (batch > 9000) {
          batch = 0;
          await new Promise((done) => setTimeout(done));
          if (this.disposed) return;
        }
        const count = list.length;
        list.sort((a, b) => zh[total + b[0]] - zh[total + a[0]]);
        const box = new Float32Array(count * 4);
        const lift = new Float32Array(count * 4);
        const color = new Uint8Array(count * 4);
        const tops = new Uint16Array(count);
        const tile = new Uint8Array(count);
        const built = [0, 0, 0, 0];
        list.forEach(([q, part], k) => {
          // Files count from the middle of a tile, the mesh from that of four.
          box[k * 4] = xy[q] / 10 + ((part & 1) - 0.5) * TILE;
          box[k * 4 + 1] = xy[total + q] / 10 + ((part >> 1) - 0.5) * TILE;
          box[k * 4 + 2] = wd[q] / 10;
          box[k * 4 + 3] = wd[total + q] / 10;
          lift[k * 4] = zh[q] / 10;
          lift[k * 4 + 1] = Math.max(zh[total + q] / 10, 0.1);
          lift[k * 4 + 2] = (r[q] / 255) * Math.PI;
          lift[k * 4 + 3] = 3;
          color.set([c[q], c[total + q], c[total * 2 + q], s[q]], k * 4);
          tops[k] = zh[total + q] / 10;
          tile[k] = part;
          built[part] +=
            (wd[q] * wd[total + q] * 4 * tops[k]) / 100 / TILE ** 2;
          if (tops[k] < TALL) return;
          const [ci, cj] = key.split("_").map(Number);
          const at = [this.index.x0 + (ci + 0.5) * TILE * 2, box[k * 4]];
          const to = [this.index.z0 + (cj + 0.5) * TILE * 2, box[k * 4 + 1]];
          for (const [x, z] of cornersOf(
            at[0] + at[1],
            to[0] + to[1],
            box[k * 4 + 2],
            box[k * 4 + 3],
            lift[k * 4 + 2],
          ))
            lights.push([x, z, lift[k * 4 + 1]]);
        });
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
        const high = tops[0];
        geometry.boundingSphere = new THREE.Sphere(
          new THREE.Vector3(0, high / 2, 0),
          3100 + high,
        );
        const mesh = new THREE.Mesh(geometry, this.materials.skyline);
        const [ci, cj] = key.split("_").map(Number);
        mesh.position.set(
          this.index.x0 + (ci + 0.5) * TILE * 2,
          0,
          this.index.z0 + (cj + 0.5) * TILE * 2,
        );
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        mesh.layers.enable(REFLECTED);
        this.scene.add(mesh);
        this.shifted = true;
        this.skyline.set(key, { mesh, tops, geometry, tile, built });
        const block = this.blocks.get(`${ci >> 1}_${cj >> 1}`);
        if (typeof block === "object") this.settleSkyline(key, block.heights);
        // The detailed version of a tile may have arrived first.
        for (let k = 0; k < 4; k++) {
          const [i, j] = [ci * 2 + (k & 1), cj * 2 + (k >> 1)];
          if (typeof this.tiles.get(`${i}_${j}`) === "object")
            this.hideBoxes(i, j, true);
        }
      }
      this.beacons.raise(lights);
      this.settleFlags();
      this.sincePlan = 1;
    } catch {
      this.fail("Part of the map did not load. Check your connection.");
    }
  }

  private flags = new Flags();
  private async loadFlags() {
    try {
      const poles = readPoles(
        await (await fetch(stamped(`${BASE}/flags.json`))).json(),
      );
      if (this.disposed) return;
      this.flags.raise(poles);
      this.settleFlags();
    } catch {
      // A city without flags is still a city.
    }
  }
  private beacons = new Beacons();
  /** Cranes and hoists at work. */
  private living = new Living();
  /** Flagpoles and warning lights stand on the ground that is known by now. */
  private settleFlags() {
    this.flags.settle((x, z) => this.terrain(x, z));
    this.beacons.settle((x, z) => this.bareTerrain(x, z));
    this.living.settle((x, z) => this.bareTerrain(x, z));
  }

  /** Put the simple buildings of a square on the real terrain. */
  private settleSkyline(key: string, heights: Float32Array) {
    const entry = this.skyline.get(key);
    if (!entry) return;
    const [ci, cj] = key.split("_").map(Number);
    const box = entry.geometry.getAttribute("aBox");
    const lift = entry.geometry.getAttribute("aLift");
    let low = Infinity;
    let high = 0;
    for (let k = 0; k < box.count; k++) {
      const y = heightAt(
        heights,
        box.getX(k) + (ci & 1) * TILE * 2 + TILE,
        box.getY(k) + (cj & 1) * TILE * 2 + TILE,
      );
      lift.setW(k, y);
      low = Math.min(low, y);
      high = Math.max(high, y + entry.tops[k]);
    }
    lift.needsUpdate = true;
    entry.geometry.boundingSphere?.center.setY((low + high) / 2);
  }

  /** Boxes give way to the real buildings of a tile, except in reflections. */
  private hideBoxes(i: number, j: number, hidden: boolean) {
    const entry = this.skyline.get(`${i >> 1}_${j >> 1}`);
    if (!entry) return;
    const lift = entry.geometry.getAttribute("aLift");
    const part = (i & 1) + (j & 1) * 2;
    // A negative height marks a hidden box, see skylineMaterial.
    for (let k = 0; k < lift.count; k++)
      if (entry.tile[k] === part)
        lift.setY(k, Math.abs(lift.getY(k)) * (hidden ? -1 : 1));
    lift.needsUpdate = true;
  }

  private tileCentre(i: number, j: number): [number, number] {
    return [this.index.x0 + (i + 0.5) * TILE, this.index.z0 + (j + 0.5) * TILE];
  }

  // ----- streaming -----

  private texture(image: Picture, color: boolean) {
    // The ground shader decodes sRGB itself, so blending stays predictable.
    const texture = toTexture(image);
    if (!color) {
      texture.format = THREE.RedFormat;
      texture.anisotropy = 2;
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
    }
    return texture;
  }

  /** Packs a picture in a worker: a drawing, or a file of the map. */
  private pack(
    what: Pick<Request, "image" | "file" | "wide" | "high" | "alpha">,
  ) {
    return this.ask<Picture>(
      { type: "pack", i: 0, j: 0, packing: this.packing, ...what },
      this.jobId,
      what.image ? [what.image] : [],
    );
  }

  private addBlock(key: string, result: BlockResult) {
    const [bi, bj] = key.split("_").map(Number);
    const { heights, relief, still } = result;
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
          groundMesh(heights, relief, i, j, STEP, still),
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
        mesh.layers.enable(REFLECTED);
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
    for (const data of result.roads) {
      const roads = new THREE.Mesh(toGeometry(data), this.materials.farRoad);
      roads.layers.enable(REFLECTED);
      roads.position.set(BLOCK / 2, 0, BLOCK / 2);
      group.add(roads);
    }
    const textures = water ? [photo, water] : [photo];
    const block: Block = { heights, relief, group, tiles, textures };
    this.town.dock
      .bring(group.children, ...textures)
      .then(() => this.raiseBlock(key, block));
  }

  /** Shows a block whose numbers and pictures are on the card. */
  private raiseBlock(key: string, block: Block) {
    if (this.disposed) return this.removeBlock(key, block);
    const [bi, bj] = key.split("_").map(Number);
    this.scene.add(block.group);
    this.blocks.set(key, block);
    for (const [name, t] of this.tiles)
      if (typeof t === "object") this.applyPaint(name, t.paint, t.surface);
    for (let k = 0; k < 4; k++)
      this.settleSkyline(
        `${bi * 2 + (k & 1)}_${bj * 2 + (k >> 1)}`,
        block.heights,
      );
    this.town.settle();
    this.shifted = true;
    this.settleFlags();
    // Its tiles may be asked for now.
    this.sincePlan = 1;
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
      cast: "large" | "tiny" | null = "large",
    ) => {
      if (!data) return null;
      const mesh = new THREE.Mesh(toGeometry(data), material);
      if (cast) casts(mesh, cast);
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    for (const data of tile.buildings) add(data, this.materials.building);
    for (const data of tile.structures) add(data, this.materials.street);
    const girders: Tile["girders"] = [];
    for (const { data, ...at } of tile.girders) {
      const mesh = add(data, this.materials.street);
      if (mesh) girders.push({ mesh, x: at.x + x, z: at.z + z });
    }
    for (const [parts, reach] of [
      [tile.rails, 650],
      [tile.trims, 240],
    ] as const)
      for (const data of parts) {
        const mesh = add(data, this.materials.street, "tiny");
        if (mesh) close.push({ mesh, reach, rise: 0 });
      }
    for (const data of tile.tops) {
      const tops = add(data, this.materials.building, null);
      if (tops) close.push({ mesh: tops, reach: 150, rise: 5 });
    }
    // Garden walls are two metres high: lost from sight long before houses.
    for (const data of tile.walls) {
      const walls = add(data, this.materials.structure, "tiny");
      if (walls) close.push({ mesh: walls, reach: 420, rise: 6 });
    }
    const lanes = tile.roads.flatMap(
      (data) => add(data, this.materials.road, null) ?? [],
    );
    const lids = add(tile.lids, this.materials.lid, null);
    if (lids) {
      lids.renderOrder = -50;
      lids.receiveShadow = false;
    }
    const crowd: Crowd = (geometry, material, count, place) => {
      if (!count) return null;
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      const rows = mesh.instanceMatrix.array as Float32Array;
      for (let k = 0; k < count; k++) place(rows, k);
      mesh.boundingSphere = ballOf(rows, geometry);
      mesh.instanceMatrix.onUpload(letGo);
      casts(mesh, "tiny");
      group.add(mesh);
      return mesh;
    };
    const groves: Grove[] = [];
    // Stand-ins of a square kilometre share one mesh, trees before bushes.
    const stands = Array.from(
      { length: 4 },
      (): [Float32Array, number, number][][] => [[], [], []],
    );
    const grow = (plant: Grove["plant"], source: Float32Array) => {
      for (const square of squares(source, GROVE))
        groves.push({
          plant,
          list: square.list,
          source,
          x: x + square.x,
          z: z + square.z,
        });
    };
    PLANTS.forEach(([kind, plant], slot) => {
      const p = tile.points[kind];
      if (!p) return;
      grow(plant, p);
      const size = plantSize(plant);
      for (let q = 0; q < p.length; q += 5) {
        const part = (p[q] > 0 ? 1 : 0) + (p[q + 2] > 0 ? 2 : 0);
        stands[part][size].push([p, q, slot]);
      }
    });
    if (tile.points[BOULDER]) grow("boulder", tile.points[BOULDER]);
    const woods: Tile["woods"] = [];
    for (const sizes of stands) {
      const all = sizes.flat();
      const plants = crowd(
        this.foliage.far,
        this.foliage.farMaterial,
        all.length,
        (rows, k) => {
          const [p, q] = all[k];
          upright(rows, k, p, q);
        },
      );
      if (!plants) continue;
      const slots = new Float32Array(all.length * 3);
      all.forEach(([, , slot], k) => {
        slots[k * 3] = slot;
      });
      plants.instanceColor = new THREE.InstancedBufferAttribute(
        slots,
        3,
      ).onUpload(letGo);
      plants.customDepthMaterial = this.foliage.shadowMaterial;
      plants.receiveShadow = true;
      plants.layers.set(0);
      casts(plants, "standIn");
      // The quads grow to the size of each plant in the shader.
      if (plants.boundingSphere) plants.boundingSphere.radius += 14;
      const tall = sizes[0].length;
      woods.push({
        mesh: plants,
        counts: [tall, tall + sizes[1].length, all.length],
      });
    }
    for (const [kind, name] of EDGING) {
      const p = tile.points[kind];
      if (!p) continue;
      // Hedges are drawn whole, so only those of nearby squares.
      for (const { list } of squares(p, 500)) {
        const row = crowd(
          this.foliage.edging[name],
          this.foliage.edgingMaterial,
          list.length,
          (rows, k) => {
            const size = p[list[k] + 4];
            upright(rows, k, p, list[k], 1, size, size);
          },
        );
        if (!row) continue;
        row.receiveShadow = true;
        row.castShadow &&= name === "hedge";
        close.push({ mesh: row, reach: 480, rise: 2 });
      }
    }
    const { prop, solar } = this.materials;
    const put = (part: THREE.BufferGeometry, p: Float32Array, list: number[]) =>
      crowd(part, prop, list.length, (rows, k) => {
        upright(rows, k, p, list[k]);
      });
    const every = (p: Float32Array) =>
      Array.from({ length: p.length / 5 }, (_, k) => k * 5);
    for (const [kind, p] of Object.entries(tile.points)) {
      const geometry = this.props[Number(kind)];
      const mesh = geometry && put(geometry, p, every(p));
      if (mesh && Number(kind) !== 4 && Number(kind) !== 6) near.push(mesh);
    }
    this.addLamps(tile.lamps, tile.quayLights, group, near, crowd);
    // Domes and minarets are plain at first. The fine ones stand around them, in
    // squares that show as far as the largest of them can be made out.
    const { dome, minaret, plainDome, plainMinaret } = this.mosque;
    for (const [plain, fine, reach, p] of [
      [plainDome, dome, 45, tile.domes],
      [plainMinaret, minaret, 230, tile.minarets],
    ] as const) {
      put(plain, p, every(p));
      for (const { list } of squares(p, 500)) {
        const mesh = put(fine, p, list);
        const most = Math.max(...list.map((q) => p[q + 4]));
        if (mesh) close.push({ mesh, reach: reach * most, rise: -0.5 });
      }
    }
    const matrix = new THREE.Matrix4();
    const tilted = new THREE.Euler(0, 0, 0, "YXZ");
    crowd(this.panel, solar, tile.solar.length / 6, (rows, k) => {
      const [x, y, z, w, d, turn] = tile.solar.subarray(k * 6, k * 6 + 6);
      tilted.set(w > d ? 0.38 : 0, turn, w > d ? 0 : -0.38);
      matrix.makeRotationFromEuler(tilted).scale(new THREE.Vector3(w, 1, d));
      matrix.setPosition(x, y + 1.5, z).toArray(rows, k * 16);
    });
    group.traverse((o) => {
      o.matrixAutoUpdate = false;
      o.updateMatrix();
      if (o instanceof THREE.Mesh && o.material === this.materials.building)
        mirrored(o);
    });

    const l = tile.labels;
    const all: Label[] = tile.names.map((text, k) => ({
      x: x + l[k * 5],
      y: l[k * 5 + 1] + 7,
      z: z + l[k * 5 + 2],
      text,
      kind: "place",
      weight: l[k * 5 + 4] / 100 + (l[k * 5 + 3] === 9 ? 0.6 : 0),
    }));
    // Shops and offices stay searchable; shops show their name on the front.
    const labels = all.filter((label, k) => floats(l[k * 5 + 3], label.text));
    const beyond = ({ x: gx, z: gz }: Grove) =>
      Math.max(Math.abs(gx - x), Math.abs(gz - z)) - (TILE - GROVE) / 2;
    const made: Tile = {
      group,
      streets: new Map(),
      plots: new Map(),
      groves,
      beyond: Math.max(...groves.map(beyond), 0),
      near,
      close,
      woods,
      lanes,
      girders,
      data: { streetPoints: tile.streetPoints, streets: tile.streets },
      paint: paint && this.texture(paint, true),
      surface: surface && this.texture(surface, true),
      labels,
    };
    // What only shows nearby waits until somebody comes near. All the rest goes
    // to the card now, and until it is there the boxes of the skyline stay.
    this.sort(made, i, j);
    const later = new Set<THREE.Object3D>([
      ...near,
      ...lanes,
      ...close.map(({ mesh }) => mesh),
    ]);
    this.town.dock
      .bring(
        group.children.filter((o) => !later.has(o)),
        made.paint,
        made.surface,
      )
      .then(() => {
        this.signs.add(key, x, z, tile);
        this.nearTowers.add(key, x, z, tile.towers);
        this.raiseTile(key, made);
      });
  }

  /** Shows a tile whose numbers and paintings are on the card. */
  private raiseTile(key: string, tile: Tile) {
    if (this.disposed) return this.removeTile(key, tile);
    const [i, j] = key.split("_").map(Number);
    this.tiles.set(key, tile);
    this.lightUp(tile.group);
    this.scene.add(tile.group);
    this.applyPaint(key, tile.paint, tile.surface);
    this.hideBoxes(i, j, true);
    this.changes++;
    this.stale();
    // Before it is drawn, all its small parts are looked at once more.
    this.sincePlan = 1;
  }

  /** Lamps and their light only show after dark. */
  private lightUp(root: THREE.Object3D) {
    root.traverse((o) => {
      if (o.userData.lamp) o.visible = this.night > 0;
    });
  }

  /** Street lights of a tile: slim poles, their glow and light on the road. */
  private addLamps(
    lamps: Float32Array,
    quays: Float32Array,
    group: THREE.Group,
    near: THREE.Object3D[],
    crowd: Crowd,
  ) {
    const kinds: number[][] = lampHeads.map(() => []);
    for (let k = 0; k < lamps.length; k += 5)
      kinds[lampOf(lamps[k + 4])[0]].push(k);
    const glow: number[] = [];
    const pools: number[] = [];
    const tint: number[] = [];
    const amber = new THREE.Color("#ffb55c");
    const white = new THREE.Color("#e4ecff");
    // Masts of the main roads: neutral white, or a deeper amber on highways.
    const plain = new THREE.Color("#fff0d8");
    const deep = new THREE.Color("#ffa340");
    kinds.forEach((list, kind) => {
      const mesh = crowd(
        this.lamps[kind],
        this.materials.street,
        list.length,
        (rows, n) => {
          const [, tall] = lampOf(lamps[list[n] + 4]);
          upright(rows, n, lamps, list[n], 1, tall, 1);
        },
      );
      if (mesh) {
        mesh.userData.post = true;
        near.push(mesh);
      }
      for (const k of list) {
        const [s, c] = [Math.sin(lamps[k + 3]), Math.cos(lamps[k + 3])];
        const cold = lampCold.includes(kind);
        const tall = lampOf(lamps[k + 4])[1];
        for (const [y, z, x = 0] of lampHeads[kind]) {
          glow.push(
            lamps[k] + s * z + c * x,
            lamps[k + 1] + y * tall,
            lamps[k + 2] + c * z - s * x,
          );
          tint.push(
            ...(cold ? (kind > 9 ? plain : white) : kind > 9 ? deep : amber),
          );
        }
        const [wide, reach] = lampPools[kind];
        pools.push(
          lamps[k] + s * reach,
          lamps[k + 1] + 0.12,
          lamps[k + 2] + c * reach,
          0,
          wide * tall,
          (cold ? 1 : 0) + (kind > 9 ? 2 : 0),
        );
      }
    });
    // The lamps of promenades are drawn with their quays, see quays.ts.
    const soft = new THREE.Color("#ffdca8");
    for (let k = 0; k < quays.length; k += 3) {
      const [x, y, z] = [quays[k], quays[k + 1], quays[k + 2]];
      glow.push(x, y, z);
      tint.push(...soft);
      pools.push(x, y - 3.8, z, 0, 21, 3);
    }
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
    // The long lights on lakes and canals come from the lamps along them.
    points.layers.enable(MIRRORED);
    group.add(points);
    const pool = crowd(
      this.pool,
      this.materials.pool,
      pools.length / 6,
      (rows, n) => upright(rows, n, pools, n * 6),
    );
    if (pool) {
      for (let n = 0; n < pool.count; n++)
        pool.setColorAt(n, [amber, white, deep, plain][pools[n * 6 + 5]]);
      pool.instanceColor?.onUpload(letGo);
      // The same squares, seen from above, make the map of lamp light.
      const light = new THREE.InstancedMesh(this.pool, this.lampLight.lamp, 0);
      light.count = pool.count;
      light.instanceMatrix = pool.instanceMatrix;
      light.instanceColor = pool.instanceColor;
      light.boundingSphere = pool.boundingSphere;
      light.layers.set(LIT);
      group.add(light);
    }
    for (const o of [points, pool]) {
      if (!o) continue;
      o.castShadow = false;
      o.userData.lamp = true;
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
    this.dropLanes(key);
    this.scene.remove(tile.group);
    this.town.dock.forget(tile.group.children);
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
    this.nearTowers.remove(key);
    tile.paint?.dispose();
    tile.surface?.dispose();
    this.tiles.delete(key);
    const [i, j] = key.split("_").map(Number);
    this.hideBoxes(i, j, false);
    this.changes++;
  }

  /**
   * Distance from the camera to the nearest point of a square cell. With
   * `ahead`, a place counts as near if the camera soon will be there.
   */
  private reach(
    i: number,
    j: number,
    size: number,
    ahead = false,
    pose = this.controls.pose,
  ) {
    const x = this.index.x0 + i * size;
    const z = this.index.z0 + j * size;
    const from = (px: number, pz: number) =>
      Math.hypot(
        Math.max(x - px, 0, px - x - size),
        Math.max(z - pz, 0, pz - z - size),
        pose.altitude * 0.8,
      );
    const here = from(pose.x, pose.z);
    if (!ahead || this.speed < 6) return here;
    const [ax, az] = this.soon();
    return Math.min(here, from(ax, az) + 60);
  }

  /** Where the camera will be in a few seconds. */
  private soon(): [number, number] {
    const { pose } = this.controls;
    const time = Math.min(3.5, 900 / Math.max(this.speed, 1));
    return [pose.x + this.going.x * time, pose.z + this.going.z * time];
  }

  /** Metres on the ground to the nearest that a mesh of tile `i`, `j` reaches. */
  private off(mesh: THREE.Mesh, i: number, j: number) {
    const { center, radius } = extent(mesh);
    const { x, z } = this.controls.pose;
    const [cx, cz] = this.tileCentre(i, j);
    return Math.hypot(center.x + cx - x, center.z + cz - z) - radius;
  }

  /**
   * Decides what of a tile can be made out. Parts that soon will be are sent to the
   * graphics card, and none shows before it is there. Returns up to which distance
   * all fine roads are.
   */
  private sort(tile: Tile, i: number, j: number) {
    const { pose, goal } = this.controls;
    const { dock } = this.town;
    /** Metres on which it can be sent before anybody gets there. */
    const ahead = 120 + this.speed * 2;
    const show = (part: THREE.Object3D, missing: number) => {
      const there = missing < ahead && dock.has(part);
      part.visible = there && missing < 0;
      return there;
    };
    const rim = this.rim();
    // The rim of the coarse roads moves with every picture, this does not.
    const lanes = rim ? rim + 40 + this.speed * 0.5 : Number.NEGATIVE_INFINITY;
    let paved = Number.POSITIVE_INFINITY;
    for (const o of tile.lanes) {
      const far = this.off(o, i, j);
      if (!show(o, far - lanes) && far < lanes) paved = Math.min(paved, far);
    }
    for (const { mesh, x, z } of tile.girders)
      mesh.visible = !this.town.carries(x, z);
    const lamps = pose.altitude < 45 ? 800 : 1300;
    const missing =
      this.reach(i, j, TILE, !goal) - lamps * Math.max(thrift.reach, 0.8);
    // Down here the same posts among the street furniture cast shadows.
    const cast = pose.altitude > 100;
    for (const o of tile.near) {
      show(o, missing);
      if (!o.userData.post || o.castShadow === cast) continue;
      o.castShadow = cast;
      this.shadowsStale[0] = this.shadowsStale[2] = true;
    }
    for (const { mesh, reach, rise } of tile.close)
      show(
        mesh,
        this.off(mesh, i, j) - reach * thrift.reach - pose.altitude * rise,
      );
    for (const { mesh, counts } of tile.woods) {
      const far = this.off(mesh, i, j);
      const small = far < 260 * thrift.reach ? 2 : 1;
      mesh.count = counts[far < 900 * thrift.reach ? small : 0];
    }
    return paved;
  }

  private plan() {
    const { pose, goal } = this.controls;
    const radius =
      this.quality.blockRadius * this.reach_ + Math.min(pose.altitude, 9000);
    // From the street, houses hide most of what lies further away.
    const low = pose.altitude < 45;
    const wanted: { score: number; run: () => void }[] = [];
    const cam = this.camera.position;
    const small = this.leastSize;
    this.view.setFromProjectionMatrix(
      this.viewing.multiplyMatrices(
        this.camera.projectionMatrix,
        this.camera.matrixWorldInverse,
      ),
      this.camera.coordinateSystem,
      this.camera.reversedDepth,
    );
    const raising = this.town.plan(
      cam,
      small,
      this.quality.models,
      this.view,
      goal && new THREE.Vector3(goal.x, goal.altitude, goal.z),
      goal || this.speed < 6 || !low
        ? []
        : [1.5, 3].map((s) => {
            const on = Math.min(s, 300 / this.speed);
            return new THREE.Vector3(
              cam.x + this.going.x * on,
              cam.y,
              cam.z + this.going.z * on,
            );
          }),
    );
    this.nearTowers.plan(cam);
    let pending = raising ? 1 : 0;
    let ready = 0;
    let paved = Number.POSITIVE_INFINITY;
    let near = false;
    const below = { ...pose, altitude: 0 };
    const { x, z } = goal ?? pose;
    /** The square of 8 km in which the camera is, or will be. */
    const own = [x - this.index.x0, z - this.index.z0]
      .map((v) => Math.floor(v / BLOCK))
      .join("_");
    for (const [key, kind] of this.blockKinds) {
      const [i, j] = key.split("_").map(Number);
      const d = this.reach(i, j, BLOCK) - pose.altitude * 0.8;
      const state = this.blocks.get(key);
      const here = Math.max(d, 0);
      // On the way somewhere, only the place where the glide ends counts.
      const flat = goal
        ? Math.max(
            this.reach(i, j, BLOCK, false, goal) - goal.altitude * 0.8,
            0,
          )
        : here;
      if (typeof state === "object") {
        ready++;
        if (Math.min(here, flat) > radius * 1.25) this.removeBlock(key, state);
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
            score: key === own ? -1 : flat,
            run: () => this.requestBlock(key, i, j, kind),
          });
      }
    }
    for (const key of this.tileKeys) {
      const [i, j] = key.split("_").map(Number);
      const d = this.reach(i, j, TILE, !goal);
      const then = goal ? this.reach(i, j, TILE, false, goal) : d;
      const state = this.tiles.get(key);
      const radius = this.quality.tileRadius * this.reach_;
      if (typeof state === "object") {
        ready++;
        if (Math.min(d, then) > radius * 1.35) this.removeTile(key, state);
        else {
          const open = this.sort(state, i, j);
          // Its own roads are on the card now as far as they show.
          if (open === Number.POSITIVE_INFINITY) this.dropLanes(key);
          else if (!this.firstLanes.has(key)) paved = Math.min(paved, open);
          if (
            Math.min(d, then) < this.quality.streets * 1.4 &&
            this.streetKeys.has(key)
          )
            this.settleStreets(key, i, j, state, wanted);
          this.settlePlots(state, i, j);
        }
        continue;
      }
      // As long as it is missing, the coarse roads have to do there.
      if (!this.firstLanes.has(key))
        paved = Math.min(paved, this.reach(i, j, TILE, false, below));
      if (then >= radius) continue;
      pending++;
      near ||= then < 500;
      if (!state && typeof this.blocks.get(`${i >> 2}_${j >> 2}`) === "object")
        wanted.push({
          // Its roads and houses come before kerbs and signs that are further off.
          score: then * 1.6 - 1000,
          run: () => this.requestTile(key, i, j, then < 700),
        });
    }
    wanted.sort((a, b) => a.score - b.score);
    // First of all the ground under the driver. Squares further off, asked for at the
    // same moment, would keep the workers busy just when its roads are wanted.
    const under = this.blockKinds.has(own) ? this.blocks.get(own) : null;
    if (under === undefined) wanted[0]?.run();
    else
      for (const w of wanted.slice(
        0,
        Math.max(0, (under === "loading" ? 2 : 5) - this.busy),
      ))
        w.run();
    this.progress = ready + pending ? ready / (ready + pending) : 1;
    // The circle moves on with the camera until the next plan.
    this.paved = paved - this.speed * 0.5;
    this.seen ||= this.progress > 0.97;
    this.haste = near || !this.seen ? 4 : 1;

    this.settleLeaves();
    const [i, j] = [
      Math.floor((pose.x - this.index.x0) / TILE),
      Math.floor((pose.z - this.index.z0) / TILE),
    ];
    around.built =
      this.skyline.get(`${i >> 1}_${j >> 1}`)?.built[(i & 1) + (j & 1) * 2] ??
      0;
    // The coast runs from south-west to north-east, 3 km off the Burj Khalifa.
    around.inland = (pose.x + pose.z) * Math.SQRT1_2 + 3000;
    // Far away, only buildings tall enough to see are worth drawing.
    for (const entry of this.skyline.values()) {
      const d = Math.max(entry.mesh.position.distanceTo(cam) - 2800, 0);
      // Boxes only begin where the real buildings end.
      const least =
        Math.max(d, this.quality.tileRadius * this.reach_ * 0.8) *
        (low ? 0.0024 / thrift.reach : 0.001 / Math.min(thrift.reach, 1.6));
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
  /** Distance up to which all fine roads are on the graphics card. */
  private paved = Number.POSITIVE_INFINITY;
  /** Everything around the camera stood once, so the page shows the city. */
  private seen = false;
  /** How much more may be sent per frame while the place itself is missing. */
  private haste = 4;
  private view = new THREE.Frustum();
  private viewing = new THREE.Matrix4();
  /** Radius per metre of distance below which a part cannot be made out. */
  private get leastSize() {
    return 0.0024 / thrift.reach;
  }

  /** Where the camera is. */
  get eye(): THREE.Vector3Like {
    return this.camera.position;
  }

  /**
   * What a driver sees first: how much is missing of the road at these places, and in
   * all, with its houses, kerbs and signs and the models beside it. The city further off
   * does not count.
   */
  lacks(places: readonly THREE.Vector3Like[], beside = 60) {
    let [road, rest] = [0, this.town.lacks(places, beside)];
    const per = TILE / CHUNK;
    let far = 0;
    for (const { x, z } of places) {
      far = Math.max(far, Math.hypot(x - places[0].x, z - places[0].z));
      const [u, v] = [
        (x - this.index.x0) / TILE,
        (z - this.index.z0) / TILE,
      ] as const;
      const [i, j] = [Math.floor(u), Math.floor(v)];
      const key = `${i}_${j}`;
      if (!this.tileKeys.has(key)) continue;
      const tile = this.tiles.get(key);
      if (typeof tile !== "object") {
        rest++;
        if (!this.firstLanes.has(key)) road++;
      } else if (this.streetKeys.has(key)) {
        const square =
          Math.floor((v - j) * per) * per + Math.floor((u - i) * per);
        const street = tile.streets.get(square);
        if (!street || street === "loading") rest++;
      }
    }
    if (this.paved < far) road++;
    return { road, all: road + rest };
  }

  /** Bring in or drop the kerbs and furniture around the camera. */
  private settleStreets(
    key: string,
    i: number,
    j: number,
    tile: Tile,
    wanted: { score: number; run: () => void }[],
  ) {
    const { pose, goal } = this.controls;
    const x0 = this.index.x0 + i * TILE;
    const z0 = this.index.z0 + j * TILE;
    const near = this.quality.streets * this.reach_;
    const [ax, az] = goal
      ? [goal.x, goal.z]
      : this.speed < 6
        ? [pose.x, pose.z]
        : this.soon();
    const per = TILE / CHUNK;
    for (let square = 0; square < per * per; square++) {
      const x = x0 + ((square % per) + 0.5) * CHUNK;
      const z = z0 + (Math.floor(square / per) + 0.5) * CHUNK;
      const off = (px: number, pz: number, up = pose.altitude) =>
        Math.hypot(
          Math.max(Math.abs(px - x) - CHUNK / 2, 0),
          Math.max(Math.abs(pz - z) - CHUNK / 2, 0),
          up * 0.8,
        );
      const there = off(ax, az, goal?.altitude) + (goal ? 0 : 40);
      const d = Math.min(off(pose.x, pose.z), there);
      const street = tile.streets.get(square);
      if (street && street !== "loading" && d > near * 1.3) {
        this.dropStreet(street);
        tile.streets.delete(square);
      } else if (!street && (goal ? there : d) < near)
        wanted.push({
          score: d * 1.5 - 900,
          run: () => {
            tile.streets.set(square, "loading");
            this.ask(
              { type: "street", i, j, square },
              (i >> 2) + (j >> 2),
              [],
              true,
            ).then(
              (result) => {
                if (this.disposed || this.tiles.get(key) !== tile) return;
                this.addStreet(key, tile, square, result as StreetResult);
              },
              () => {
                // Asked for again at once, a square that cannot be built would
                // keep its place at the head of the queue and all others out.
                window.setTimeout(() => tile.streets.delete(square), PAUSE);
              },
            );
          },
        });
    }
  }

  private addStreet(
    key: string,
    tile: Tile,
    square: number,
    { street, text, letters }: StreetResult,
  ) {
    const make = (data: MeshData | null, material: THREE.Material) => {
      if (!data) return null;
      const mesh = new THREE.Mesh(toGeometry(data), material);
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      return mesh;
    };
    const mesh = make(street, this.materials.street);
    if (mesh) casts(mesh, "small");
    const image = text && letters && this.texture(letters, true);
    if (image) image.colorSpace = THREE.SRGBColorSpace;
    const made = { mesh, text: image && make(text, letteringMaterial(image)) };
    const parts = [mesh, made.text].filter((o) => o !== null);
    this.town.dock.bring(parts, image).then(() => {
      // The tile may have been dropped meanwhile.
      if (this.disposed || this.tiles.get(key) !== tile)
        return this.dropStreet(made);
      for (const o of parts) {
        tile.group.add(o);
        o.updateMatrixWorld(true);
      }
      tile.streets.set(square, made);
      this.shifted = true;
      this.shadowsStale[0] = true;
    });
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

  /**
   * Leafy versions of the plants around the camera, one mesh per kind. The
   * list is gathered anew every few metres and holds only what is in range.
   */
  private settleLeaves() {
    const { pose } = this.controls;
    const range = this.leafReach;
    /** Triangles of leaves in every ten metres of distance. */
    const spent = new Array(Math.ceil(range / 10) + 12).fill(0);
    const slack = 14 + this.speed * 0.5;
    const { x, z, tiles } = this.leafSpot;
    const moved = Math.hypot(pose.x - x, pose.z - z);
    if (moved < slack * 0.6 && tiles === this.changes) return;
    this.leafSpot = { x: pose.x, z: pose.z, tiles: this.changes };
    for (const mesh of this.leafy.values()) mesh.count = 0;
    const gather = (plant: Leafy, p: Float32Array, q: number, at: P2) => {
      let mesh = this.leafy.get(plant);
      if (!mesh || mesh.count === mesh.instanceMatrix.count)
        mesh = this.enlarge(plant, mesh);
      const rows = mesh.instanceMatrix.array as Float32Array;
      const k = mesh.count++;
      upright(rows, k, p, q);
      rows[k * 16 + 12] += at[0];
      rows[k * 16 + 14] += at[1];
    };
    const { altitude } = pose;
    const rock = (d: number) =>
      Math.hypot(d, altitude) < FACETS * thrift.reach ? "boulder" : "stone";
    // Distances are taken through the air: from high up, less ground is near.
    const across = (reach: number) =>
      altitude > reach ? 0 : Math.sqrt(reach ** 2 - altitude ** 2) + slack;
    const leaves = across(range);
    // Boulders are few triangles each and shape the shore from further away.
    const rocks = across(range * 2 + 60);
    const most = Math.max(leaves, rocks);
    for (const [key, tile] of this.tiles) {
      if (typeof tile !== "object") continue;
      const [i, j] = key.split("_").map(Number);
      if (this.reach(i, j, TILE) > most + tile.beyond * 1.5) continue;
      const centre = this.tileCentre(i, j);
      const [cx, cz] = centre;
      for (const { plant, x, z, list, source: p } of tile.groves) {
        const reach = plant === "boulder" ? rocks : leaves;
        const dx = Math.max(Math.abs(pose.x - x) - GROVE / 2, 0);
        const dz = Math.max(Math.abs(pose.z - z) - GROVE / 2, 0);
        if (Math.hypot(dx, dz) > reach) continue;
        const weight = plant === "boulder" ? 0 : this.foliage.weight[plant];
        for (const q of list) {
          const [px, pz] = [p[q] + cx, p[q + 2] + cz];
          const d = Math.hypot(px - pose.x, pz - pose.z);
          if (d >= reach || (weight && isThinned(px, pz))) continue;
          gather(plant === "boulder" ? rock(d) : plant, p, q, centre);
          spent[Math.floor(Math.hypot(d, altitude) / 10)] += weight;
        }
      }
    }
    // In a dense park the leaves end sooner, before they cost too much.
    let [sum, k] = [0, 0];
    while (k < spent.length && sum + spent[k] <= this.quality.leafage)
      sum += spent[k++];
    leafRange.value = Math.min(this.leafReach, Math.max(k * 10, 30));
    const loose = altitude < 60 ? this.scree(pose, 95 + slack) : null;
    if (loose)
      for (let q = 0; q < loose.length; q += 5)
        gather(rock(Math.hypot(loose[q], loose[q + 2])), loose, q, [
          pose.x,
          pose.z,
        ]);
    for (const mesh of this.leafy.values()) {
      const { count, instanceMatrix } = mesh;
      mesh.visible = count > 0;
      if (!count) continue;
      instanceMatrix.addUpdateRange(0, count * 16);
      instanceMatrix.needsUpdate = true;
    }
    this.shadowsStale[2] = true;
    this.shifted = true;
  }

  /** Room for twice as many of a kind around the camera. */
  private enlarge(plant: Leafy, old?: THREE.InstancedMesh) {
    const stony = plant === "boulder" || plant === "stone";
    const mesh = new THREE.InstancedMesh(
      stony ? this.rocks[plant] : this.foliage.near[plant],
      stony ? this.materials.boulder : this.foliage.nearMaterial,
      (old?.instanceMatrix.count ?? 128) * 2,
    );
    mesh.count = old?.count ?? 0;
    // It surrounds the camera, so it is always in view.
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    if (stony) casts(mesh, "small");
    else if (this.rich) {
      casts(mesh, "leaves");
      mesh.customDepthMaterial = this.foliage.leafShadowMaterial;
    }
    if (old) {
      mesh.instanceMatrix.array.set(old.instanceMatrix.array);
      old.removeFromParent();
      old.dispose();
    }
    this.leafy.set(plant, mesh);
    this.scene.add(mesh);
    return mesh;
  }

  /**
   * Loose rock on the slopes of the mountains around the viewer: x and z from
   * there, height, turn and size. The same stones lie there every time.
   */
  private scree(pose: Pose, range: number): Float32Array | null {
    const { x0, z0 } = this.index;
    const bi = Math.floor((pose.x - x0) / BLOCK);
    const bj = Math.floor((pose.z - z0) / BLOCK);
    const block = this.blocks.get(`${bi}_${bj}`);
    if (typeof block !== "object" || !block.relief) return null;
    const [ox, oz] = [x0 + bi * BLOCK, z0 + bj * BLOCK];
    if (strengthAt(block.relief, pose.x - ox, pose.z - oz) > -0.4) return null;
    const cell = 2.3;
    const [i0, j0] = [Math.round(pose.x / cell), Math.round(pose.z / cell)];
    const n = Math.ceil(range / cell);
    const out: number[] = [];
    for (let j = j0 - n; j <= j0 + n; j++)
      for (let i = i0 - n; i <= i0 + n; i++) {
        const [r, s, t] = [hash(i, j), hash(j, i + 11), hash(i + 5, j + 3)];
        const fine = hash(i + 23, j + 41);
        const x = (i + s) * cell;
        const z = (j + t) * cell;
        if (Math.hypot(x - pose.x, z - pose.z) > range) continue;
        // Rocks gather in patches; most are the size of a football.
        const patch = hash(Math.floor(i / 7), Math.floor(j / 7));
        if (r > 0.25 + 0.6 * patch) continue;
        const strength = strengthAt(block.relief, x - ox, z - oz);
        if (strength > -0.4) continue;
        const y = this.bareTerrain(x, z);
        if (y === null) continue;
        const size = 0.07 + 0.8 * fine ** 9 + 0.17 * t;
        out.push(x - pose.x, y - size * 0.15, z - pose.z, r * 50, size);
      }
    return new Float32Array(out);
  }

  private leafy = new Map<Leafy, THREE.InstancedMesh>();
  private rocks = { boulder: boulderGeometry(), stone: stoneGeometry() };
  private leafSpot = { x: -1e9, z: 0, tiles: -1 };
  /** Counts tiles put up and taken down. */
  private changes = 0;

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
            const plot = this.makePlot(result as FitResult);
            this.town.dock.bring(plot.children).then(() => {
              // The tile may have been dropped meanwhile.
              if (this.disposed || !tile.group.parent)
                return this.dropPlot(plot);
              tile.plots.set(key, plot);
              this.addPlot(tile, plot);
            });
          },
          () => {
            this.fitting--;
            tile.plots.delete(key);
          },
        );
      }
  }
  private fitting = 0;

  private makePlot({ solid, glass, spill }: FitResult) {
    const group = new THREE.Group();
    const add = (data: MeshData, material: THREE.Material) => {
      const mesh = new THREE.Mesh(toGeometry(data), material);
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      group.add(mesh);
      return mesh;
    };
    for (const data of solid)
      casts(add(data, this.materials.building), "small");
    if (glass) add(glass, this.materials.rail);
    if (spill) {
      const mesh = add(spill, this.materials.spill);
      mesh.receiveShadow = false;
      mesh.userData.lamp = true;
      const light = new THREE.Mesh(mesh.geometry, this.lampLight.shop);
      light.layers.set(LIT);
      light.matrixAutoUpdate = false;
      group.add(light);
    }
    return group;
  }

  private addPlot(tile: Tile, plot: THREE.Group) {
    this.lightUp(plot);
    this.plots++;
    this.shifted = true;
    tile.group.add(plot);
    plot.updateMatrixWorld(true);
    this.shadowsStale[0] = true;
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
        packing: this.packing,
        roads: this.roadKeys.has(key),
      },
      i + j,
    ).then(
      (result) => {
        if (!this.disposed) this.addBlock(key, result);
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
        this.stale();
      },
      () => {
        tile.dense = null;
      },
    );
  }

  /** Roads of tiles whose houses are still being built: whoever drives needs them first. */
  private firstLanes = new Map<string, THREE.Group>();

  private requestLanes(key: string, i: number, j: number) {
    const wanted = () =>
      !this.disposed &&
      this.tiles.get(key) === "loading" &&
      !this.firstLanes.has(key);
    this.ask<Lanes>({ type: "lanes", i, j }, (i >> 2) + (j >> 2), [], true)
      .then(async ({ roads, structures }) => {
        if (!wanted()) return;
        const group = new THREE.Group();
        const [x, z] = this.tileCentre(i, j);
        group.position.set(x, 0, z);
        for (const [parts, material] of [
          [roads, this.materials.road],
          [structures, this.materials.street],
        ] as const)
          for (const data of parts) {
            const mesh = new THREE.Mesh(toGeometry(data), material);
            mesh.receiveShadow = true;
            if (parts === structures) casts(mesh, "large");
            group.add(mesh);
          }
        group.traverse((o) => {
          o.matrixAutoUpdate = false;
          o.updateMatrix();
        });
        await this.town.dock.bring(group.children);
        this.firstLanes.get(key)?.removeFromParent();
        const late = !wanted();
        this.firstLanes.set(key, group);
        if (late) return this.dropLanes(key);
        this.scene.add(group);
        group.updateMatrixWorld(true);
        this.stale();
        this.sincePlan = 1;
      })
      // The whole tile is on its way and brings them as well.
      .catch(() => {});
  }

  private dropLanes(key: string) {
    const group = this.firstLanes.get(key);
    if (!group) return;
    this.firstLanes.delete(key);
    group.removeFromParent();
    this.town.dock.forget(group.children);
    for (const o of group.children)
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    this.stale();
  }

  private requestTile(key: string, i: number, j: number, near: boolean) {
    this.tiles.set(key, "loading");
    if (near) this.requestLanes(key, i, j);
    this.ask<TileResult>(
      {
        type: "tile",
        i,
        j,
        size: this.quality.paint,
        packing: this.packing,
      },
      (i >> 2) + (j >> 2),
      [],
      true,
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
    }, PAUSE);
  }

  // ----- public controls -----

  /** Height of whatever can be stood on: the ground, a terrace or a raised deck. */
  terrain(x: number, z: number): number | null {
    if (this.bareTerrain(x, z) === null) return null;
    return terraceAt(x, z) ?? footingAt(x, z) ?? this.mapped(x, z);
  }

  /** The ground or a deck of the map, on which models are set. */
  private mapped(x: number, z: number): number | null {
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

  /** Whether any of the picture is on the screen; if not, it is not drawn. */
  get showing() {
    return this.onScreen;
  }
  get closed() {
    return this.disposed;
  }

  // What the sound asks for, see sound/ambience.ts.
  /** Seconds on the clock that wind, waves and fountains keep. */
  get clock() {
    return this.timer;
  }
  get dark() {
    return this.night === 1 ? 1 : 0;
  }
  /** Strength of the rain, light of a flash, and a dust storm, for the ears. */
  get raining() {
    return weatherUniforms.uRain.value.w;
  }
  get flash() {
    return weatherUniforms.uRain.value.z;
  }
  get dusty() {
    return this.weather === "dust" ? 1 : 0;
  }
  /** Strength of dunes at a place, below 0 for rock. */
  dunes(x: number, z: number) {
    const [u, v] = [x - this.index.x0, z - this.index.z0];
    const [i, j] = [Math.floor(u / BLOCK), Math.floor(v / BLOCK)];
    const block = this.blocks.get(`${i}_${j}`);
    return typeof block === "object" && block.relief
      ? strengthAt(block.relief, u - i * BLOCK, v - j * BLOCK)
      : 0;
  }

  /** Resolves once everything around the camera is in place. */
  async settled(limit: number) {
    const end = performance.now() + limit;
    let calm = 0;
    while (calm < 4 && performance.now() < end) {
      await new Promise((done) => setTimeout(done, 200));
      const waiting = this.busy + this.arrived.length > 0;
      const quiet = this.progress > 0.995 && !waiting && !this.town.dock.busy;
      calm = quiet ? calm + 1 : 0;
    }
  }

  setLabels(visible: boolean) {
    this.labelLayer.visible = visible;
  }

  setWeather(weather: Weather) {
    this.weather = weather;
    this.setTime(this.time);
  }
  private weather: Weather = "clear";
  private time: TimeOfDay = "day";

  setTime(time: TimeOfDay) {
    this.time = time;
    const s = under(suns[time], suns.day, this.weather);
    this.rain.set(
      this.weather === "rain",
      s.night === 1 ? 0.35 : s.night ? 0.6 : 1,
    );
    const e = (s.elevation * Math.PI) / 180;
    const a = (s.azimuth * Math.PI) / 180;
    this.sunDirection.set(
      Math.sin(a) * Math.cos(e),
      Math.sin(e),
      -Math.cos(a) * Math.cos(e),
    );
    this.night = s.night;
    shared.uNight.value = s.night;
    // Painted light pales against a sky that is still bright.
    this.materials.pool.opacity = (s.night === 1 ? 0.42 : 0.2) * s.night ** 2;
    this.materials.spill.opacity = 0.36 * s.night;
    // At dusk a lamp is a bright point, not yet a ball of light.
    this.materials.lamp.opacity = s.night ** 1.4;
    this.materials.lamp.size =
      (this.pipeline ? 2.6 : 9) * (0.4 + 0.6 * s.night);
    // The moon lights the night scene but should not be drawn as a sun.
    shared.uSun.value.copy(this.sunDirection);
    shared.uLight.value.copy(this.sunDirection);
    if (s.night === 1) shared.uSun.value.set(0, -1, 0);
    if (s.disc !== undefined) {
      const low = (s.disc * Math.PI) / 180;
      shared.uSun.value
        .set(Math.sin(a), Math.tan(low), -Math.cos(a))
        .normalize();
    }
    shared.uDusk.value.setRGB(...(s.dusk ?? [0, 0, 0]));
    shared.uSky.value.set(s.sky);
    shared.uHorizon.value.set(s.horizon);
    shared.uSeaward.value.set(s.seaward);
    this.sun.color.set(s.sun);
    this.sun.intensity = s.power;
    this.fill.color.set(s.shade);
    shared.uSunColor.value.set(s.sun);
    shared.uDay.value = s.day;
    shared.uAir.value.x = s.haze;
    this.fill.groundColor.set(s.bounce);
    this.fill.intensity = this.calm = s.ambient;
    this.haze.set(s.horizon);
    this.scene.background = this.haze;
    this.renderer.toneMappingExposure = s.exposure;
    this.lightUp(this.scene);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new THREE.Scene();
    const dome = new THREE.Mesh(this.sky.geometry, this.sky.material);
    room.add(dome);
    this.environment?.dispose();
    this.environment = pmrem.fromScene(room, 0, 1, 100);
    // Only the hand-made landmarks need a mirror of the sky.
    this.town.setMood(s.night, this.environment.texture);
    this.stale();
    pmrem.dispose();
  }

  private poseKey() {
    const { x, z, altitude, heading, pitch } = this.controls.pose;
    return `${x},${z},${altitude},${heading},${pitch}`;
  }

  private resize() {
    const width = Math.max(this.canvas.clientWidth, 1);
    const height = Math.max(this.canvas.clientHeight, 1);
    const { quality, pipeline } = this;
    const ratio = Math.min(devicePixelRatio, quality.ratio);
    // Never more pixels than the level allows, however large the screen is.
    const most = Math.min(
      Math.sqrt(quality.pixels / (width * height * ratio ** 2)),
      1,
    );
    const scale = this.governor.effort.scale;
    // The pipeline draws small and sharpens on the way to a full-size screen;
    // without it the canvas itself shrinks.
    this.renderer.setPixelRatio(pipeline ? ratio : ratio * most * scale);
    this.renderer.setSize(width, height, false);
    if (pipeline) {
      const dense = ratio * most;
      // Where pixels are tiny, half the samples smooth edges just as well.
      const samples = dense > 1.4 && quality.share < 0.9 ? 2 : quality.samples;
      pipeline.resize(
        Math.round(width * dense),
        Math.round(height * dense),
        samples,
      );
      pipeline.scale = scale;
    }
    this.camera.aspect = width / height;
    this.labelLayer.resize(width, height, ratio);
  }

  // ----- frame loop -----

  /** Distance within which roads show their full shape. */
  private laneReach() {
    const most = this.quality.tileRadius * this.reach_ * 0.95;
    return this.controls.pose.altitude < 45 ? Math.min(most, 1500) : most;
  }

  /** The same on the ground below the camera. */
  private rim() {
    const { altitude } = this.controls.pose;
    return Math.sqrt(
      Math.max(this.laneReach() ** 2 - (altitude * 0.8) ** 2, 0),
    );
  }

  /** Applies what the governor decided. */
  private ease() {
    const { effort } = this.governor;
    if (this.pipeline) this.pipeline.corners = effort.corners;
    this.reach_ = effort.range;
    this.leafReach = this.quality.leaves * effort.range;
    leafRange.value = Math.min(leafRange.value, this.leafReach);
    this.leafSpot.x = -1e9;
    fitRange.value = this.quality.fit * effort.range;
    this.resize();
  }
  /** Distance up to which plants may show every leaf. */
  private leafReach = 80;
  /** Share of the usual distances, lowered on struggling devices. */
  private reach_ = 1;
  private stillFor = 0;
  private skipped = false;
  private lastPose = "";
  private onScreen = true;
  private lastPlan = 0;

  private frame = (now: number) => {
    if (!this.onScreen) {
      // Keep loading quietly, but draw nothing.
      this.lastFrame = 0;
      this.unpack(0);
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
    // While idling, one drawn frame spans two refreshes.
    if (
      this.lastFrame &&
      !this.arrived.length &&
      this.governor.feed(
        (now - this.lastFrame) / (idle ? 2 : 1),
        this.timer_.last,
      )
    )
      this.ease();
    const dt = this.lastFrame
      ? Math.min((now - this.lastFrame) / 1000, 0.1)
      : 0;
    this.unpack(dt);
    this.town.fade(dt);
    this.nearTowers.work(dt);
    this.lastFrame = now;
    this.timer += dt * this.pace;
    this.sincePlan += dt;
    this.sinceStatus += dt;
    this.sinceShadow += dt;
    const { x: wasX, z: wasZ } = this.controls.pose;
    this.controls.update(dt);
    if (dt > 0) this.track(wasX, wasZ, dt);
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
    shared.uTime.value = this.timer;
    blow(this.timer, this.night === 1 ? 1 : 0, y);
    this.storm(dt);
    this.living.look(this.camera.position);
    this.town.openings.look(camera.position);
    this.placeSun(pose, y);
    this.dressGround(pose);
    if (this.sincePlan > 0.25) {
      this.sincePlan = 0;
      camera.updateMatrixWorld();
      this.plan();
      this.signs.choose(pose.x, pose.z, pose.altitude);
    }
    this.clear.value = Math.min(this.rim(), Math.max(this.paved, 0));
    this.signs.paint();
    const begun = performance.now();
    this.sinceShift += dt;
    if (this.shifted || this.sinceShift > 2) {
      this.shifted = false;
      this.sinceShift = 0;
      this.scene.updateMatrixWorld();
    }
    const { info } = this.renderer;
    info.autoReset = false;
    info.reset();
    this.mirrorCity(pose);
    this.timer_.begin();
    if (this.pipeline) this.pipeline.render(this.scene, camera, this.night);
    else this.renderer.render(this.scene, camera);
    this.timer_.end();
    for (const light of this.lights())
      light.userData.drawn = light.shadow.map !== null;
    this.reflect(pose, key);
    this.figures = {
      code: performance.now() - begun,
      card: this.timer_.last,
      draws: info.render.calls,
      triangles: info.render.triangles,
      scale: this.governor.effort.scale,
      ready: this.progress > 0.99,
    };
    this.drawLabels(pose);
    if (this.sinceStatus > 0.3) {
      this.sinceStatus = 0;
      this.report(pose);
    }
  };

  /** Rain, lightning and the wind of a dust storm. */
  private storm(dt: number) {
    if (this.weather === "dust") {
      windUniforms.uDust.value = 1;
      windUniforms.uWind.value.z *= 1.8;
    }
    if (this.weather !== "rain") return;
    const { fov } = this.camera;
    const high = this.renderer.domElement.height || 1;
    const pixel = (2 * Math.tan((fov * Math.PI) / 360)) / high;
    this.rain.shelter(this.lights());
    const flash = this.rain.update(this.timer, dt, pixel, this.pace < 1);
    weatherUniforms.uRain.value.z = flash * (this.night ? 0.5 : 0.35);
    this.fill.intensity = this.calm * (1 + flash * 1.5);
  }
  private rain = new Rain();
  /** Light of the sky without a flash. */
  private calm = 1;

  /** Extra pictures that light and glass read: lamps from above, the city. */
  private mirrorCity(pose: Pose) {
    const { scene, night, town } = this;
    // A shadow map can only be read once the main picture has filled it.
    if (this.lights().some((l) => l.shadow.map && !l.userData.drawn)) return;
    const late = night === 1;
    if (
      this.modelLamps.update(late, this.camera.position, (x, z) =>
        this.terrain(x, z),
      )
    ) {
      this.gathered++;
      this.stale();
    }
    // On small devices one map has to do.
    const wide = late && this.quality.lamps > 200 && pose.altitude < 1600;
    this.lampLight.update(
      scene,
      pose.x,
      pose.z,
      [night > 0.2 && pose.altitude < 700, wide],
      pose.altitude,
      `${this.changes},${this.plots},${night},${this.gathered}`,
    );
    // Loading comes first; a missing reflection is hardly noticed. One of another hour
    // is, so a change of the light is followed even while work is saved.
    const mood = `${night},${shared.uDusk.value.r},${this.weather}`;
    if (
      this.city &&
      !this.arrived.length &&
      (this.governor.effort.mirror || this.city.outOfDate(mood))
    )
      this.city.update(
        scene,
        this.camera.position,
        `${this.changes >> 1},${mood},${town.changes >> 4}`,
        this.clear,
        mood,
      );
  }
  /** Squares of shop fronts put up so far. */
  private plots = 0;
  /** How often the lamps of models were gathered. */
  private gathered = 0;

  private water = new StillWater();
  private reflected = "";
  private turn = 0;
  /** Lakes and canals mirror the towers, redrawn every other moving frame. */
  private reflect(pose: Pose, key: string) {
    if (this.weather === "rain" && pose.altitude < 45) {
      // Every street is a mirror now, at the height of the ground under the eye.
      const street = this.terrain(pose.x, pose.z);
      const state = `rain,${key},${this.changes},${this.night},${this.town.changes}`;
      if (street === null || state === this.reflected || ++this.turn % 2)
        return;
      if (!this.water.ready(this.renderer, this.scene)) return;
      this.reflected = state;
      this.water.draw(this.renderer, this.scene, this.camera, street, true);
      return;
    }
    const { d, x, z, own } = nearestInland(pose.x, pose.z);
    const level = mirrorLevel(this.camera) ?? own ?? this.terrain(x, z);
    // Whoever stands at the quay looks into the mirror, also while work is saved:
    // it is drawn less often then, and further away left out.
    const saving = this.reach_ < 0.7;
    if (
      d > (saving ? 60 : 450) ||
      pose.altitude > (saving ? 40 : 260) ||
      level === null ||
      !waterInView(this.camera, 700)
    ) {
      shared.uMirrorOn.value = 0;
      this.reflected = "";
      return;
    }
    const state = `${key},${this.changes},${this.night},${this.town.changes}`;
    if (state === this.reflected || ++this.turn % (saving ? 4 : 2)) return;
    if (!this.water.ready(this.renderer, this.scene)) return;
    this.reflected = state;
    this.water.draw(this.renderer, this.scene, this.camera, level);
  }

  /** Smooth speed over ground, which tells what to load next. */
  private track(x: number, z: number, dt: number) {
    const { pose } = this.controls;
    const k = 1 - Math.exp(-dt * 4);
    const [vx, vz] = [(pose.x - x) / dt, (pose.z - z) / dt];
    // A jump across town is not a speed.
    if (Math.hypot(vx, vz) > 12000) return;
    this.going.x += (vx - this.going.x) * k;
    this.going.z += (vz - this.going.z) * k;
    this.speed = Math.hypot(this.going.x, this.going.z);
  }
  private going = { x: 0, z: 0 };
  private speed = 0;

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
   * Aim the shadow maps at the view. A map is redrawn only once the view has
   * moved a good way or the city around it has changed, one map per frame.
   */
  private placeSun(pose: Pose, y: number) {
    const near = THREE.MathUtils.clamp(110 + pose.altitude * 0.85, 130, 1300);
    // Speed blurs detail: the sharpest map grows and is redrawn less often.
    const small = THREE.MathUtils.clamp(20 + this.speed * 0.9, 24, 56);
    const halves = [
      near,
      THREE.MathUtils.clamp(near * 5, 1300, 3400),
      small + pose.altitude,
    ];
    const h = (pose.heading * Math.PI) / 180;
    // Look down and the shadows are needed below, not ahead.
    const flat = Math.cos((Math.min(pose.pitch, 0) * Math.PI) / 180);
    let pick = -1;
    let most = 0;
    const lights = this.lights();
    const spots = lights.map((light, k) => {
      // Sizes step up so small altitude changes do not redraw the map.
      const half = 1.25 ** Math.ceil(Math.log(halves[k]) / Math.log(1.25));
      if (k === 2)
        light.shadow.intensity =
          pose.altitude < 40 && this.quality.close ? 1 : 0;
      const step = half * 0.12;
      const x = Math.round((pose.x + Math.sin(h) * half * 0.78 * flat) / step);
      const z = Math.round((pose.z - Math.cos(h) * half * 0.78 * flat) / step);
      const old = this.shadowSpots[k];
      // The map furthest behind its place goes first.
      let need = Math.max(Math.abs(x - old.x), Math.abs(z - old.z));
      if (old.half !== half) need += 3;
      if (this.shadowsStale[k] && this.sinceShadow > 0.3) need += 0.5;
      if (need > most && light.shadow.intensity > 0) [most, pick] = [need, k];
      return { x, z, half };
    });
    // With nothing else to draw, leaves nearby stir their shadows.
    if (
      pick < 0 &&
      this.quality.motion > 2 &&
      this.pace === 1 &&
      pose.altitude < 15 &&
      lights[2]?.shadow.intensity &&
      ++this.stir % 3 === 0
    )
      pick = 2;
    if (pick < 0) return;
    const light = lights[pick];
    const { x, z, half } = spots[pick];
    const step = half * 0.12;
    this.shadowSpots[pick] = spots[pick];
    this.shadowsStale[pick] = false;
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
    light.shadow.normalBias = (half / light.shadow.mapSize.x) * 2.6;
    light.shadow.map ??= slimMap(
      light.shadow.mapSize.x,
      isReversed(this.renderer),
    );
    light.shadow.needsUpdate = true;
  }
  private stir = 0;
  private shadowSpots = Array.from({ length: 3 }, () => ({
    x: -1e9,
    z: 0,
    half: 0,
  }));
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
    setPacker(null);
    this.renderer.setAnimationLoop(null);
    this.observer.disconnect();
    this.still.removeEventListener("change", this.settleMotion);
    this.watcher.disconnect();
    this.controls.dispose();
    this.canvas.removeEventListener("webglcontextlost", this.contextLost);
    for (const w of this.workers) w.terminate();
    this.town.dispose();
    this.nearTowers.dispose();
    for (const key of [...this.firstLanes.keys()]) this.dropLanes(key);
    for (const [key, t] of this.tiles)
      if (typeof t === "object") this.removeTile(key, t);
    for (const [key, b] of this.blocks)
      if (typeof b === "object") this.removeBlock(key, b);
    for (const { geometry } of this.skyline.values()) geometry.dispose();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    for (const m of Object.values(this.materials)) m.dispose();
    for (const m of this.seeds) m.dispose();
    for (const g of Object.values(this.props)) g.dispose();
    for (const g of this.lamps) g.dispose();
    this.pool.dispose();
    for (const g of Object.values(this.rocks)) g.dispose();
    grids.clear();
    this.lit?.dispose();
    if (shared.uLit.value === this.lit) shared.uLit.value = null;
    this.environment?.dispose();
    this.water.dispose();
    for (const mesh of this.leafy.values()) mesh.dispose();
    this.lampLight.dispose();
    this.modelLamps.dispose();
    this.city?.dispose();
    this.pipeline?.dispose();
    this.foliage.dispose();
    this.detail.dispose();
    this.nearGround.dispose();
    this.flags.dispose();
    this.beacons.dispose();
    this.living.dispose();
    this.rain.dispose();
    this.signs.dispose();
    shared.uNoise.value?.dispose();
    shared.uWaves.value?.dispose();
    this.renderer.dispose();
    // Frees the graphics memory now, not when the page happens to tidy up. A
    // canvas that is still on the page may already serve the next world.
    if (!this.canvas.isConnected) this.renderer.forceContextLoss();
  }
}

/** A shadow map. Only depth is read, so the colour part it needs is slim. */
function slimMap(size: number, reversed: boolean) {
  const depthTexture = new THREE.DepthTexture(
    size,
    size,
    THREE.UnsignedIntType,
  );
  depthTexture.compareFunction = reversed
    ? THREE.GreaterEqualCompare
    : THREE.LessEqualCompare;
  depthTexture.minFilter = THREE.LinearFilter;
  depthTexture.magFilter = THREE.LinearFilter;
  return new THREE.WebGLRenderTarget(size, size, {
    format: THREE.RedFormat,
    depthTexture,
  });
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
    // Roads are lit as level ground. Four bytes for each corner, although three
    // would do: some cards can only read steps of four.
    const normal = new Int8Array((data.position.length / 3) * 4);
    for (let i = 1; i < normal.length; i += 4) normal[i] = 127;
    g.setAttribute("normal", new THREE.BufferAttribute(normal, 4, true));
  }
  // Measured by the worker, as it takes longer than all the rest.
  if (data.ball) {
    const [x, y, z, radius] = data.ball;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), radius);
  } else g.computeBoundingSphere();
  // The card has its own copy, and nothing here looks at the corners again.
  for (const a of [...Object.values(g.attributes), g.index])
    if (a instanceof THREE.BufferAttribute) a.onUpload(letGo);
  return g;
}

const nothing = new Float32Array(0);
/** Its length is kept in `count`. */
function letGo(this: THREE.BufferAttribute) {
  this.array = nothing;
}

/** Puts up many copies of a shape; `place` writes the matrix of each. */
type Crowd = (
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  count: number,
  place: (rows: Float32Array, k: number) => void,
) => THREE.InstancedMesh | null;

/**
 * Writes the matrix of something that stands upright, x, y, z, turn and size from
 * `p[q]` on, over that of another such thing. A tile brings thousands of them, for
 * which three.js takes much longer.
 */
function upright(
  rows: Float32Array,
  k: number,
  p: ArrayLike<number>,
  q: number,
  wide = p[q + 4],
  high = wide,
  deep = wide,
) {
  const [s, c] = [Math.sin(p[q + 3]), Math.cos(p[q + 3])];
  const at = k * 16;
  rows[at] = c * wide;
  rows[at + 2] = -s * wide;
  rows[at + 5] = high;
  rows[at + 8] = s * deep;
  rows[at + 10] = c * deep;
  rows[at + 12] = p[q];
  rows[at + 13] = p[q + 1];
  rows[at + 14] = p[q + 2];
}

/** A ball around all copies of a shape. */
function ballOf(rows: Float32Array, geometry: THREE.BufferGeometry) {
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  const { center, radius } = geometry.boundingSphere ?? new THREE.Sphere();
  const spots = new Float32Array((rows.length / 16) * 3);
  let most = 0;
  for (let at = 0, to = 0; at < rows.length; at += 16) {
    for (let k = at; k < at + 12; k += 4)
      most = Math.max(most, rows[k] ** 2 + rows[k + 1] ** 2 + rows[k + 2] ** 2);
    spots[to++] = rows[at + 12];
    spots[to++] = rows[at + 13];
    spots[to++] = rows[at + 14];
  }
  const [x, y, z, reach] = ballAround(spots);
  return new THREE.Sphere(
    new THREE.Vector3(x, y, z),
    reach + (center.length() + radius) * Math.sqrt(most),
  );
}

/** Sorts things of a tile (x, y, z, turn, size) into squares of `size` metres. */
function squares(p: Float32Array, size: number) {
  const found = new Map<number, { x: number; z: number; list: number[] }>();
  for (let q = 0; q < p.length; q += 5) {
    const u = Math.floor((p[q] + TILE / 2) / size);
    const v = Math.floor((p[q + 2] + TILE / 2) / size);
    // The longest breakwaters reach far beyond their tile.
    const key = (u + 128) * 256 + v + 128;
    const known = found.get(key);
    if (known) known.list.push(q);
    else
      found.set(key, {
        x: (u + 0.5) * size - TILE / 2,
        z: (v + 0.5) * size - TILE / 2,
        list: [q],
      });
  }
  return found.values();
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
  if (mesh.aStill)
    fine.setAttribute(
      "aStill",
      new THREE.BufferAttribute(mesh.aStill, 1, true),
    );
  const coarse = new THREE.BufferGeometry();
  for (const [name, data] of Object.entries(fine.attributes))
    coarse.setAttribute(name, data);
  fine.setIndex(gridIndex(n, 1));
  coarse.setIndex(gridIndex(n, 4));
  fine.computeBoundingSphere();
  coarse.boundingSphere = fine.boundingSphere;
  for (const a of Object.values(fine.attributes))
    if (a instanceof THREE.BufferAttribute) a.onUpload(letGo);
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

/** The heads of street lamps, one point each. */
function lampPoints() {
  const material = new THREE.PointsMaterial({
    vertexColors: true,
    size: 9,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    map: glowTexture(),
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vOff;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvOff = smoothstep(30., 170., -mvPosition.z);",
      );
    // Close by, the head itself dazzles and its glare fades softly round it; a ball of
    // light as wide as its glow would hang there. Further off the two run together.
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vOff;")
      .replace(
        "#include <map_particle_fragment>",
        `#include <map_particle_fragment>
float r_ = length(gl_PointCoord - .5) * 2.;
diffuseColor.a = mix(opacity * (exp(-r_ * r_ * 34.) + .06 * pow(max(1. - r_, 0.), 2.5)), diffuseColor.a, vOff);`,
      );
  };
  return material;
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
