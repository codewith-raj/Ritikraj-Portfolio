"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/content";
import { ProjectArtwork } from "./ui/ProjectArtwork";
import { ProjectViewer } from "./ui/ProjectViewer";

const categories = ["All", "Web", "App", "AI/ML"] as const;

export function ProjectArchive({
  selectedId,
  arrived,
  choose,
}: {
  selectedId: string;
  arrived: boolean;
  choose: (id: string, replace?: boolean) => void;
}) {
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const visible = projects.filter(
    (p) => category === "All" || p.type === category,
  );
  const selected = projects.find((p) => p.id === selectedId);
  const opener = useRef<HTMLAnchorElement | null>(null);
  const wasOpen = useRef(false);
  const isOpen = !!selected && arrived;
  useLayoutEffect(() => {
    if (wasOpen.current && !isOpen) {
      const target = opener.current?.isConnected
        ? opener.current
        : document.getElementById("room-heading");
      target?.focus({ preventScroll: true });
      opener.current = null;
    }
    wasOpen.current = isOpen;
  }, [isOpen]);
  function close() {
    if (history.state?.fromGallery) history.back();
    else choose("", true);
  }
  return (
    <div className="gallery">
      <div className="gallery-tools">
        <div
          className="gallery-filters"
          role="group"
          aria-label="Project category"
        >
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <span className="gallery-count" role="status">
          {visible.length} {visible.length === 1 ? "project" : "projects"}
        </span>
      </div>
      <div className="gallery-grid">
        {visible.map((p) => (
          <article key={p.id} className="gallery-card">
            <a
              href={"#work/" + p.id}
              aria-label={"View " + p.title}
              aria-haspopup="dialog"
              onClick={(e) => {
                if (
                  e.button === 0 &&
                  !e.ctrlKey &&
                  !e.metaKey &&
                  !e.shiftKey &&
                  !e.altKey
                ) {
                  e.preventDefault();
                  opener.current = e.currentTarget;
                  choose(p.id);
                }
              }}
            >
              <div className="gallery-cover">
                <ProjectArtwork
                  project={p}
                  sizes="(max-width:580px) 90vw, (max-width:1100px) 42vw, 340px"
                />
              </div>
              <div className="gallery-copy">
                <small>{p.category}</small>
                <h3>
                  {p.title}
                  <ArrowUpRight size={17} />
                </h3>
                <p>{p.description}</p>
              </div>
            </a>
          </article>
        ))}
      </div>
      {selected && arrived && (
        <ProjectViewer
          project={selected}
          items={visible.includes(selected) ? visible : projects}
          choose={(id) => choose(id, true)}
          close={close}
        />
      )}
    </div>
  );
}
