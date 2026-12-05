import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as T from "three";
import { shipConfig } from "../config";
import { shadeHull } from "./geometry";
import { buildCarrier } from "./buildCarrier";

function Imported({ path }: { path: string }) {
  const { scene } = useGLTF(path);
  const vessel = useMemo(() => {
    const model = scene.clone(true);
    shadeHull(model);
    const bounds = new T.Box3().setFromObject(model);
    const size = bounds.getSize(new T.Vector3());
    const pivot = new T.Group();
    pivot.add(model);
    if (size.z > size.x) pivot.rotation.y = Math.PI / 2;
    bounds.setFromObject(pivot);
    const center = bounds.getCenter(new T.Vector3());
    const scale = 29 / Math.max(0.001, bounds.max.x - bounds.min.x);
    pivot.scale.setScalar(scale);
    pivot.position.copy(center).multiplyScalar(-scale);
    return pivot;
  }, [scene]);
  return <primitive object={vessel} />;
}

function Procedural({ still }: { still: boolean }) {
  const ship = useRef<ReturnType<typeof buildCarrier> | null>(null);
  const approachColor = useMemo(() => new T.Color(), []);
  const lastLamp = useRef(-1);
  const stationary = useRef(false);
  const mount = useRef<T.Group>(null);
  useLayoutEffect(() => {
    const model = buildCarrier();
    stationary.current = false;
    lastLamp.current = -1;
    ship.current = model;
    const root = mount.current!;
    root.add(model.root);
    return () => {
      root.remove(model.root);
      model.dispose();
      ship.current = null;
    };
  }, []);
  const history = useMemo(
    () => [new Float32Array(36 * 3), new Float32Array(36 * 3)],
    [],
  );
  const trails = useMemo(
    () =>
      history.map((points) => {
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(points, 3));
        return new T.Line(
          geo,
          new T.LineBasicMaterial({
            color: "#adbfc1",
            transparent: true,
            opacity: 0.24,
            depthWrite: false,
          }),
        );
      }),
    [history],
  );
  useEffect(
    () => () =>
      trails.forEach((l) => {
        l.geometry.dispose();
        l.material.dispose();
      }),
    [trails],
  );
  useFrame(({ clock }) => {
    const model = ship.current;
    if (!model || (still && stationary.current)) return;
    stationary.current = still;
    const t = still ? 0 : clock.elapsedTime;
    model.radar.rotation.y = t * 0.65;
    const lamp = still ? 0 : Math.floor(t * 7) % 23;
    if (lamp !== lastLamp.current) {
      for (let i = 0; i < model.approach.count; i++) {
        const distance = (lamp - Math.floor(i / 2) + 23) % 23;
        const glow = still ? 0.5 : 0.33 + 2.8 * Math.exp(-distance * 0.85);
        model.approach.setColorAt(
          i,
          approachColor.setRGB(0.47 * glow, 0.83 * glow, glow),
        );
      }
      model.approach.instanceColor!.needsUpdate = true;
      lastLamp.current = lamp;
    }
    model.rotors.forEach((r, i) => {
      r.rotation.y = t * (i % 2 === 0 ? 4.4 : -4.4);
    });
    model.escorts.forEach((j, i) => {
      const phase = t * 0.13 + 1.75 + i * 0.18;
      const radius = 18 + i * 1.4;
      const altitude = 4.6 + i * 0.55;
      const lane = -6 - i * 0.7;
      j.position.set(
        Math.cos(phase) * radius,
        altitude + Math.sin(phase * 2) * 0.7,
        Math.sin(phase) * 9 + lane,
      );
      j.rotation.set(
        0.22,
        Math.atan2(-Math.cos(phase) * 9, -Math.sin(phase) * (18 + i * 1.4)),
        0.04,
      );
      const points = history[i];
      for (let n = 0; n < 36; n++) {
        const angle = phase - 0.042 - n * 0.005;
        points[n * 3] = Math.cos(angle) * radius;
        points[n * 3 + 1] = altitude + Math.sin(angle * 2) * 0.7;
        points[n * 3 + 2] = Math.sin(angle) * 9 + lane;
      }
      trails[i].geometry.attributes.position.needsUpdate = true;
    });
  });
  return (
    <>
      <group ref={mount} />
      {trails.map((t) => (
        <primitive key={t.uuid} object={t} frustumCulled={false} />
      ))}
    </>
  );
}
export function Carrier({ still }: { still: boolean }) {
  const ref = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current)
      ref.current.position.y = still
        ? 0
        : Math.sin(clock.elapsedTime * 0.54) * 0.07;
  });
  return (
    <group ref={ref}>
      {shipConfig.modelPath ? (
        <Imported path={shipConfig.modelPath} />
      ) : (
        <Procedural still={still} />
      )}
    </group>
  );
}
