import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { folio } from "@/data/content";
import { ProjectArtwork, type Project } from "./ProjectArtwork";
import { ProjectRecord } from "./ProjectRecord";

export function ProjectViewer({
  project,
  items,
  choose,
  close,
}: {
  project: Project;
  items: Project[];
  choose: (id: string) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const position = items.findIndex((p) => p.id === project.id);
  function step(by: number) {
    if (items.length > 1)
      choose(items[(position + by + items.length) % items.length].id);
  }
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  useEffect(() => {
    if (content.current) content.current.scrollTop = 0;
  }, [project.id]);
  return (
    <dialog
      ref={dialog}
      className="case-viewer"
      aria-labelledby="case-heading"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      onKeyDown={(e) => {
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="case-frame">
        <header>
          <span>Project archive</span>
          <button
            autoFocus
            type="button"
            onClick={close}
            aria-label="Close project"
          >
            <X size={18} />
          </button>
        </header>
        <div className="case-body" ref={content}>
          <div
            className="case-image"
            onPointerDown={(e) => {
              if (e.pointerType !== "mouse") {
                start.current = { x: e.clientX, y: e.clientY };
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerCancel={() => {
              start.current = null;
            }}
            onPointerUp={(e) => {
              if (!start.current) return;
              const x = e.clientX - start.current.x,
                y = e.clientY - start.current.y;
              start.current = null;
              if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.5)
                step(x < 0 ? 1 : -1);
            }}
          >
            <ProjectArtwork
              project={project}
              sizes="(max-width: 700px) 95vw, 740px"
            />
          </div>
          <div className="case-copy">
            <ProjectRecord project={project} headingId="case-heading" />
          </div>
        </div>
        {items.length > 1 && (
          <div className="case-controls">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous project"
            >
              <ArrowLeft size={17} />
              Previous
            </button>
            <span
              role="status"
              aria-label={
                project.title + ", " + (position + 1) + " of " + items.length
              }
            >
              {folio(position + 1)} / {folio(items.length)}
            </span>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next project"
            >
              Next
              <ArrowRight size={17} />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
