import { skillCategories } from "@/data/content";
import { Beam, Screen, type SetProps } from "./fittings";
export default function Armory({ accent }: SetProps) {
  return (
    <>
      {skillCategories.map((g, i) => (
        <group position={[(i - 1) * 0.8, 0, -1.29]} key={g.title}>
          <Beam position={[0, -0.12, 0]} size={[0.72, 1.02, 0.22]} />
          <Screen
            top="Armory"
            label={g.title}
            width={0.68}
            height={0.25}
            position={[0, 0.46, 0.13]}
            color={accent}
          />
          {g.skills.map((s, j) => (
            <group key={s} position={[0, 0.25 - j * 0.15, 0.16]}>
              <Beam
                position={[0, 0, 0]}
                size={[0.59, 0.1, 0.06]}
                color="#718088"
              />
              <Beam
                lit
                position={[-0.2, 0, 0.034]}
                size={[0.07, 0.028, 0.012]}
                color={accent}
              />
            </group>
          ))}
        </group>
      ))}
    </>
  );
}
