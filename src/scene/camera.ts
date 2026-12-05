import { CatmullRomCurve3, MathUtils, Spherical, Vector3 } from "three";

export const gateway = new Vector3(0, -0.08, 2.02);
export const rooms = [0, 10.2, 6.8, 3.4, 0, -3.4, -6.8, -10.2];
export const markers: [number, number, number][] = [
  [0, 0, 0],
  [1.3, 3.6, -1.8],
  [5.4, 0.8, 2.7],
  [10.6, 0.93, -1.35],
  [-8.8, 1.05, 2.7],
  [-4.7, 2.9, -1.8],
  [-10.8, 1.2, -1.5],
  [0.1, 5.1, -1.7],
];
export const station = (i: number) => new Vector3(rooms[i], -0.04, 1.82);
export const watch = (i: number) => new Vector3(rooms[i] - 0.1, -0.12, -1.7);
export const orbitFocus = new Vector3(0, 0.22, 0);

export function orbitPosition(aspect: number) {
  const distance = Math.max(38, 50 / Math.min(1.52, aspect));
  return new Vector3(1.03, 0.66, 1.36).normalize().multiplyScalar(distance);
}

function safeArc(a: Vector3, b: Vector3) {
  const start = new Spherical().setFromVector3(a),
    end = new Spherical().setFromVector3(b);
  const angle =
    MathUtils.euclideanModulo(end.theta - start.theta + Math.PI, 2 * Math.PI) -
    Math.PI;
  return Array.from({ length: 6 }, (_, i) => {
    const t = (i + 1) / 6;
    return new Vector3().setFromSpherical(
      new Spherical(
        MathUtils.lerp(start.radius, end.radius, t),
        MathUtils.lerp(start.phi, end.phi, t),
        start.theta + angle * t,
      ),
    );
  });
}

export function flightPath(from: Vector3, index: number, aspect: number) {
  const entrance = new Vector3(0, -0.08, 5.8),
    approach = new Vector3(0.1, 1.8, 14),
    far = new Vector3(0, 5.5, 23);
  const inside =
    from.z > -2.5 && from.z < 2.7 && Math.abs(from.x) < 12 && Math.abs(from.y) < 1.18;
  const funnel =
    Math.abs(from.x) < 2 && from.z >= 2 && from.z < 22 && Math.abs(from.y) < 6;
  const points = [from.clone()];
  if (index) {
    if (!inside) {
      if (!funnel) points.push(...safeArc(from, far), approach);
      if (!funnel || from.z > 6.1) points.push(entrance);
      points.push(gateway.clone());
    }
    points.push(new Vector3(rooms[index], -0.05, 2.02), station(index));
  } else {
    if (inside) points.push(new Vector3(from.x, -0.06, 2.02), gateway.clone());
    if (inside || funnel) {
      if (inside || from.z < 5.8) points.push(entrance);
      if (inside || from.z < 14) points.push(approach);
      points.push(far, ...safeArc(far, orbitPosition(aspect)));
    } else points.push(...safeArc(from, orbitPosition(aspect)));
  }
  const route = points.filter(
    (v, i) => i === 0 || v.distanceToSquared(points[i - 1]) > 0.0001,
  );
  if (route.length === 1) route.push(route[0].clone().addScalar(0.00001));
  return new CatmullRomCurve3(route, false, "catmullrom", 0.1);
}
