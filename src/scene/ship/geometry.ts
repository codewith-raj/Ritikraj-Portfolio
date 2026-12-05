import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];
export const halfPi = Math.PI / 2;
const placement = new T.Object3D();

export function matrix(
  position: V3,
  scale: V3 = [1, 1, 1],
  rotation: V3 = [0, 0, 0],
) {
  placement.position.set(...position);
  placement.scale.set(...scale);
  placement.rotation.set(...rotation);
  placement.updateMatrix();
  return placement.matrix.clone();
}

export function instances(
  geometry: T.BufferGeometry,
  material: T.Material,
  transforms: T.Matrix4[],
) {
  const mesh = new T.InstancedMesh(geometry, material, transforms.length);
  transforms.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.computeBoundingSphere();
  return mesh;
}

export class Assembly {
  private batches = new Map<T.Material, T.BufferGeometry[]>();
  add(
    geometry: T.BufferGeometry,
    material: T.Material,
    pos: V3 = [0, 0, 0],
    scale: V3 = [1, 1, 1],
    rot: V3 = [0, 0, 0],
  ) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    g.applyMatrix4(matrix(pos, scale, rot));
    const batch = this.batches.get(material) ?? [];
    batch.push(g);
    this.batches.set(material, batch);
  }
  build() {
    const root = new T.Group();
    for (const [m, parts] of this.batches) {
      const g = mergeGeometries(parts);
      root.add(new T.Mesh(g, m));
      parts.forEach((p) => p.dispose());
    }
    this.batches.clear();
    return root;
  }
}

export function shell(outline: number[][], layers: [number, number, number][]) {
  const vertices: number[] = [],
    uv: number[] = [];
  const tri = (a: V3, b: V3, c: V3, top = false) => {
    for (const v of [a, b, c]) {
      vertices.push(...v);
      uv.push((v[0] + 15) / 30, top ? 0.5 - v[2] / 7.5 : v[1] * 0.55 + 0.55);
    }
  };
  const loops = layers.map(([y, l, w]) =>
    outline.map(([x, z]): V3 => [x * l, y, z * w]),
  );
  for (let j = 1; j < loops.length; j++)
    for (let i = 0; i < outline.length; i++) {
      const k = (i + 1) % outline.length,
        a = loops[j - 1][i],
        b = loops[j - 1][k],
        c = loops[j][k],
        d = loops[j][i];
      tri(a, c, b);
      tri(a, d, c);
    }
  loops[0].forEach((p, i) =>
    tri([0, layers[0][0], 0], p, loops[0][(i + 1) % outline.length], true),
  );
  const last = loops.at(-1)!;
  last.forEach((p, i) =>
    tri([0, layers.at(-1)![0], 0], last[(i + 1) % last.length], p, true),
  );
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

export function shadeHull(group: T.Object3D) {
  group.traverse((part) => {
    if (part instanceof T.Mesh && !(part.material instanceof T.MeshBasicMaterial)) {
      part.castShadow = true;
      part.receiveShadow = true;
    }
  });
}

export function release(group: T.Object3D) {
  const geos = new Set<T.BufferGeometry>(),
    mats = new Set<T.Material>(),
    maps = new Set<T.Texture>();
  group.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line) {
      geos.add(o.geometry);
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        mats.add(m);
        for (const v of Object.values(m))
          if (v instanceof T.Texture) maps.add(v);
      }
      if (o instanceof T.InstancedMesh) o.dispose();
    }
  });
  maps.forEach((t) => t.dispose());
  mats.forEach((m) => m.dispose());
  geos.forEach((g) => g.dispose());
}
