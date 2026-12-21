// A small orthographic renderer for a solid, rounded die. All geometry is
// generated once; only its orientation and lighting change during a roll.
type Vector = readonly [number, number, number];
export type Rotation = { x: number; y: number; z: number };

type Face = {
  normal: Vector;
  right: Vector;
  down: Vector;
  pips: readonly number[];
  rotation: Rotation;
};

const faces: readonly Face[] = [
  {
    normal: [0, 0, 1],
    right: [1, 0, 0],
    down: [0, 1, 0],
    pips: [4],
    rotation: { x: 0, y: 0, z: 0 },
  },
  {
    normal: [0, -1, 0],
    right: [1, 0, 0],
    down: [0, 0, 1],
    pips: [0, 8],
    rotation: { x: -90, y: 0, z: 0 },
  },
  {
    normal: [1, 0, 0],
    right: [0, 0, -1],
    down: [0, 1, 0],
    pips: [0, 4, 8],
    rotation: { x: 0, y: -90, z: 0 },
  },
  {
    normal: [-1, 0, 0],
    right: [0, 0, 1],
    down: [0, 1, 0],
    pips: [0, 2, 6, 8],
    rotation: { x: 0, y: 90, z: 0 },
  },
  {
    normal: [0, 1, 0],
    right: [1, 0, 0],
    down: [0, 0, -1],
    pips: [0, 2, 4, 6, 8],
    rotation: { x: 90, y: 0, z: 0 },
  },
  {
    normal: [0, 0, -1],
    right: [1, 0, 0],
    down: [0, -1, 0],
    pips: [0, 2, 3, 5, 6, 8],
    rotation: { x: 180, y: 0, z: 0 },
  },
];

export const dieRollDuration = 780;

export function settledRotation(value: number): Rotation {
  return faces[value - 1].rotation;
}

export function rollRotation(
  from: Rotation,
  value: number,
  progress: number,
): Rotation {
  const target = settledRotation(value);
  const t = Math.max(0, Math.min(1, progress));
  const ease = 1 - (1 - t) ** 2.5;
  return {
    x: from.x + (target.x + 720 - from.x) * ease,
    y: from.y + (target.y + 720 - from.y) * ease,
    z: from.z * (1 - ease) + Math.sin(t * Math.PI * 4) * 14 * (1 - t),
  };
}

const radians = (degrees: number) => (degrees * Math.PI) / 180;

function normalize(v: Vector): Vector {
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
}

function dot(a: Vector, b: Vector) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function rotate(rotation: Rotation) {
  const [sx, sy, sz] = [rotation.x, rotation.y, rotation.z].map((angle) =>
    Math.sin(radians(angle)),
  );
  const [cx, cy, cz] = [rotation.x, rotation.y, rotation.z].map((angle) =>
    Math.cos(radians(angle)),
  );
  return ([x, y, z]: Vector): Vector => {
    const y1 = y * cx - z * sx;
    const z1 = y * sx + z * cx;
    const x2 = x * cy + z1 * sy;
    const z2 = -x * sy + z1 * cy;
    return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
  };
}

// A slight camera tilt shows the upper and side edges while keeping the
// result face nearly square and its pips easy to count.
const tilt = rotate({ x: -12, y: 15, z: 0 });
function orient(rotation: Rotation) {
  const spin = rotate(rotation);
  return (point: Vector) => tilt(spin(point));
}

export function facingValue(rotation: Rotation) {
  const transform = orient(rotation);
  let closest = 0;
  for (let i = 1; i < faces.length; i++) {
    if (transform(faces[i].normal)[2] > transform(faces[closest].normal)[2])
      closest = i;
  }
  return closest + 1;
}

function onFace(face: Face, x: number, y: number): Vector {
  const { normal, right, down } = face;
  return [
    normal[0] + right[0] * x + down[0] * y,
    normal[1] + right[1] * x + down[1] * y,
    normal[2] + right[2] * x + down[2] * y,
  ];
}

