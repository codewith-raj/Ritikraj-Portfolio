import { achievements } from "@/data/content";
import { Beam, Ring, Screen, type SetProps } from "./fittings";
export default function Vault({ accent }: SetProps) {
  return (
    <>
      <Ring
        r={0.85}
        position={[0, 0, -1.33]}
        color={accent}
        thickness={0.027}
      />
      <Ring r={0.75} position={[0, 0, -1.31]} color="#977053" />
      <Screen
        top={achievements[0].reference}
        label={achievements[0].title}
        color={accent}
        position={[0, 0.09, -1.1]}
        width={1.13}
        height={0.69}
      />
      <Beam position={[0, -0.61, -1.06]} size={[0.78, 0.13, 0.47]} />
      <Beam
        lit
        position={[0, -0.535, -1.06]}
        size={[0.67, 0.014, 0.37]}
        color={accent}
      />
    </>
  );
}
