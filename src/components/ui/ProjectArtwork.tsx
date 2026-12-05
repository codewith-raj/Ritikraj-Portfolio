import Image from "next/image";
import type { projects } from "@/data/content";

export type Project = (typeof projects)[number];

export function ProjectArtwork({
  project,
  sizes,
}: {
  project: Project;
  sizes: string;
}) {
  const src = project.image.split("/").map(encodeURIComponent).join("/");
  return (
    <span
      className={"project-art art-" + (project.imageStyle ?? "cover")}
      data-project={project.id}
    >
      <Image
        src={src}
        fill
        alt={project.title + " project artwork"}
        sizes={sizes}
        draggable={false}
      />
    </span>
  );
}
