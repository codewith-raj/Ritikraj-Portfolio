import { useEffect, useMemo } from "react";
import * as T from "three";

export const colors = [
  "",
  "#8edee3",
  "#e6ad63",
  "#edc780",
  "#88d4a8",
  "#72c7e3",
  "#d7c3f3",
  "#f5ac81",
];
type V3 = [number, number, number];
export type SetProps = { accent: string };
export function Beam({
  position,
  size,
  rotation = [0, 0, 0],
  color = "#33434a",
  lit = false,
}: {
  position: V3;
  size: V3;
  rotation?: V3;
  color?: string;
  lit?: boolean;
}) {
  return (
    <mesh position={position} scale={size} rotation={rotation}>
      <boxGeometry />
      {lit ? (
        <meshBasicMaterial color={color} />
      ) : (
        <meshStandardMaterial color={color} metalness={0.42} roughness={0.65} />
      )}
    </mesh>
  );
}
export function Ring({
  r,
  position,
  rotation = [0, 0, 0],
  color,
  thickness = 0.009,
}: {
  r: number;
  position: V3;
  rotation?: V3;
  color: string;
  thickness?: number;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <torusGeometry args={[r, thickness, 5, 40]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}
export function Screen({
  top,
  label,
  color,
  position = [0, 0, -1.4],
  width = 1.35,
  height = 0.66,
}: {
  top: string;
  label: string;
  color: string;
  position?: V3;
  width?: number;
  height?: number;
}) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 320;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#11262c";
    c.fillRect(0, 0, 768, 320);
    c.strokeStyle = "#25434a";
    c.lineWidth = 1;
    for (let i = 0; i < 768; i += 28) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 320);
      c.stroke();
    }
    for (let i = 0; i < 320; i += 28) {
      c.beginPath();
      c.moveTo(0, i);
      c.lineTo(768, i);
      c.stroke();
    }
    c.fillStyle = color;
    c.fillRect(20, 26, 7, 26);
    c.font = "23px monospace";
    c.fillText(top.toUpperCase(), 42, 49, 682);
    c.font = "bold 69px sans-serif";
    c.fillText(label.toUpperCase(), 25, 165, 710);
    c.fillRect(24, 202, 720, 2);
    c.fillStyle = "#72999c";
    for (let i = 0; i < 31; i++) {
      const h = 12 + Math.sin(i * 0.48) * 9 + i * 0.65;
      c.fillRect(30 + i * 12, 282 - h, 7, h);
    }
    for (let i = 0; i < 7; i++) {
      c.fillRect(570 + i * 24, 252, 11, 22);
    }
    const t = new T.CanvasTexture(canvas);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }, [top, label, color]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <group position={position}>
      <Beam
        position={[0, 0, -0.028]}
        size={[width + 0.06, height + 0.06, 0.04]}
        color="#66787d"
      />
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </group>
  );
}
