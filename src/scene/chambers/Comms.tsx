import { profile } from "@/data/content";
import { Beam, Ring, Screen, type SetProps } from "./fittings";
export default function Comms({ accent }: SetProps) {
  return (
    <>
      <Screen
        top="Comms tower"
        label={profile.name}
        color={accent}
        position={[-0.6, 0.26, -1.43]}
        width={1.15}
        height={0.51}
      />
      <group position={[0.42, 0.04, -0.85]} rotation={[0.15, -0.27, -0.28]}>
        {[0.26, 0.41, 0.57].map((r) => (
          <Ring
            key={r}
            r={r}
            position={[0, 0, (0.56 - r) * 0.5]}
            color={accent}
          />
        ))}
        <Beam
          position={[0, 0, 0]}
          size={[0.018, 1.15, 0.016]}
          color={accent}
          lit
        />
        <Beam
          position={[0, 0, 0]}
          size={[1.15, 0.018, 0.016]}
          color={accent}
          lit
        />
      </group>
      <Beam position={[0.43, -0.5, -0.9]} size={[0.09, 0.39, 0.16]} />
    </>
  );
}
