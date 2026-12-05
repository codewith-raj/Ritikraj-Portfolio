import { lazy, Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { rooms } from "../camera";
import { randomSequence } from "../ship/surfaces";
import { colors, Beam } from "./fittings";

const sets = [
  lazy(() => import("./Bridge")),
  lazy(() => import("./Hangar")),
  lazy(() => import("./Vault")),
  lazy(() => import("./FlightLog")),
  lazy(() => import("./WarRoom")),
  lazy(() => import("./Armory")),
  lazy(() => import("./Comms")),
];

function Air({ accent, low }: { accent: string; low: boolean }) {
  const ref = useRef<T.Points>(null);
  const vapor = useRef<T.ShaderMaterial>(null);
  const seed = useMemo(() => {
    const rand = randomSequence(27);
    return Float32Array.from({ length: (low ? 12 : 38) * 3 }, () => rand());
  }, [low]);
  const data = useMemo(() => new Float32Array(seed.length), [seed]);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (vapor.current) vapor.current.uniforms.time.value = clock.elapsedTime;
    const positions = ref.current.geometry.attributes.position;
    for (let i = 0; i < seed.length; i += 3) {
      const x =
        (seed[i] - 0.5) * 2.85 +
        Math.sin(clock.elapsedTime * 0.7 + seed[i + 1] * 8) * 0.04;
      const y = ((seed[i + 1] + clock.elapsedTime * 0.09) % 1.0) * 1.65 - 0.85;
      positions.setXYZ(i / 3, x, y, seed[i + 2] * 1.6 - 1.4);
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <>
      {!low && (
        <mesh position={[-1.04, -0.16, -0.82]}>
          <planeGeometry args={[0.43, 1.27]} />
          <shaderMaterial
            ref={vapor}
            transparent
            depthWrite={false}
            uniforms={{ time: { value: 0 } }}
            vertexShader="varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
            fragmentShader="varying vec2 p;uniform float time;void main(){float y=p.y;float bend=sin(y*7.-time*.8)*(.025+y*.075);float side=(p.x-.5-bend)/(.09+.24*y);float a=exp(-side*side)*sin(y*3.1416)*(.5+.5*sin(y*22.-time*2.+side));gl_FragColor=vec4(.61,.70,.72,a*.16);}"
          />
        </mesh>
      )}
      <points ref={ref} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={accent}
          size={0.012}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </points>
    </>
  );
}

export function Interior({
  index,
  still,
  low,
}: {
  index: number;
  still: boolean;
  low: boolean;
}) {
  const Chamber = sets[index - 1],
    accent = colors[index];
  return (
    <>
      <hemisphereLight args={["#c1dee1", "#62696d", 1.4]} />
      <directionalLight position={[0, 4, 3]} color="#d2e7e7" intensity={1.3} />
      <Beam position={[0, -0.89, 0]} size={[24, 0.11, 5.2]} color="#34444a" />
      <Beam position={[0, 1.03, -0.2]} size={[24, 0.08, 4.5]} color="#314048" />
      <Beam
        position={[0, 0.06, -1.67]}
        size={[24, 1.92, 0.14]}
        color="#24333b"
      />
      {rooms.slice(1).map((x, i) => (
        <group position={[x, 0, 0]} key={x}>
          <Beam position={[-1.58, 0, -1.41]} size={[0.12, 1.9, 0.27]} />
          <Beam position={[-1.56, 0.94, -0.04]} size={[0.14, 0.11, 2.96]} />
          <Beam
            position={[0, -0.824, 1.29]}
            size={[2.87, 0.009, 0.025]}
            color={colors[i + 1]}
            lit
          />
          <Beam
            position={[0, 0.8, -1.57]}
            size={[2.57, 0.03, 0.025]}
            color={colors[i + 1]}
            lit
          />
          <Beam
            position={[0.99, -0.02, -1.59]}
            size={[0.34, 1.49, 0.08]}
            color="#3d505a"
          />
        </group>
      ))}
      <group key={index} position={[rooms[index], 0, 0]}>
        <pointLight
          position={[0.5, 0.54, 0.25]}
          distance={4}
          intensity={2.8}
          color={accent}
        />
        <Suspense fallback={null}>
          <Chamber accent={accent} />
        </Suspense>
        {!still && <Air accent={accent} low={low} />}
      </group>
    </>
  );
}
