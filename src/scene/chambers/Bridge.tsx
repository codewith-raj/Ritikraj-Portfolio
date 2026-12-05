import { profile } from "@/data/content";
import { Beam, Screen, type SetProps } from "./fittings";
export default function Bridge({ accent }: SetProps) {
  return (
    <>
      <Screen
        color={accent}
        top="Command bridge"
        label={profile.name}
        width={1.72}
        position={[0, 0.31, -1.4]}
      />
      {[-0.9, -0.3, 0.3, 0.9].map((x) => (
        <group key={x} position={[x, -0.36, -0.75]} rotation={[-0.22, 0, 0]}>
          <Beam position={[0, 0, 0]} size={[0.55, 0.19, 0.34]} />
          <Beam
            lit
            color={accent}
            position={[0, 0.102, 0.035]}
            size={[0.41, 0.01, 0.19]}
          />
          <Beam position={[0, -0.21, 0]} size={[0.1, 0.42, 0.17]} />
        </group>
      ))}
    </>
  );
}
