import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as T from "three";
import { randomSequence } from "./ship/surfaces";

export function Sky({ inside, still }: { inside: boolean; still: boolean }) {
  const scene = useThree((s) => s.scene);
  const size = useThree((s) => s.size);
  const reflection = useRef<T.Texture | null>(null);
  const background = useRef<T.Texture | null>(null);
  const direction = useMemo(() => new T.Vector3(), []);
  const gl = useThree((s) => s.gl);
  const original = useTexture("/odyssey/storm.webp");

  useEffect(() => {
    const generator = new T.PMREMGenerator(gl);
    const sampler = document.createElement("canvas");
    sampler.width = 512;
    sampler.height = 256;
    const context = sampler.getContext("2d");
    if (!context) {
      generator.dispose();
      return;
    }
    context.drawImage(original.image as HTMLImageElement, 0, 0, 512, 256);
    const source = new T.CanvasTexture(sampler);
    source.colorSpace = T.SRGBColorSpace;
    source.mapping = T.EquirectangularReflectionMapping;
    source.needsUpdate = true;
    const environment = generator.fromEquirectangular(source);
    reflection.current = environment.texture;
    source.dispose();
    generator.dispose();
    return () => {
      reflection.current = null;
      environment.dispose();
    };
  }, [original, gl]);

  useFrame(({ camera }) => {
    const map = background.current;
    if (!map || inside || still) return;
    camera.getWorldDirection(direction);
    map.offset.x = (1 - map.repeat.x) * (0.5 + direction.x * 0.16);
    map.offset.y = (1 - map.repeat.y) * (0.5 + direction.y * 0.14);
  });

  useEffect(() => {
    const sky = original.clone();
    const a = size.width / size.height;
    sky.colorSpace = T.SRGBColorSpace;
    sky.repeat.set(0.94 * Math.min(1, a / 2), 0.94 * Math.min(1, 2 / a));
    background.current = sky;
    sky.offset.set((1 - sky.repeat.x) * 0.53, (1 - sky.repeat.y) * 0.5);
    sky.needsUpdate = true;
    Object.assign(scene, {
      background: inside ? new T.Color("#071017") : sky,
      environment: inside ? null : reflection.current,
      environmentIntensity: 0.85,
    });
    return () => {
      background.current = null;
      Object.assign(scene, { background: null, environment: null });
      sky.dispose();
    };
  }, [original, size, inside, scene]);
  return null;
}

const cloudVertex = `
varying vec2 vUv;
void main(){vUv=uv;vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
center.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
gl_Position=projectionMatrix*center;}`;
const cloudFragment = `
varying vec2 vUv; uniform float drift;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.7,289.1)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec2 p=vUv*4.+vec2(drift,0.);float n=noise(p)*.56+noise(p*2.1)*.28+noise(p*4.3)*.16;
float d=max(0.,1.-length((vUv-.5)*2.));float a=smoothstep(.21,.72,n*d);
gl_FragColor=vec4(mix(vec3(.18,.24,.28),vec3(.52,.59,.61),n),a*.24);}`;
const exhaustFragment = `
varying vec2 vUv; uniform float drift;
void main(){float wave=sin(vUv.y*37.+drift*21.+sin(vUv.x*30.))*.12;float a=pow(vUv.y,2.)*(.25+wave);
gl_FragColor=vec4(mix(vec3(.12,.38,.51),vec3(.54,.84,.91),vUv.y),a);}`;

export function Weather({ low }: { low: boolean }) {
  const clouds = useRef<T.InstancedMesh>(null);
  const uniforms = useMemo(() => ({ drift: { value: 0 } }), []);
  const wind = useRef<T.LineSegments>(null);
  const streaks = useMemo(() => {
    const rand = randomSequence(131),
      data = [];
    for (let i = 0; i < 36; i++) {
      const x = (rand() - 0.5) * 66,
        y = (rand() - 0.5) * 17,
        z = (rand() - 0.5) * 46;
      data.push(x, y, z, x + 0.46, y + 0.012, z + 0.06);
    }
    return new Float32Array(data);
  }, []);
  useEffect(() => {
    const rand = randomSequence(178),
      m = new T.Object3D();
    for (let i = 0; i < (low ? 5 : 14); i++) {
      m.position.set((rand() - 0.5) * 76, -6 - rand() * 5, (rand() - 0.5) * 60);
      m.scale.set(11 + rand() * 14, 4 + rand() * 6, 1);
      m.updateMatrix();
      clouds.current?.setMatrixAt(i, m.matrix);
    }
    if (clouds.current) clouds.current.instanceMatrix.needsUpdate = true;
  }, [low]);
  useFrame(({ clock }) => {
    Object.assign(uniforms.drift, { value: clock.elapsedTime * 0.038 });
    if (wind.current)
      wind.current.position.x = ((clock.elapsedTime * 1.8) % 8) - 4;
  });
  return (
    <>
      <instancedMesh
        key={low ? "low" : "high"}
        ref={clouds}
        args={[undefined, undefined, low ? 5 : 14]}
        frustumCulled={false}
      >
        <planeGeometry />
        <shaderMaterial
          vertexShader={cloudVertex}
          fragmentShader={cloudFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </instancedMesh>
      {!low && (
        <lineSegments ref={wind}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[streaks, 3]} />
          </bufferGeometry>
          <lineBasicMaterial
            color="#e2e9e1"
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </lineSegments>
      )}
      {[-8.45, 7.45].flatMap((x) =>
        [-5, 5].map((z) => (
          <mesh key={x + ":" + z} position={[x, -1.8, z]}>
            <cylinderGeometry args={[1.76, 1.28, 2.15, 24, 1, true]} />
            <shaderMaterial
              vertexShader={
                "varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
              }
              fragmentShader={exhaustFragment}
              uniforms={uniforms}
              transparent
              depthWrite={false}
              blending={T.AdditiveBlending}
              side={T.DoubleSide}
            />
          </mesh>
        )),
      )}
    </>
  );
}

export function Lighting({ still, shadows }: { still: boolean; shadows: boolean }) {
  const sun = useRef<T.DirectionalLight>(null);
  const previousShadow = useRef(-1);
  useFrame(({ clock }) => {
    if (sun.current) {
      const phase = clock.elapsedTime % 32;
      const tick = still ? 0 : Math.floor(clock.elapsedTime * 3);
      if (shadows && tick !== previousShadow.current) {
        sun.current.shadow.needsUpdate = true;
        previousShadow.current = tick;
      }
      sun.current.intensity =
        2.4 + (still ? 0 : Math.exp(-Math.pow((phase - 24) / 0.7, 2)) * 0.42);
    }
  });
  return (
    <>
      <hemisphereLight args={["#c0daeb", "#4e5969", 1.12]} />
      <directionalLight
        ref={sun}
        castShadow={shadows}
        shadow-autoUpdate={false}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-17}
        shadow-camera-right={17}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-camera-far={48}
        shadow-normalBias={0.035}
        color="#ffd6a2"
        position={[4, 9, -13]}
        intensity={2.4}
      />
      <directionalLight
        position={[-9, 5, 12]}
        intensity={1.02}
        color="#accddd"
      />
    </>
  );
}
