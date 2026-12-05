"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Html, PerformanceMonitor } from "@react-three/drei";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { ACESFilmicToneMapping, Vector2 } from "three";
import { chapters, folio } from "@/data/content";
import { Director } from "./Director";
import { Lighting, Sky, Weather } from "./Atmosphere";
import { Carrier } from "./ship/Carrier";
import { markers } from "./camera";
import type { SceneProps } from "./config";
import { Interior } from "./chambers/Interior";

const split = new Vector2(0.00021, 0.00029);
function Systems({
  onFail,
  onProgress,
}: {
  onFail: () => void;
  onProgress: (n: number) => void;
}) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      onFail();
    };
    canvas.addEventListener("webglcontextlost", lost);
    onProgress(58);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onFail, onProgress]);
  return null;
}
function World(props: SceneProps) {
  const { size, setDpr } = useThree();
  const { onProgress, onReady, onArrive } = props;
  const [low, setLow] = useState(() => size.width < 820);
  const [inside, setInside] = useState(false);
  const [settled, setSettled] = useState(-1);
  const latest = useRef(props.index);
  useLayoutEffect(() => {
    latest.current = props.index;
  }, [props.index]);
  const ready = useCallback(() => {
    onProgress(100);
    onReady();
  }, [onProgress, onReady]);
  const arrive = useCallback(
    (i: number) => {
      if (latest.current === i) {
        setSettled(i);
        onArrive(i);
      }
    },
    [onArrive],
  );
  const decline = useCallback(() => {
    setLow(true);
    setDpr(0.85);
  }, [setDpr]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (size.width < 820) setLow(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [size.width]);
  return (
    <>
      <Systems onFail={props.onFail} onProgress={props.onProgress} />
      <PerformanceMonitor
        iterations={3}
        ms={350}
        flipflops={2}
        bounds={() => [48, 58]}
        onDecline={decline}
        onFallback={decline}
      />
      <Suspense fallback={null}>
        <Sky inside={inside} still={props.reduced} />
        <group visible={!inside}>
          <Lighting still={props.reduced} shadows={!low} />
          <Carrier still={props.reduced || inside} />
          {!props.reduced && !inside && <Weather low={low} />}
          {settled === 0 &&
            props.index === 0 &&
            !inside &&
            markers.slice(1).map((p, i) => (
              <Html
                key={i}
                position={p}
                center
                zIndexRange={[2, 1]}
                style={{ pointerEvents: "auto" }}
              >
                <button
                  className="marker"
                  data-preview={props.preview === i+1}
                  onClick={() => props.onNavigate(i + 1)}
                  aria-label={"Enter " + chapters[i + 1].room}
                >
                  <span>
                    <b>{folio(i + 1)}</b>
                  </span>
                  <em>{chapters[i + 1].room}</em>
                </button>
              </Html>
            ))}
        </group>
        {(props.index > 0 || inside) && (
          <Interior
            index={props.index || Math.max(1, settled)}
            still={props.reduced}
            low={low}
          />
        )}
        <Director
          index={props.index}
          reduced={props.reduced}
          onNavigate={props.onNavigate}
          onInside={setInside}
          onReady={ready}
          onArrive={arrive}
        />
      </Suspense>
      {!low && !props.reduced && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom
            luminanceThreshold={1.15}
            intensity={0.24}
            mipmapBlur
            resolutionScale={0.4}
          />
          <ChromaticAberration
            offset={split}
            radialModulation
            modulationOffset={0.35}
          />
          <Noise opacity={0.018} blendFunction={BlendFunction.SOFT_LIGHT} />
          <Vignette darkness={0.33} offset={0.29} />
        </EffectComposer>
      )}
    </>
  );
}

export default function FlightScene(props: SceneProps) {
  const [available, setAvailable] = useState(false);
  const { onFail, onProgress } = props;
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const probe = document
        .createElement("canvas")
        .getContext("webgl2", { antialias: false });
      if (!probe) {
        onFail();
        return;
      }
      probe.getExtension("WEBGL_lose_context")?.loseContext();
      onProgress(25);
      setAvailable(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [onFail, onProgress]);
  return (
    available && (
      <Canvas
        shadows="percentage"
        dpr={[1, 1.4]}
        camera={{ fov: 37, near: 0.035, far: 240, position: [20, 14, 30] }}
        gl={{
          alpha: false,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: ACESFilmicToneMapping,
        }}
      >
        <World {...props} />
      </Canvas>
    )
  );
}
