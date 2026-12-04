"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { projects } from "@/data/portfolio";

const categories = ["All", "Web", "App", "AI/ML"];

export function ProjectArchive() {
  const [filter, setFilter] = useState("All");
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reducedMotion = useReducedMotion();
  const items = projects.filter(p => filter === "All" || p.type === filter);
  const project = items[index];
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = strip.current;
    const frame = rail?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!rail || !frame) return;
    const start = frame.offsetLeft;
    const end = start + frame.offsetWidth;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    if (start < rail.scrollLeft) rail.scrollTo({ left: start, behavior });
    if (end > rail.scrollLeft + rail.clientWidth) rail.scrollTo({ left: end - rail.clientWidth, behavior });
  }, [index, filter]);
  function step(delta: number) {
    setDirection(delta);
    setIndex(i => (i + delta + items.length) % items.length);
  }
  function selectProject(nextIndex: number) {
    setDirection(nextIndex < index ? -1 : 1);
    setIndex(nextIndex);
  }

  return <div className="archive">
    <span className="sr-only" role="status">{project.title}, project {index + 1} of {items.length}</span>
    <div className="archive-toolbar">
      <label className="select-label">Category
        <select aria-label="Category" value={filter} onChange={e => { setFilter(e.target.value); selectProject(0); }}>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label className="select-label project-picker">Project
        <select aria-label="Project" value={index} onChange={e => selectProject(Number(e.target.value))}>
          {items.map((item, i) => <option key={item.id} value={i}>{item.id} / {item.title}</option>)}
        </select>
      </label>
      <div className="archive-arrows">
        <span className="frame-count">{String(index + 1).padStart(2, "0")} <span>/ {String(items.length).padStart(2, "0")}</span></span>
        <button aria-label="Previous project" disabled={items.length < 2} onClick={() => step(-1)}><ChevronLeft /></button>
        <button aria-label="Next project" disabled={items.length < 2} onClick={() => step(1)}><ChevronRight /></button>
      </div>
    </div>
    <article className="project-file">
      <motion.div className="project-image" role="group" aria-label="Project artwork"
        tabIndex={items.length > 1 ? 0 : undefined} aria-keyshortcuts="ArrowLeft ArrowRight"
        data-browsable={items.length > 1}
        onKeyDown={event => {
          if (items.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          event.stopPropagation();
          step(event.key === "ArrowRight" ? 1 : -1);
        }}
        onPanEnd={(_, pan) => {
          const { x, y } = pan.offset;
          if (items.length > 1 && Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.4) step(x < 0 ? 1 : -1);
        }}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div key={project.id} className={'project-slide ' + (project.imageStyle ?? "cover")}
            custom={direction} variants={{
              enter: (dir: number) => ({ opacity: 0, x: reducedMotion ? 0 : dir * 30 }),
              shown: { opacity: 1, x: 0 },
              leave: (dir: number) => ({ opacity: 0, x: reducedMotion ? 0 : -dir * 30 }),
            }} initial="enter" animate="shown" exit="leave"
            transition={{ duration: reducedMotion ? 0 : .38, ease: [.22,.67,.24,1] }}>
            <Image src={project.image} draggable={false} alt={project.title + " project artwork"} fill sizes="(max-width: 700px) 90vw, 460px" />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="project-copy" key={project.id}>
        <p className="micro">{project.id} / {project.category}</p>
        <h3>{project.title}</h3><p>{project.description}</p>
        <ul className="project-stack" aria-label="Technologies">{project.tech.map(tech => <li key={tech}>{tech}</li>)}</ul>
        <div className="link-row">
          {project.link && <a href={project.link} target="_blank" rel="noreferrer">{project.link.includes("github.com") ? "Source code" : "Visit project"} <ArrowUpRight size={15}/></a>}
          {project.sourceLink && <a href={project.sourceLink} target="_blank" rel="noreferrer">Source code <ArrowUpRight size={15}/></a>}
        </div>
      </div>
    </article>
    {items.length > 1 && <div className="project-strip" aria-label="Project previews" role="group" ref={strip}>
      {items.map((item, i) => <button key={item.id} type="button" aria-label={"Show " + item.title}
        title={item.title} aria-pressed={index === i} onClick={() => selectProject(i)}>
        <span className="film-image"><Image src={item.image} alt="" fill sizes="100px" /></span>
        <span className="film-caption"><span>{item.id}</span>{item.title}</span>
      </button>)}
    </div>}
  </div>;
}