const radius = 0.28;
const core = 1 - radius;

function rounded(point: Vector) {
  const box = point.map((coordinate) =>
    Math.max(-core, Math.min(core, coordinate)),
  );
  const normal = normalize([
    point[0] - box[0],
    point[1] - box[1],
    point[2] - box[2],
  ]);
  return {
    position: [
      box[0] + normal[0] * radius,
      box[1] + normal[1] * radius,
      box[2] + normal[2] * radius,
    ] as Vector,
    normal,
  };
}

// Smaller cells on the bevel produce continuous rounded edges and corners.
// The broad center of each face is a single flat panel for clear pip marks.
const divisions = [-1, -0.93, -0.86, -0.79, -core, core, 0.79, 0.86, 0.93, 1];
const mesh = faces.flatMap((face) =>
  divisions.slice(1).flatMap((bottom, row) =>
    divisions.slice(1).map((right, column) => {
      const top = divisions[row];
      const left = divisions[column];
      return {
        points: [
          [left, top],
          [right, top],
          [right, bottom],
          [left, bottom],
        ].map(([x, y]) => rounded(onFace(face, x, y)).position),
        normal: rounded(onFace(face, (left + right) / 2, (top + bottom) / 2))
          .normal,
      };
    }),
  ),
);

const light = normalize([-0.48, -0.8, 1.45]);
const highlight = normalize([light[0], light[1], light[2] + 1]);

function faceColor(normal: Vector) {
  const diffuse = Math.max(0, dot(normal, light));
  const gloss = Math.max(0, dot(normal, highlight)) ** 18 * 0.12;
  const brightness = Math.min(1, 0.45 + diffuse * 0.55 + gloss);
  const dark = [163, 143, 163];
  const ivory = [255, 252, 242];
  const channels = dark.map((base, i) =>
    Math.round(base + (ivory[i] - base) * brightness),
  );
  return `rgb(${channels.join(",")})`;
}

export function drawDie(canvas: HTMLCanvasElement, rotation: Rotation) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const transform = orient(rotation);
  const scale = Math.min(width, height) / 3.05;
  const project = ([x, y]: Vector) => [
    width / 2 + x * scale,
    height / 2 + y * scale,
  ];

  const polygon = (points: Vector[], color: string, joinEdges = false) => {
    ctx.beginPath();
    points.forEach((point, index) => {
      const [x, y] = project(point);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (joinEdges) {
      // The matching half-pixel stroke seals antialiasing gaps between
      // neighbouring facets without drawing an outline around the face.
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.65;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  };

  const visible = mesh
    .flatMap(({ points, normal }) => {
      const rotatedNormal = transform(normal);
      if (rotatedNormal[2] <= 0.005) return [];
      const vertices = points.map(transform);
      const depth =
        vertices.reduce((sum, vertex) => sum + vertex[2], 0) / vertices.length;
      return [{ vertices, depth, color: faceColor(rotatedNormal) }];
    })
    .sort((a, b) => a.depth - b.depth);

  for (const { vertices, color } of visible) polygon(vertices, color, true);

  // Pips sit inside the flat part of each visible face, with a subtle inset
  // rim to resemble engraved spots in opaque resin.
  for (const face of faces) {
    if (transform(face.normal)[2] <= 0.015) continue;
    for (const pip of face.pips) {
      const x = ((pip % 3) - 1) * 0.46;
      const y = (Math.floor(pip / 3) - 1) * 0.46;
      function circle(size: number, offsetY = 0) {
        return Array.from({ length: 24 }, (_, i) => {
          const angle = (i * Math.PI * 2) / 24;
          return transform(
            onFace(
              face,
              x + Math.cos(angle) * size,
              y + offsetY + Math.sin(angle) * size,
            ),
          );
        });
      }
      polygon(circle(0.178), "#bba6b2");
      polygon(circle(0.155, -0.008), "#39263b");
      polygon(circle(0.127, 0.015), "#52394f");
    }
  }
}
