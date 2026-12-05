import { ArrowUpRight } from "lucide-react";
import type { Project } from "./ProjectArtwork";

export function ProjectRecord({
  project,
  headingId,
}: {
  project: Project;
  headingId?: string;
}) {
  return (
    <>
      <small>
        {project.id} / {project.category}
      </small>
      <h3 id={headingId}>{project.title}</h3>
      <p>{project.description}</p>
      <ul className="tags">
        {project.tech.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="links">
        {project.link && (
          <a href={project.link} target="_blank" rel="noreferrer">
            {project.link.includes("github.com")
              ? "Source code"
              : "Visit project"}{" "}
            <ArrowUpRight size={14} />
          </a>
        )}
        {project.sourceLink && (
          <a href={project.sourceLink} target="_blank" rel="noreferrer">
            Source code <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </>
  );
}
