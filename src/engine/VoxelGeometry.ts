import type { VoxelShape } from './types';

export interface VoxelMeshData {
  /** Interleaved [x, y, z, nx, ny, nz, faceTag] (7 floats per vertex). */
  vertices: Float32Array;
  indices: Uint16Array;
  indexCount: number;
}

type RingPoint = [number, number];

function crossNormal(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  cz: number,
): [number, number, number] {
  const abx = bx - ax;
  const aby = by - ay;
  const abz = bz - az;
  const acx = cx - ax;
  const acy = cy - ay;
  const acz = cz - az;
  let nx = aby * acz - abz * acy;
  let ny = abz * acx - abx * acz;
  let nz = abx * acy - aby * acx;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

function buildLoftedPrism(
  rings: Array<{ pts: RingPoint[]; z: number }>,
  topCenterZ: number,
  topDomeBoost = 0,
): VoxelMeshData {
  const verts: number[] = [];
  const indices: number[] = [];

  const pushVert = (
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    faceTag: number,
  ): number => {
    const idx = verts.length / 7;
    verts.push(x, y, z, nx, ny, nz, faceTag);
    return idx;
  };

  const addFlatQuad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
    faceTag: number,
  ): void => {
    const [nx, ny, nz] = crossNormal(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    const ia = pushVert(a[0], a[1], a[2], nx, ny, nz, faceTag);
    const ib = pushVert(b[0], b[1], b[2], nx, ny, nz, faceTag);
    const ic = pushVert(c[0], c[1], c[2], nx, ny, nz, faceTag);
    const id = pushVert(d[0], d[1], d[2], nx, ny, nz, faceTag);
    indices.push(ia, ib, ic, ia, ic, id);
  };

  // Loft side/bevel rings
  const ringCount = rings.length;
  for (let r = 0; r < ringCount - 1; r++) {
    const lower = rings[r];
    const upper = rings[r + 1];
    const n = lower.pts.length;
    const isBevel = r === ringCount - 2 && ringCount >= 3;
    const faceTag = isBevel ? 0.55 : 0.0;

    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      const a: [number, number, number] = [lower.pts[i][0], lower.pts[i][1], lower.z];
      const b: [number, number, number] = [lower.pts[next][0], lower.pts[next][1], lower.z];
      const c: [number, number, number] = [upper.pts[next][0], upper.pts[next][1], upper.z];
      const d: [number, number, number] = [upper.pts[i][0], upper.pts[i][1], upper.z];
      addFlatQuad(a, b, c, d, faceTag);
    }
  }

  // Top cap fan (faceTag = 1.0)
  const topRing = rings[ringCount - 1];
  const n = topRing.pts.length;
  const centerIdx = pushVert(0, 0, topCenterZ + topDomeBoost, 0, 0, 1, 1.0);
  for (let i = 0; i < n; i++) {
    const p = topRing.pts[i];
    let nx = 0;
    let ny = 0;
    let nz = 1;
    if (topDomeBoost > 0.001) {
      const len = Math.hypot(p[0], p[1], 1.3) || 1;
      nx = (p[0] * 0.45) / len;
      ny = (p[1] * 0.45) / len;
      nz = 1.3 / len;
    }
    pushVert(p[0], p[1], topRing.z, nx, ny, nz, 1.0);
  }
  for (let i = 0; i < n; i++) {
    const i0 = centerIdx + 1 + i;
    const i1 = centerIdx + 1 + ((i + 1) % n);
    indices.push(centerIdx, i0, i1);
  }

  // Watertight bottom cap fan (faceTag = 0.0) so floating 3D voxels look solid from every angle
  const bottomRing = rings[0];
  const bn = bottomRing.pts.length;
  const bottomCenterIdx = pushVert(0, 0, bottomRing.z, 0, 0, -1, 0.0);
  for (let i = 0; i < bn; i++) {
    const p = bottomRing.pts[i];
    pushVert(p[0], p[1], bottomRing.z, 0, 0, -1, 0.0);
  }
  for (let i = 0; i < bn; i++) {
    const i0 = bottomCenterIdx + 1 + i;
    const i1 = bottomCenterIdx + 1 + ((i + 1) % bn);
    indices.push(bottomCenterIdx, i1, i0);
  }

  return {
    vertices: new Float32Array(verts),
    indices: new Uint16Array(indices),
    indexCount: indices.length,
  };
}

function makeChamferedSquare(half: number, chamfer: number): RingPoint[] {
  const h = half;
  const c = half - chamfer;
  return [
    [c, -h],
    [h, -c],
    [h, c],
    [c, h],
    [-c, h],
    [-h, c],
    [-h, -c],
    [-c, -h],
  ];
}

function makeOctagon(radius: number): RingPoint[] {
  const pts: RingPoint[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    pts.push([Math.cos(a) * radius, Math.sin(a) * radius]);
  }
  return pts;
}

const geometryCache = new Map<VoxelShape, VoxelMeshData>();

export function getVoxelGeometry(shape: VoxelShape): VoxelMeshData {
  const cached = geometryCache.get(shape);
  if (cached) return cached;

  let mesh: VoxelMeshData;
  switch (shape) {
    case 'bevel':
      mesh = buildLoftedPrism(
        [
          { pts: makeChamferedSquare(0.49, 0.08), z: 0.0 },
          { pts: makeChamferedSquare(0.5, 0.09), z: 0.82 },
          { pts: makeChamferedSquare(0.36, 0.08), z: 1.0 },
        ],
        1.0,
        0.02,
      );
      break;
    case 'pill':
      mesh = buildLoftedPrism(
        [
          { pts: makeOctagon(0.46), z: 0.0 },
          { pts: makeOctagon(0.48), z: 0.78 },
          { pts: makeOctagon(0.32), z: 0.96 },
        ],
        1.0,
        0.09,
      );
      break;
    case 'tile':
      mesh = buildLoftedPrism(
        [
          { pts: makeChamferedSquare(0.51, 0.05), z: 0.0 },
          { pts: makeChamferedSquare(0.52, 0.06), z: 0.72 },
          { pts: makeChamferedSquare(0.42, 0.06), z: 0.86 },
        ],
        0.86,
        0.0,
      );
      break;
    case 'cube':
      mesh = buildLoftedPrism(
        [
          { pts: makeChamferedSquare(0.48, 0.025), z: 0.0 },
          { pts: makeChamferedSquare(0.48, 0.025), z: 0.94 },
          { pts: makeChamferedSquare(0.44, 0.025), z: 1.0 },
        ],
        1.0,
        0.0,
      );
      break;
  }

  geometryCache.set(shape, mesh);
  return mesh;
}
