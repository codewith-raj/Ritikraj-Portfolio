import { experiences } from "@/data/content";
import { Ring, Screen, type SetProps } from "./fittings";
export default function WarRoom({ accent }: SetProps) {
  return (
    <>
      <mesh position={[0, -0.54, -0.65]}>
        <cylinderGeometry args={[0.84, 0.6, 0.32, 8]} />
        <meshStandardMaterial
          color="#43565d"
          metalness={0.48}
          roughness={0.52}
        />
      </mesh>
      <Ring
        position={[0, -0.365, -0.65]}
        rotation={[-Math.PI / 2, 0, 0]}
        r={0.68}
        color={accent}
      />
      <mesh position={[0, -0.1, -0.65]}>
        <icosahedronGeometry args={[0.27, 1]} />
        <meshBasicMaterial wireframe color={accent} />
      </mesh>
      {experiences.map((v, i) => (
        <Screen
          top={v.role}
          label={v.company}
          position={[(i - 1) * 0.77, 0.43, -1.4]}
          width={0.67}
          height={0.29}
          color={accent}
          key={v.id}
        />
      ))}
    </>
  );
}
