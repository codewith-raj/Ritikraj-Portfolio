import { internships } from "@/data/content";
import { Beam, Screen, type SetProps } from "./fittings";
export default function FlightLog({ accent }: SetProps) {
  return (
    <>
      {internships.map((v, i) => (
        <group position={[(i - 1) * 0.82, 0, -1.25]} key={v.id}>
          <mesh position={[0, -0.02, 0]}>
            <capsuleGeometry args={[0.27, 0.78, 3, 12]} />
            <meshStandardMaterial
              metalness={0.5}
              roughness={0.45}
              color="#375055"
            />
          </mesh>
          <Screen
            top={v.period}
            label={v.company.split(" ")[0]}
            color={accent}
            position={[0, 0.01, 0.27]}
            width={0.55}
            height={0.29}
          />
          <Beam position={[0, -0.68, 0.03]} size={[0.66, 0.1, 0.68]} />
        </group>
      ))}
    </>
  );
}
