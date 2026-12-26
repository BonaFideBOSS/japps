// Place names drawn on a 2D canvas over the scene.
import * as THREE from "three";
import type { Pose } from "./places";

export interface Label {
  x: number;
  y: number;
  z: number;
  text: string;
  kind: "place" | "landmark" | "district";
  weight: number;
}

const LIMIT = 34;

export class LabelLayer {
  visible = true;
  private ctx: CanvasRenderingContext2D | null;
  private width = 1;
  private height = 1;
  private chosen: Label[] = [];
  private refresh = 0;
  private point = new THREE.Vector3();
  private empty = true;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d");
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width;
    this.height = height;
    this.canvas.width = width * ratio;
    this.canvas.height = height * ratio;
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  draw(camera: THREE.PerspectiveCamera, lists: Label[][], pose: Pose) {
    const ctx = this.ctx;
    if (!ctx || (!lists.length && this.empty)) return;
    ctx.clearRect(0, 0, this.width, this.height);
    this.empty = !lists.length;
    if (this.empty) return;
    camera.updateMatrixWorld();
    if (this.refresh-- <= 0) {
      this.refresh = 10;
      this.chosen = this.choose(camera, lists, pose);
    }
    const used: [number, number, number, number][] = [];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const label of this.chosen) {
      const p = this.point.set(label.x, label.y, label.z).project(camera);
      const behind = camera.reversedDepth ? p.z < 0 : p.z > 1;
      if (behind || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) continue;
      const x = ((p.x + 1) / 2) * this.width;
      const y = ((1 - p.y) / 2) * this.height;
      const big = label.kind !== "place";
      ctx.font = `${big ? 700 : 600} ${big ? 13 : 11.5}px system-ui, sans-serif`;
      const w = ctx.measureText(label.text).width / 2 + 7;
      const h = big ? 11 : 9.5;
      if (
        used.some(
          (u) =>
            Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - y) < u[3] + h + 2,
        )
      )
        continue;
      used.push([x, y, w, h]);
      ctx.fillStyle =
        label.kind === "landmark"
          ? "rgba(33,26,48,.88)"
          : label.kind === "district"
            ? "rgba(33,26,48,.55)"
            : "rgba(255,255,255,.86)";
      ctx.beginPath();
      ctx.roundRect(x - w, y - h, w * 2, h * 2, 6);
      ctx.fill();
      ctx.fillStyle =
        label.kind === "landmark"
          ? "#ffd98c"
          : label.kind === "district"
            ? "#ffffff"
            : "#2a2238";
      ctx.fillText(label.text, x, y + 0.5);
      if (used.length >= LIMIT) break;
    }
  }

  private choose(
    camera: THREE.PerspectiveCamera,
    lists: Label[][],
    pose: Pose,
  ) {
    const range = {
      place: 380 + pose.altitude * 1.4,
      landmark: 5000 + pose.altitude * 6,
      // District names only help from above.
      district: pose.altitude < 150 ? 0 : 1500 + pose.altitude * 5,
    };
    const found: [number, Label][] = [];
    const forward = camera.getWorldDirection(new THREE.Vector3());
    for (const list of lists)
      for (const l of list) {
        const dx = l.x - pose.x;
        const dz = l.z - pose.z;
        const d = Math.hypot(dx, dz);
        const reach = range[l.kind];
        if (d > reach || dx * forward.x + dz * forward.z < -pose.altitude)
          continue;
        found.push([
          d / reach -
            l.weight * (l.kind === "district" ? 0.16 : 0.35) -
            (l.kind === "landmark" ? 3 : 0),
          l,
        ]);
      }
    return found
      .sort((a, b) => a[0] - b[0])
      .slice(0, 260)
      .map((f) => f[1]);
  }
}
