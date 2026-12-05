import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from "three";
import { easeInOut } from "framer-motion";
import {
  flightPath,
  orbitFocus,
  orbitPosition,
  rooms,
  station,
  watch,
} from "./camera";
import type { SceneProps } from "./config";

type Travel = {
  curve: CatmullRomCurve3;
  elapsed: number;
  duration: number;
  target: Vector3;
  startLens: number;
  startBlend: number;
  index: number;
  launch: boolean;
};
export function Director({
  index,
  reduced,
  onArrive,
  onReady,
  onNavigate,
  onInside,
}: Pick<
  SceneProps,
  "index" | "reduced" | "onArrive" | "onReady" | "onNavigate"
> & { onInside: (inside: boolean) => void }) {
  const { camera: cam, gl, size, pointer } = useThree();
  const camera = cam as PerspectiveCamera;
  const orbit = useRef<OrbitControls | null>(null),
    trip = useRef<Travel | null>(null);
  const framing = useRef(0);
  const started = useRef(false),
    interior = useRef(false),
    seenSize = useRef(""),
    previousIndex = useRef(-1);
  const focus = useRef(orbitFocus.clone()),
    desired = useRef(new Vector3());
  const aspect = size.width / size.height;
  useLayoutEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    orbit.current = c;
    c.enablePan = false;
    c.enableDamping = !reduced;
    c.dampingFactor = 0.11;
    c.rotateSpeed = 0.58;
    c.zoomSpeed = 0.82;
    c.minDistance = 18.5;
    c.maxDistance = Math.max(86, orbitPosition(aspect).length() * 1.7);
    c.minPolarAngle = 0.055;
    c.maxPolarAngle = Math.PI - 0.055;
    c.target.copy(orbitFocus);
    c.enabled = false;
    let push = 0,
      last = 0;
    const edge = (e: WheelEvent) => {
      const now = performance.now();
      if (
        !c.enabled ||
        e.ctrlKey ||
        e.deltaY >= 0 ||
        c.getDistance() > c.minDistance + 0.5
      ) {
        push = 0;
        return;
      }
      push = now - last > 300 ? 1 : push + 1;
      last = now;
      if (push >= 3) {
        push = 0;
        onNavigate(1);
      }
    };
    gl.domElement.addEventListener("wheel", edge, { passive: true });
    return () => {
      c.dispose();
      gl.domElement.removeEventListener("wheel", edge);
    };
  }, [camera, gl, reduced, aspect, onNavigate]);

  useLayoutEffect(() => {
    const first = !started.current,
      resized = seenSize.current !== size.width + "x" + size.height;
    started.current = true;
    seenSize.current = size.width + "x" + size.height;
    const c = orbit.current!;
    if (first) onReady();
    if (!first && resized && previousIndex.current === index && !trip.current) {
      if (!index) camera.position.copy(orbitPosition(aspect));
    }
    previousIndex.current = index;
    c.enabled = false;
    const home = orbitPosition(aspect);
    if (first)
      camera.position
        .copy(home)
        .multiplyScalar(1.45)
        .add(new Vector3(-5, -7, 5));
    const curve =
      first && !index
        ? new CatmullRomCurve3([
            camera.position.clone(),
            home
              .clone()
              .multiplyScalar(1.13)
              .add(new Vector3(-2, -2, 1)),
            home,
          ])
        : flightPath(camera.position, index, aspect);
    const duration = reduced
      ? 0
      : first && !index
        ? 1.65
        : MathUtils.clamp(curve.getLength() * 0.042, 0.65, 2.2);
    trip.current = {
      curve,
      elapsed: 0,
      duration,
      target: focus.current.clone(),
      startLens: camera.fov,
      startBlend: framing.current,
      index,
      launch: first && !index,
    };
  }, [index, reduced, aspect, size.width, size.height, camera, onReady]);

  useFrame((_, dt) => {
    const route = trip.current;
    const c = orbit.current;
    if (!c) return;
    const small =
      size.width < 680 || (size.width <= 900 && size.height > size.width);
    let blend = interior.current ? 1 : 0;
    if (route) {
      route.elapsed += Math.min(dt, 0.15);
      const p =
          route.duration === 0
            ? 1
            : Math.min(1, route.elapsed / route.duration),
        t = easeInOut(p);
      route.curve.getPointAt(t, camera.position);
      const close =
        Math.abs(camera.position.x) < 12.5 &&
        camera.position.z < 3.24 &&
        camera.position.z > -2.5 &&
        Math.abs(camera.position.y) < 1.05;
      if (close !== interior.current) {
        interior.current = close;
        onInside(close);
      }
      blend = MathUtils.lerp(route.startBlend, route.index ? 1 : 0, t);
      const look = route.index ? watch(route.index) : orbitFocus;
      if (!route.launch && route.index && !close) {
        desired.current.set(0, 0, 0);
        focus.current.lerpVectors(
          route.target,
          desired.current,
          Math.min(1, t * 4),
        );
      } else if (route.index && close) {
        desired.current.set(camera.position.x, -0.12, -1.7);
        focus.current
          .copy(desired.current)
          .lerp(look, MathUtils.smoothstep(t, 0.9, 1));
      } else focus.current.lerpVectors(route.target, look, t);
      Object.assign(camera, {
        fov: MathUtils.lerp(route.startLens, route.index ? 53 : 37, t),
      });
      camera.lookAt(focus.current);
      if (p === 1) {
        trip.current = null;
        c.enabled = !route.index;
        if (c.enabled) {
          c.target.copy(orbitFocus);
          c.update();
        }
        onArrive(route.index);
      }
    } else if (c.enabled) {
      c.update();
      blend = 0;
    } else {
      const pos = station(index);
      if (!reduced) {
        pos.x += pointer.x * 0.13;
        pos.y += pointer.y * 0.07;
      }
      camera.position.lerp(pos, 1 - Math.exp(-dt * 5));
      desired.current.set(rooms[index] - 0.1, -0.12, -1.7);
      camera.lookAt(desired.current);
      blend = 1;
    }
    const ox = small ? 0 : MathUtils.lerp(0.14, 0.235, blend),
      oy = small ? MathUtils.lerp(0.2, 0.23, blend) : 0.035;
    framing.current = blend;
    if (
      !route &&
      camera.view?.fullWidth === size.width &&
      camera.view.fullHeight === size.height &&
      camera.view.offsetX === -size.width * ox &&
      camera.view.offsetY === size.height * oy
    )
      return;
    camera.setViewOffset(
      size.width,
      size.height,
      -size.width * ox,
      size.height * oy,
      size.width,
      size.height,
    );
  }, -1);
  return null;
}
