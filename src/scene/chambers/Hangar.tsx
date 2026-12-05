import { projects } from "@/data/content";
import { Beam, Screen, type SetProps } from "./fittings";
export default function Hangar({ accent }: SetProps) {
  return (
    <>
      <Screen
        top="Hangar bay"
        label="Project archive"
        color={accent}
        width={1.45}
        height={0.46}
        position={[0, 0.48, -1.45]}
      />
      {projects.map((p, i) => (
        <group
          key={p.id}
          position={[
            ((i % 4) - 1.5) * 0.55,
            -0.55 + Math.floor(i / 4) * 0.22,
            -1.08 - Math.floor(i / 4) * 0.15,
          ]}
        >
          <Beam position={[0, 0, 0]} size={[0.46, 0.15, 0.42]} />
          <Beam
            lit
            position={[0, 0.017, 0.216]}
            size={[0.31, 0.023, 0.006]}
            color={accent}
          />
        </group>
      ))}
    </>
  );
}
