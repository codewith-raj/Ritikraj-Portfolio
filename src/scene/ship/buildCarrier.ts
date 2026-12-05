import * as T from "three";
import {
  Assembly,
  halfPi,
  instances,
  matrix,
  release,
  shell,
  shadeHull,
  type V3,
} from "./geometry";
import { shipSurfaces } from "./surfaces";

const silhouette = [
  [-14, -2.35],
  [-12.9, -3.25],
  [-6, -3.25],
  [-5, -3.6],
  [3, -3.6],
  [4, -2.85],
  [11.4, -2.75],
  [14.6, -1.35],
  [15, 0.75],
  [12.5, 2.4],
  [5, 2.75],
  [3.9, 3.35],
  [-9, 3.35],
  [-10, 2.95],
  [-13.7, 2.95],
];

export function buildCarrier() {
  const maps = shipSurfaces();
  const steel = (color: string, metalness = 0.34) =>
    new T.MeshStandardMaterial({
      color,
      roughness: 0.72,
      metalness,
      normalMap: maps.normal,
      normalScale: new T.Vector2(0.32, 0.32),
    });
  const armor = steel("#b1bec2");
  armor.map = maps.panels;
  armor.roughness = 0.59;
  const plate = steel("#43505a"),
    trim = steel("#879195"),
    dark = steel("#1c2831"),
    black = steel("#101a21"),
    yellow = steel("#bb8541");
  const deck = steel("#d9dbd5", 0.23);
  deck.map = maps.deck;
  deck.roughness = 0.57;
  const lamp = (color: string, power = 1.4) =>
    new T.MeshBasicMaterial({
      color: new T.Color(color).multiplyScalar(power),
    });
  const cyan = lamp("#67c5d6", 1.65),
    amber = lamp("#ffac57", 2.1),
    red = lamp("#ff3c28", 1.6);
  const glass = new T.MeshStandardMaterial({
    color: "#183842",
    emissive: "#487f86",
    emissiveIntensity: 0.53,
    metalness: 0.48,
    roughness: 0.25,
  });
  const box = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(1, 1, 1, 16),
    rib = new T.CylinderGeometry(0.65, 1, 1, 8);
  const cast = new Assembly();
  const block = (m: T.Material, p: V3, s: V3, r: V3 = [0, 0, 0]) =>
    cast.add(box, m, p, s, r);
  const tube = (m: T.Material, p: V3, s: V3) => cast.add(cyl, m, p, s);
  const section = (layers: [number, number, number][], m: T.Material) => {
    const g = shell(silhouette, layers);
    cast.add(g, m);
    g.dispose();
  };
  section(
    [
      [-2.65, 0.77, 0.28],
      [-1.97, 0.9, 0.62],
      [-0.94, 0.97, 0.93],
      [-0.68, 0.98, 0.96],
    ],
    armor,
  );
  section(
    [
      [0.49, 0.985, 0.96],
      [0.73, 1, 1],
      [0.84, 1, 1],
    ],
    plate,
  );
  section(
    [
      [0.84, 1, 1],
      [0.87, 1, 1],
    ],
    deck,
  );
  for (const side of [-1, 1]) {
    for (const [x, length] of [
      [-7.25, 9.9],
      [7.15, 9.7],
    ]) {
      const z = 2.56 * side;
      block(armor, [x, -0.13, z], [length, 0.94, 0.31], [side * 0.12, 0, 0]);
      block(dark, [x, 0.24, z + side * 0.17], [length * 0.92, 0.18, 0.05]);
      for (let k = 0; k < 19; k++) {
        const dx = x - length * 0.43 + k * length * 0.048;
        block(
          k % 5 === 0 ? amber : glass,
          [dx, 0.23, z + side * 0.2],
          [0.21, 0.08, 0.025],
        );
      }
      block(trim, [x, -0.48, z + side * 0.12], [length * 0.96, 0.07, 0.1]);
    }
    block(dark, [0, -0.61, side * 2.66], [4.25, 0.12, 0.65]);
  }
  block(black, [0, -0.12, -1.9], [25, 0.98, 0.3]);
  for (const x of [-12.4, -10, -7.9, -5.8, -3.6, 3.55, 5.7, 7.9, 10, 12]) {
    for (const side of [-1, 1]) {
      const z = (Math.abs(x) > 10 ? 2.2 : 2.8) * side;
      block(plate, [x, -0.04, z], [0.23, 1.24, 0.36], [0.12 * side, 0, 0.17]);
      block(black, [x - 0.15, -0.6, z], [1.75, 0.22, 0.76]);
      block(
        trim,
        [x, -1.18, z * 0.9],
        [1.5, 0.3, 0.26],
        [0.3 * side, 0, -0.04],
      );
      block(amber, [x, -0.39, z * 1.04], [0.38, 0.046, 0.06]);
    }
  }
  for (let i = 0; i < 18; i++) {
    const x = -11 + i * 1.28;
    for (const s of [-1, 1]) {
      block(dark, [x, -1.8, s * 1.67], [0.8, 0.48, 0.32], [s * 0.45, 0, 0.12]);
      block(trim, [x, -1.78, s * 1.82], [0.5, 0.065, 0.11]);
    }
  }
  for (const x of [-9, -5, 5, 9]) {
    block(dark, [x, -2.39, 0], [2.2, 0.5, 1.4]);
    tube(plate, [x, -2.68, 0], [0.57, 0.21, 0.57]);
    tube(cyan, [x, -2.8, 0], [0.4, 0.02, 0.4]);
  }
  block(dark, [-1, 0.96, -1.78], [5.1, 0.24, 1.75]);
  for (const [x, y, l, h, w] of [
    [-1.6, 1.46, 4.4, 0.95, 1.45],
    [-2.1, 2.17, 3.3, 0.54, 1.3],
    [-2.25, 2.76, 2.25, 0.65, 1.22],
    [-2.35, 3.33, 2.95, 0.45, 1.58],
  ]) {
    const bevel = Math.min(0.22, w * 0.16);
    const housing = shell(
      [
        [-l / 2 + bevel, -w / 2],
        [l / 2 - bevel, -w / 2],
        [l / 2, -w / 2 + bevel],
        [l / 2, w / 2 - bevel],
        [l / 2 - bevel, w / 2],
        [-l / 2 + bevel, w / 2],
        [-l / 2, w / 2 - bevel],
        [-l / 2, -w / 2 + bevel],
      ],
      [
        [-h / 2, 1, 1],
        [h / 2, 0.94, 0.86],
      ],
    );
    cast.add(housing, armor, [x, y, -1.79]);
    housing.dispose();
    for (const side of [-1, 1]) {
      const z = -1.79 + side * w * 0.49;
      block(dark, [x, y + 0.04, z], [l * 0.82, h * 0.39, 0.045]);
      for (let pane = 0; pane < 8; pane++) {
        block(
          pane % 3 === 0 ? glass : trim,
          [x + l * (pane - 3.5) * 0.099, y + 0.04, z + side * 0.027],
          [l * 0.071, h * 0.18, 0.014],
        );
      }
    }
    block(dark, [x, y + h * 0.5, -1.79], [l + 0.13, 0.085, w + 0.14]);
  }
  block(glass, [-2.34, 3.57, -1.79], [2.81, 0.25, 1.55]);
  block(trim, [-2.34, 3.74, -1.79], [3.08, 0.12, 1.78]);
  for (let i = 0; i < 11; i++)
    block(dark, [-3.7 + i * 0.265, 3.57, -0.995], [0.045, 0.27, 0.055]);
  for (const [x, h] of [
    [-2.65, 2.65],
    [-1.57, 1.34],
    [-3.5, 0.92],
    [0.55, 1.45],
  ]) {
    const base = x > 0 ? 1.9 : 3.79;
    cast.add(rib, trim, [x, base + h * 0.5, -1.72], [0.05, h, 0.05]);
    block(amber, [x, base + h, -1.72], [0.085, 0.065, 0.085]);
  }
  block(plate, [-2.65, 4.72, -1.72], [1.62, 0.08, 0.1]);
  block(trim, [-2.65, 5.37, -1.72], [1.02, 0.065, 0.08]);
  for (const x of [0.2, 0.69]) {
    cast.add(rib, black, [x, 2, -1.77], [0.28, 1.48, 0.32]);
    tube(trim, [x, 2.74, -1.77], [0.25, 0.09, 0.25]);
  }
  for (const x of [-9, -7, -5, 5, 7, 9]) {
    block(plate, [x, -2.14, 0], [0.14, 0.17, 2.4]);
  }
  const badge = new T.MeshStandardMaterial({
    map: maps.badge,
    roughness: 0.74,
  });
  cast.add(
    new T.PlaneGeometry(2.5, 0.5),
    badge,
    [4.94, -1.02, 2.55],
    [1, 1, 1],
    [-0.48, 0, 0],
  );
  cast.add(
    new T.PlaneGeometry(2.5, 0.5),
    badge,
    [4.94, -1.02, -2.55],
    [1, 1, 1],
    [0.48, Math.PI, 0],
  );
  const bladeGeo = new T.BoxGeometry(1, 1, 1);
  const rotors: T.Group[] = [];
  const vents: T.Matrix4[] = [],
    lights: T.Matrix4[] = [],
    alerts: T.Matrix4[] = [];
  const duct = new T.LatheGeometry(
    [
      [1.83, -0.62],
      [2.04, -0.8],
      [2.4, -0.58],
      [2.52, -0.13],
      [2.49, 0.23],
      [2.29, 0.42],
      [1.97, 0.4],
      [1.78, 0.15],
      [1.83, -0.62],
    ].map(([x, y]) => new T.Vector2(x, y)),
    48,
  );
  const ring = new T.TorusGeometry(2.24, 0.042, 5, 64);
  for (const x of [-8.45, 7.45])
    for (const side of [-1, 1]) {
      const z = side * 5.0;
      for (const dx of [-1.35, 1.35]) {
        block(
          armor,
          [x + dx, -0.22, side * 3.35],
          [0.87, 0.71, 2.1],
          [side * 0.08, dx * 0.12, 0],
        );
        block(dark, [x + dx, 0.18, side * 3.46], [0.59, 0.12, 1.85]);
        block(yellow, [x + dx, 0.25, side * 3.67], [0.57, 0.024, 0.24]);
      }
      cast.add(duct, armor, [x, -0.16, z]);
      cast.add(ring, yellow, [x, 0.25, z], [1, 1, 1], [halfPi, 0, 0]);
      cast.add(ring, cyan, [x, -0.85, z], [0.88, 0.88, 1], [halfPi, 0, 0]);
      for (let k = 0; k < 24; k++) {
        const a = (k * Math.PI) / 12;
        block(
          k % 6 === 0 ? yellow : dark,
          [x + 2.39 * Math.cos(a), 0.19, z + 2.39 * Math.sin(a)],
          [0.22, 0.12, 0.15],
          [0, -a, 0],
        );
      }
      for (const a of [0, Math.PI / 2])
        block(black, [x, -0.56, z], [3.8, 0.1, 0.12], [0, a, 0]);
      tube(black, [x, -0.14, z], [0.47, 0.46, 0.47]);
      cast.add(rib, trim, [x, 0.14, z], [0.36, 0.26, 0.36]);
      const transforms = Array.from({ length: 16 }, (_, j) => {
        const a = (j * Math.PI) / 8;
        return matrix(
          [1.06 * Math.cos(a), 0, 1.06 * Math.sin(a)],
          [1.5, 0.097, 0.32],
          [0, -a - 0.21, 0.07],
        );
      });
      const rotor = new T.Group();
      rotor.position.set(x, -0.15, z);
      rotor.add(instances(bladeGeo, plate, transforms));
      rotors.push(rotor);
    }
  for (let i = 0; i < 61; i++) {
    const x = -12.6 + i * 0.423;
    for (const s of [-1, 1]) {
      const z = s * (x > 10 ? 2.13 : x > 4 ? 2.62 : x < -9.3 ? 2.79 : 3.1);
      lights.push(matrix([x, 0.69, z], [0.17, 0.048, 0.12]));
      if (i % 3 === 0)
        vents.push(matrix([x, -0.19, -1.69], [0.44, 0.08, 0.08]));
      if (i % 11 === 0) alerts.push(matrix([x, 0.91, z], [0.11, 0.09, 0.11]));
    }
  }
  const plane = new Assembly();
  const body = shell(
    [
      [-1, -0.15],
      [0.33, -0.13],
      [1.28, 0],
      [0.33, 0.13],
      [-1, 0.15],
    ],
    [
      [-0.08, 1, 0.85],
      [0, 1, 1],
      [0.15, 0.72, 0.6],
    ],
  );
  plane.add(body, trim);
  body.dispose();
  const wing = shell(
    [
      [-0.82, -0.91],
      [-0.18, -0.84],
      [0.56, -0.04],
      [0.56, 0.04],
      [-0.18, 0.84],
      [-0.82, 0.91],
      [-0.58, 0],
    ],
    [
      [-0.02, 1, 1],
      [0.04, 1, 1],
    ],
  );
  plane.add(wing, plate);
  wing.dispose();
  plane.add(box, glass, [0.35, 0.13, 0], [0.46, 0.11, 0.18]);
  for (const s of [-1, 1]) {
    plane.add(
      box,
      dark,
      [-0.76, 0.19, 0.18 * s],
      [0.32, 0.42, 0.055],
      [s * 0.38, 0, -0.35],
    );
    plane.add(box, amber, [-1, 0.002, s * 0.08], [0.04, 0.07, 0.09]);
  }
  const jet = plane.build();
  const root = cast.build();
  const antenna = new Assembly();
  antenna.add(box, dark, [0, 0, 0], [1.5, 0.36, 0.075]);
  for (let i = 0; i < 12; i++)
    antenna.add(box, trim, [(i - 5.5) * 0.119, 0, 0.049], [0.028, 0.29, 0.022]);
  antenna.add(box, trim, [0, -0.24, 0], [0.09, 0.18, 0.09]);
  const radar = antenna.build();
  radar.position.set(-2.65, 5.66, -1.72);
  root.add(radar);
  const approach = instances(
    box,
    new T.MeshBasicMaterial({ color: 0xffffff }),
    Array.from({ length: 32 }, (_, i) =>
      matrix(
        [-11.8 + Math.floor(i / 2) * 1.47, 0.891, i % 2 ? 1.03 : -0.62],
        [0.16, 0.022, 0.047],
      ),
    ),
  );
  root.add(approach);
  root.add(
    ...rotors,
    instances(box, cyan, vents),
    instances(box, amber, lights),
    instances(box, red, alerts),
  );
  for (const [x, z, yaw] of [
    [-10.5, 1.7, 0.18],
    [-8.45, 1.75, 0.18],
    [-6.4, 1.8, 0.18],
    [-12, -1.45, -0.12],
    [8.8, -1.85, 0],
  ]) {
    const parked = jet.clone();
    parked.position.set(x, 0.96, z);
    parked.rotation.y = yaw;
    parked.scale.setScalar(0.79);
    root.add(parked);
  }
  const escorts = [jet.clone(), jet.clone()];
  escorts.forEach((j) => {
    j.scale.setScalar(0.82);
    root.add(j);
  });
  shadeHull(root);
  box.dispose();
  cyl.dispose();
  rib.dispose();
  duct.dispose();
  ring.dispose();
  return {
    root,
    rotors,
    escorts,
    radar,
    approach,
    dispose: () => release(root),
  };
}
