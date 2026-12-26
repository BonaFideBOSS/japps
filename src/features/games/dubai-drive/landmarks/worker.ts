/// <reference lib="webworker" />

// Builds the hand-made models away from the page, see crew.ts.
import * as THREE from "three";
import { standIns } from "../foliage";
import { Crew, type Order } from "./crew";
import { commonSkins } from "./stock";

// Signs and painted ground are drawn as a page would draw them.
Object.assign(self, {
  document: { createElement: () => new OffscreenCanvas(1, 1) },
});

let crew: Crew | null = null;
self.onmessage = ({ data }: MessageEvent<Order & { leaves?: number }>) => {
  // What the page has as well only needs to bear the same name here.
  crew ??= new Crew(
    {
      structure: new THREE.MeshStandardMaterial(),
      ...commonSkins(),
      ...standIns(data.leaves ?? 1),
    },
    (answer, given = []) => self.postMessage(answer, given),
  );
  crew.hear(data);
};
