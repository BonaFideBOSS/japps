// Streams the city around the camera and draws it.
import * as THREE from "three";
import { Beacons, cornersOf, TALL } from "./beacons";
import { MemoryMeter } from "./bench";
import { CardTimer } from "./card-timer";
import type { Packing } from "./compress";
import { FreeCamera } from "./controls";
import { deckHeight, decks } from "./decks";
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
import { fetchPacked } from "./format";
import type { Fitout, MeshData, TileData } from "./geometry";
import { Governor } from "./governor";
import { BLOCK, heightAt, type MapIndex, STEP, TILE, toLatLon } from "./grid";
import { type Label, LabelLayer } from "./labels";
import { LampLight, onlyFar } from "./lamp-light";
import { Town } from "./landmarks/town";
import { casts, LIT, REFLECTED, shadowLayers, thrift } from "./layers";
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
import { hash } from "./mesh";
import { NearGround } from "./near-ground";
import { outdoorGeometries } from "./outdoor";
import { setPacker, toTexture } from "./pictures";
import { Pipeline } from "./pipeline";
import { landmarks, type Pose } from "./places";
import {
  lampGeometries,
  mosqueGeometries,
  propGeometries,
  propMaterial,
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
import { around, blow, rest, windUniforms } from "./wind";
import type {
  BlockResult,
  Picture,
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
    bounce: "#a88c66",
    night: 0,
    exposure: 0.9,
    haze: 1.4e-4,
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
  },
  night: {
    elevation: 38,
    azimuth: 140,
    sun: "#9fb0d0",
    power: 0.07,
    sky: "#080c16",
    horizon: "#15120f",
    seaward: "#0b0d13",
    ambient: 0.3,
    shade: "#edeeef",
    bounce: "#a86a30",
    night: 1,
    exposure: 2.35,
    haze: 9e-5,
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
/** Everything that is gathered anew around the camera. */
const LEAFY = [...PLANTS.map(([, plant]) => plant), "boulder"] as const;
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
  near: THREE.Object3D[];
  /** Small things on roofs. */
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
  /** Hand-made models and what stands in for them. */
  private town: Town;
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
    });
    if (rich && Pipeline.fits(this.renderer))
      this.pipeline = new Pipeline(this.renderer, quality);
    // With a real glow around bright things, lamps shrink to their true size.
    if (this.pipeline) this.materials.lamp.color.setScalar(7);
    this.timer_ = new CardTimer(
      this.renderer.getContext() as WebGL2RenderingContext,
    );
    this.lampLight = new LampLight(this.renderer, quality);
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
    this.scene.add(this.beacons.points);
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
    });

    for (const [i, j, kind] of index.blocks)
      this.blockKinds.set(`${i}_${j}`, kind);
    for (const [i, j] of index.tiles) this.tileKeys.add(`${i}_${j}`);
    for (const [i, j] of index.roads) this.roadKeys.add(`${i}_${j}`);
    this.streetKeys = new Set(index.streets);
    this.town = this.foundTown(quality.foliage.full);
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
    // Leave cores for the page, the browser and later the physics.
    const helpers = Math.min(
      Math.max(Math.floor((navigator.hardwareConcurrency ?? 4) / 3), 2),
      4,
    );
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
    show(this.boulder, m.boulder, true);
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
      if (this.arrived.length) this.unpack(0);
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
      ground: (x, z, lift) =>
        lift ? this.bareTerrain(x, z) : this.terrain(x, z),
      onChange: () => this.stale(),
      onLost: () =>
        this.fail("Part of the map did not load. Check your connection."),
    });
  }

  /** Hand over at most one finished piece per frame, so none feels heavy. */
  private unpack(dt: number) {
    const data = this.arrived.shift();
    // Quiet frames add hand-made landmarks, for as long as nobody would notice.
    if (!data) return this.town.work(dt);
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

  private addHorizon() {
    const { nx, ny, x0, z0 } = this.index;
    const photo = { value: null as THREE.Texture | null };
    this.pack({ file: "overview.webp", wide: 2048, high: 1024 }).then(
      (image) => {
        if (this.disposed) return;
        photo.value = this.texture(image, true);
        this.city?.forget();
      },
      () => this.fail("Part of the map did not load. Check your connection."),
    );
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
    const plane = new THREE.Mesh(geometry, horizonMaterial(photo));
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
      const poles = readPoles(await (await fetch(`${BASE}/flags.json`)).json());
      if (this.disposed) return;
      this.flags.raise(poles);
      this.settleFlags();
    } catch {
      // A city without flags is still a city.
    }
  }
  private beacons = new Beacons();
  /** Flagpoles and warning lights stand on the ground that is known by now. */
  private settleFlags() {
    this.flags.settle((x, z) => this.terrain(x, z));
    this.beacons.settle((x, z) => this.bareTerrain(x, z));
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
    if (result.roads) {
      const roads = new THREE.Mesh(
        toGeometry(result.roads),
        this.materials.farRoad,
      );
      roads.layers.enable(REFLECTED);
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
    for (let k = 0; k < 4; k++)
      this.settleSkyline(`${bi * 2 + (k & 1)}_${bj * 2 + (k >> 1)}`, heights);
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
    this.signs.add(key, x, z, tile);
    add(tile.walls, this.materials.structure, "tiny");
    const lanes = tile.roads.flatMap(
      (data) => add(data, this.materials.road, null) ?? [],
    );
    const lids = add(tile.lids, this.materials.lid, null);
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
    PLANTS.forEach(([kind, plant], slot) => {
      const p = tile.points[kind];
      if (!p) return;
      const size = plantSize(plant);
      const cells = new Map<number, number[]>();
      for (let q = 0; q < p.length; q += 5) {
        const u = Math.floor((p[q] + TILE / 2) / GROVE);
        const v = Math.floor((p[q + 2] + TILE / 2) / GROVE);
        const cell = cells.get(v * 16 + u);
        if (cell) cell.push(q);
        else cells.set(v * 16 + u, [q]);
        const part = (p[q] > 0 ? 1 : 0) + (p[q + 2] > 0 ? 2 : 0);
        stands[part][size].push([p, q, slot]);
      }
      for (const [cell, list] of cells)
        groves.push({
          plant,
          list,
          source: p,
          x: x - TILE / 2 + ((cell % 16) + 0.5) * GROVE,
          z: z - TILE / 2 + (Math.floor(cell / 16) + 0.5) * GROVE,
        });
    });
    const rocks = tile.points[BOULDER];
    if (rocks) {
      const cells = new Map<number, number[]>();
      for (let q = 0; q < rocks.length; q += 5) {
        const u = Math.floor((rocks[q] + TILE / 2) / GROVE);
        const v = Math.floor((rocks[q + 2] + TILE / 2) / GROVE);
        const cell = cells.get(v * 16 + u) ?? [];
        cells.set(v * 16 + u, cell);
        cell.push(q);
      }
      for (const [cell, list] of cells)
        groves.push({
          plant: "boulder",
          list,
          source: rocks,
          x: x - TILE / 2 + ((cell % 16) + 0.5) * GROVE,
          z: z - TILE / 2 + (Math.floor(cell / 16) + 0.5) * GROVE,
        });
    }
    const woods: Tile["woods"] = [];
    for (const sizes of stands) {
      const stand = sizes.flat();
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
      if (!plants) continue;
      const slots = new Float32Array(stand.length * 3);
      stand.forEach(([, , slot], k) => {
        slots[k * 3] = slot;
      });
      plants.instanceColor = new THREE.InstancedBufferAttribute(slots, 3);
      plants.customDepthMaterial = this.foliage.shadowMaterial;
      plants.receiveShadow = true;
      plants.layers.set(0);
      casts(plants, "standIn");
      // The quads grow to the size of each plant in the shader.
      if (plants.boundingSphere) plants.boundingSphere.radius += 14;
      const tall = sizes[0].length;
      woods.push({
        mesh: plants,
        counts: [tall, tall + sizes[1].length, stand.length],
      });
    }
    for (const [kind, name] of EDGING) {
      const p = tile.points[kind];
      if (!p) continue;
      // Hedges are drawn whole, so only those of nearby squares.
      const cells = new Map<number, number[]>();
      for (let q = 0; q < p.length; q += 5) {
        const cell =
          Math.floor((p[q] + TILE / 2) / 500) * 8 +
          Math.floor((p[q + 2] + TILE / 2) / 500);
        const list = cells.get(cell) ?? [];
        cells.set(cell, list);
        list.push(q);
      }
      for (const list of cells.values()) {
        const row = instance(
          this.foliage.edging[name],
          this.foliage.edgingMaterial,
          list.length,
          (k) => {
            const q = list[k];
            at.fromArray(p, q);
            turn.setFromAxisAngle(up, p[q + 3]);
            size.set(1, p[q + 4], p[q + 4]);
          },
        );
        if (!row) continue;
        row.receiveShadow = true;
        row.castShadow &&= name === "hedge";
        close.push({ mesh: row, reach: 480, rise: 2 });
      }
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
    // Shops and offices stay searchable; shops show their name on the front.
    const labels = all.filter((label, k) => floats(l[k * 5 + 3], label.text));
    const texture = paint && this.texture(paint, true);
    const cover = surface && this.texture(surface, true);
    this.tiles.set(key, {
      group,
      streets: new Map(),
      plots: new Map(),
      groves,
      near,
      close,
      woods,
      lanes,
      girders,
      data: { streetPoints: tile.streetPoints, streets: tile.streets },
      paint: texture,
      surface: cover,
      labels,
    });
    this.applyPaint(key, texture, cover);
    for (const o of group.children)
      if (o instanceof THREE.Mesh && o.material === this.materials.building)
        mirrored(o);
    this.hideBoxes(i, j, true);
    this.changes++;
    this.stale();
    // Before it is drawn, or all its small parts would go to the card at once.
    this.sincePlan = 1;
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
      if (mesh) {
        mesh.userData.post = true;
        near.push(mesh);
      }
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
    if (pool) {
      for (let n = 0; n < pools.length / 5; n++)
        pool.setColorAt(n, pools[n * 5 + 4] ? white : amber);
      // The same squares, seen from above, make the map of lamp light.
      const light = new THREE.InstancedMesh(
        this.pool,
        this.lampLight.lamp,
        pool.count,
      );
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

  /** Whether any of a mesh of tile `i`, `j` lies within so many metres. */
  private within(mesh: THREE.Mesh, i: number, j: number, metres: number) {
    const { center, radius } =
      (mesh instanceof THREE.InstancedMesh
        ? mesh.boundingSphere
        : mesh.geometry.boundingSphere) ?? NOWHERE;
    const { x, z } = this.controls.pose;
    const [cx, cz] = this.tileCentre(i, j);
    return Math.hypot(center.x + cx - x, center.z + cz - z) < radius + metres;
  }

  private plan() {
    const { pose, goal } = this.controls;
    const radius =
      this.quality.blockRadius * this.reach_ + Math.min(pose.altitude, 9000);
    // From the street, houses hide most of what lies further away.
    const low = pose.altitude < 45;
    const lanes = this.laneReach();
    // The rim of the coarse roads moves with every picture, this plan does not.
    const slack = 40 + this.speed * 0.5;
    const wanted: { score: number; run: () => void }[] = [];
    const cam = this.camera.position;
    const small = this.leastSize;
    this.view.setFromProjectionMatrix(
      this.viewing.multiplyMatrices(
        this.camera.projectionMatrix,
        this.camera.matrixWorldInverse,
      ),
    );
    const raising = this.town.plan(
      cam,
      small,
      this.quality.models,
      this.view,
      goal && new THREE.Vector3(goal.x, goal.altitude, goal.z),
    );
    let pending = raising ? 1 : 0;
    let ready = 0;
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
            score: flat,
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
          for (const o of state.lanes)
            o.visible = d < lanes && this.within(o, i, j, lanes + slack);
          for (const { mesh, x, z } of state.girders)
            mesh.visible = !this.town.carries(x, z);
          const lamps = (low ? 800 : 1300) * Math.max(thrift.reach, 0.8);
          for (const o of state.near) {
            o.visible = d < lamps;
            // Down here the same posts among the street furniture cast shadows.
            if (o.userData.post) o.castShadow = pose.altitude > 100;
          }
          for (const { mesh, reach, rise } of state.close) {
            const far = reach * thrift.reach + pose.altitude * rise;
            mesh.visible = this.within(mesh, i, j, far);
          }
          for (const { mesh, counts } of state.woods) {
            const { center, radius } = mesh.boundingSphere ?? NOWHERE;
            const [cx, cz] = this.tileCentre(i, j);
            const far =
              Math.hypot(center.x + cx - pose.x, center.z + cz - pose.z) -
              radius;
            const small = far < 260 * thrift.reach ? 2 : 1;
            mesh.count = counts[far < 900 * thrift.reach ? small : 0];
          }
          if (
            Math.min(d, then) < this.quality.streets * 1.4 &&
            this.streetKeys.has(key)
          )
            this.settleStreets(key, i, j, state, wanted);
          this.settlePlots(state, i, j);
        }
      } else if (then < radius) {
        pending++;
        if (
          !state &&
          typeof this.blocks.get(`${i >> 2}_${j >> 2}`) === "object"
        )
          wanted.push({
            score: then * 0.8 - 500,
            run: () => this.requestTile(key, i, j),
          });
      }
    }
    wanted.sort((a, b) => a.score - b.score);
    for (const w of wanted.slice(0, Math.max(0, 5 - this.busy))) w.run();
    this.progress = ready + pending ? ready / (ready + pending) : 1;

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
  private view = new THREE.Frustum();
  private viewing = new THREE.Matrix4();
  /** Radius per metre of distance below which a part cannot be made out. */
  private get leastSize() {
    return 0.0024 / thrift.reach;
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
    this.shifted = true;
    const mesh = make(result.street, this.materials.street);
    if (mesh) casts(mesh, "small");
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
    const near = new Map<
      Grove["plant"],
      [Float32Array, number, number, number][]
    >();
    // Distances are taken through the air: from high up, less ground is near.
    const across = (reach: number) =>
      pose.altitude > reach
        ? 0
        : Math.sqrt(reach ** 2 - pose.altitude ** 2) + slack;
    const leaves = across(range);
    // Boulders are few triangles each and shape the shore from further away.
    const rocks = across(range * 2 + 60);
    const most = Math.max(leaves, rocks);
    for (const [key, tile] of this.tiles) {
      if (typeof tile !== "object") continue;
      const [i, j] = key.split("_").map(Number);
      if (this.reach(i, j, TILE) > most) continue;
      const [cx, cz] = this.tileCentre(i, j);
      for (const { plant, x, z, list, source: p } of tile.groves) {
        const reach = plant === "boulder" ? rocks : leaves;
        const dx = Math.max(Math.abs(pose.x - x) - GROVE / 2, 0);
        const dz = Math.max(Math.abs(pose.z - z) - GROVE / 2, 0);
        if (Math.hypot(dx, dz) > reach) continue;
        const all = near.get(plant) ?? [];
        near.set(plant, all);
        const weight = plant === "boulder" ? 0 : this.foliage.weight[plant];
        for (const q of list) {
          const [px, pz] = [p[q] + cx, p[q + 2] + cz];
          const d = Math.hypot(px - pose.x, pz - pose.z);
          if (d >= reach || (weight && isThinned(px, pz))) continue;
          all.push([p, q, cx, cz]);
          spent[Math.floor(Math.hypot(d, pose.altitude) / 10)] += weight;
        }
      }
    }
    // In a dense park the leaves end sooner, before they cost too much.
    let [sum, k] = [0, 0];
    while (k < spent.length && sum + spent[k] <= this.quality.leafage)
      sum += spent[k++];
    leafRange.value = Math.min(this.leafReach, Math.max(k * 10, 30));
    const loose = pose.altitude < 60 ? this.scree(pose, 95 + slack) : null;
    if (loose) {
      const all = near.get("boulder") ?? [];
      near.set("boulder", all);
      for (let q = 0; q < loose.length; q += 5)
        all.push([loose, q, pose.x, pose.z]);
    }
    const matrix = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const at = new THREE.Vector3();
    const size = new THREE.Vector3();
    for (const plant of LEAFY) {
      const all = near.get(plant) ?? [];
      let mesh = this.leafy.get(plant);
      if (all.length > (mesh?.instanceMatrix.count ?? 0)) {
        mesh?.removeFromParent();
        mesh?.dispose();
        mesh = new THREE.InstancedMesh(
          plant === "boulder" ? this.boulder : this.foliage.near[plant],
          plant === "boulder"
            ? this.materials.boulder
            : this.foliage.nearMaterial,
          Math.ceil(all.length * 1.5) + 8,
        );
        // It surrounds the camera, so it is always in view.
        mesh.frustumCulled = false;
        mesh.receiveShadow = true;
        if (plant === "boulder") casts(mesh, "small");
        else if (this.rich) {
          casts(mesh, "leaves");
          mesh.customDepthMaterial = this.foliage.leafShadowMaterial;
        }
        this.leafy.set(plant, mesh);
        this.scene.add(mesh);
      }
      if (!mesh) continue;
      all.forEach(([p, q, cx, cz], k) => {
        turn.setFromAxisAngle(up, p[q + 3]);
        at.set(p[q] + cx, p[q + 1], p[q + 2] + cz);
        mesh.setMatrixAt(k, matrix.compose(at, turn, size.setScalar(p[q + 4])));
      });
      mesh.count = all.length;
      mesh.visible = all.length > 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
    this.shadowsStale[2] = true;
    this.shifted = true;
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

  private leafy = new Map<Grove["plant"], THREE.InstancedMesh>();
  private boulder = boulderGeometry();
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
      if (material !== this.materials.rail) casts(mesh, "small");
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
      const light = new THREE.Mesh(mesh.geometry, this.lampLight.shop);
      light.layers.set(LIT);
      light.matrixAutoUpdate = false;
      group.add(light);
    }
    this.plots++;
    this.shifted = true;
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
        packing: this.packing,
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
        this.stale();
      },
      () => {
        tile.dense = null;
      },
    );
  }

  private requestTile(key: string, i: number, j: number) {
    this.tiles.set(key, "loading");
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
      const quiet = this.progress > 0.995 && !this.busy && !this.arrived.length;
      calm = quiet ? calm + 1 : 0;
    }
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
    // Painted light pales against a sky that is still bright.
    this.materials.pool.opacity = 0.2 * s.night ** 2;
    this.materials.spill.opacity = 0.36 * s.night;
    // At dusk a lamp is a bright point, not yet a ball of light.
    this.materials.lamp.opacity = s.night ** 1.4;
    this.materials.lamp.size =
      (this.pipeline ? 2.6 : 9) * (0.4 + 0.6 * s.night);
    // The moon lights the night scene but should not be drawn as a sun.
    shared.uSun.value.copy(this.sunDirection);
    shared.uLight.value.copy(this.sunDirection);
    if (time === "night") shared.uSun.value.set(0, -1, 0);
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
    shared.uDay.value = time === "day" ? 1 : time === "sunset" ? 0.5 : 0.03;
    shared.uAir.value.x = s.haze;
    this.fill.groundColor.set(s.bounce);
    this.fill.intensity = s.ambient;
    this.haze.set(s.horizon);
    this.scene.background = this.haze;
    this.renderer.toneMappingExposure = s.exposure;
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
    this.clear.value = Math.sqrt(
      Math.max(this.laneReach() ** 2 - (pose.altitude * 0.8) ** 2, 0),
    );
    shared.uTime.value = this.timer;
    blow(this.timer, this.night === 1 ? 1 : 0, y);
    this.town.openings.look(camera.position);
    this.placeSun(pose, y);
    this.dressGround(pose);
    if (this.sincePlan > 0.25) {
      this.sincePlan = 0;
      camera.updateMatrixWorld();
      this.plan();
      this.signs.choose(pose.x, pose.z, pose.altitude);
    }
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

  /** Extra pictures that light and glass read: lamps from above, the city. */
  private mirrorCity(pose: Pose) {
    const { scene, night, town } = this;
    // A shadow map can only be read once the main picture has filled it.
    if (this.lights().some((l) => l.shadow.map && !l.userData.drawn)) return;
    this.lampLight.update(
      scene,
      pose.x,
      pose.z,
      night > 0.2 && pose.altitude < 700,
      `${this.changes},${this.plots},${night}`,
    );
    // Loading comes first; a missing reflection is hardly noticed.
    if (this.city && this.governor.effort.mirror && !this.arrived.length)
      this.city.update(
        scene,
        this.camera.position,
        `${this.changes >> 1},${night},${town.changes >> 4}`,
        this.clear,
      );
  }
  /** Squares of shop fronts put up so far. */
  private plots = 0;

  private water = new StillWater();
  private reflected = "";
  private turn = 0;
  /** Lakes and canals mirror the towers, redrawn every other moving frame. */
  private reflect(pose: Pose, key: string) {
    const { d, x, z, own } = nearestInland(pose.x, pose.z);
    const level = own ?? this.terrain(x, z);
    if (
      d > 450 ||
      pose.altitude > 260 ||
      this.reach_ < 0.7 ||
      level === null ||
      !waterInView(this.camera, 700)
    ) {
      shared.uMirrorOn.value = 0;
      this.reflected = "";
      return;
    }
    const state = `${key},${this.changes},${this.night},${this.town.changes}`;
    if (state === this.reflected || ++this.turn % 2) return;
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
    light.shadow.map ??= slimMap(light.shadow.mapSize.x);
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
    this.boulder.dispose();
    grids.clear();
    this.environment?.dispose();
    this.water.dispose();
    for (const mesh of this.leafy.values()) mesh.dispose();
    this.lampLight.dispose();
    this.city?.dispose();
    this.pipeline?.dispose();
    this.foliage.dispose();
    this.detail.dispose();
    this.nearGround.dispose();
    this.flags.dispose();
    this.beacons.dispose();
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
function slimMap(size: number) {
  const depthTexture = new THREE.DepthTexture(
    size,
    size,
    THREE.UnsignedIntType,
  );
  depthTexture.compareFunction = THREE.LessEqualCompare;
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
    // Roads are lit as level ground.
    const normal = new Int8Array(data.position.length);
    for (let i = 1; i < normal.length; i += 3) normal[i] = 127;
    g.setAttribute("normal", new THREE.BufferAttribute(normal, 3, true));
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
