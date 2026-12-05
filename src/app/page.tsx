"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronDown, List } from "lucide-react";
import { ProjectArchive } from "@/components/ProjectArchive";
import { SceneStage } from "@/components/SceneStage";
import { SoundControl } from "@/components/SoundControl";
import { Achievements } from "@/components/Achievements";
import { GlitchRotator } from "@/components/GlitchRotator";
import { ContactModal } from "@/components/ui/ContactModal";
import { certifications, experiences, internships, skillCategories, stats } from "@/data/portfolio";

const chapters = [
  { id: "home", name: "Beginning" }, { id: "about", name: "Mission" },
  { id: "work", name: "Projects" }, { id: "achievements", name: "Achievements" },
  { id: "internship", name: "Internships" },
  { id: "experience", name: "Experience" }, { id: "skills", name: "Toolkit" },
  { id: "contact", name: "Contact" },
];
const socials = [
  ["GitHub", "https://github.com/codewith-raj"],
  ["LinkedIn", "https://www.linkedin.com/in/codewith-raj"],
  ["X", "https://x.com/RitikRaj257376"],
];
const email = "ritikrajunique111@gmail.com";
const number = (n: number) => String(n).padStart(2, "0");

function Chapter({ index, active, title, children }: {
  index: number; active: boolean; title: string; children: ReactNode;
}) {
  const { id } = chapters[index];
  return <section className={'scene scene-' + id} id={id} tabIndex={-1} aria-labelledby={id + '-title'} data-active={active}>
    <div className="log">
      <p className="micro log-number">Log {number(index)} / {number(chapters.length - 1)}</p>
      <h2 id={id + '-title'}>{title}</h2>
      {children}
    </div>
  </section>;
}

type Role = (typeof experiences)[number] & {location?: string};

function RoleList({ records }: {records: Role[]}) {
  return <div className="records">{records.map((record, i) =>
    <details name={records[0].company} key={record.id} open={i === 0}>
      <summary><span><small>{record.period}</small><strong>{record.company}</strong></span><ChevronDown size={16}/></summary>
      <div className="record-body"><h3>{record.role}</h3>{record.location && <small>{record.location}</small>}
        <p>{record.description}</p><p className="stack">{record.skills.join(" · ")}</p>
      </div>
    </details>)}</div>;
}

export default function Home() {
  const [active, setActive] = useState(0);
  const [contactOpen, setContactOpen] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  const cut = useRef<ViewTransition | null>(null);

  function followChapter(event: MouseEvent<HTMLElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
    if (!link || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const index = chapters.findIndex(ch => "#" + ch.id === link.hash);
    // Nearby stops travel through the scene. Distant destinations get a short dissolve.
    if (index < 0 || Math.abs(index - active) < 2) return;
    const target = document.getElementById(chapters[index].id);
    if (!target) return;
    event.preventDefault();
    cut.current?.skipTransition();
    const transition = document.startViewTransition(() => {
      window.location.hash = target.id;
      target.scrollIntoView({ behavior: "instant" });
      target.focus({ preventScroll: true });
    });
    cut.current = transition;
    void transition.finished.finally(() => { if (cut.current === transition) cut.current = null; });
  }

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(chapters.findIndex(ch => ch.id === entry.target.id));
      }
    }, { rootMargin: "-47% 0px -52% 0px" });
    document.querySelectorAll(".scene").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
        return;
      }
      if (contactOpen || menu.current?.open || event.altKey || event.metaKey || event.ctrlKey ||
          (event.target instanceof Element && event.target.closest("input,textarea,select,button,summary,[contenteditable]"))) return;
      const delta = ["ArrowRight","ArrowDown"].includes(event.key) ? 1 : ["ArrowLeft","ArrowUp"].includes(event.key) ? -1 : 0;
      if (!delta) return;
      const el = document.getElementById(chapters[active].id);
      if (!el) return;
      // Let the browser scroll through tall chapters before advancing to the next one.
      if ((event.key === "ArrowDown" && el.getBoundingClientRect().bottom > innerHeight + 5) ||
          (event.key === "ArrowUp" && el.getBoundingClientRect().top < -5)) return;
      const next = chapters[active + delta];
      if (next) { event.preventDefault(); window.location.hash = next.id; }
    }
    function closeOutside(e: PointerEvent) {
      if (menu.current?.open && e.target instanceof Node && !menu.current.contains(e.target)) menu.current.open = false;
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", closeOutside);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", closeOutside); };
  }, [active, contactOpen]);

  const next = chapters[(active + 1) % chapters.length];
  return <>
    <a className="skip" href="#work">Skip to projects</a>
    <header className="flight-hud" onClick={followChapter}>
      <a className="monogram" aria-label="Ritik Raj, beginning" href="#home"><Image src="/ritik-mark.png" width={52} height={52} alt="" priority/></a>
      <details ref={menu} className="chapter-index">
        <summary aria-label="Scene index">
          <span className="orbit-strip" aria-hidden="true">{chapters.map((ch,i) => <i key={ch.id} className={i === active ? "lit" : ""}/>)}</span>
          <span className="index-caption"><List size={12}/> {number(active)} · {chapters[active].name}</span>
        </summary>
        <nav aria-label="Scene index">{chapters.map((ch,i) => <a key={ch.id} href={'#' + ch.id}
          aria-current={active === i ? "location" : undefined} onClick={() => { if (menu.current) menu.current.open = false; }}>
          <span className={"scene-preview preview-" + ch.id} aria-hidden="true"/><small>{number(i)}</small><span>{ch.name}</span><ArrowUpRight size={13} aria-hidden="true"/></a>)}</nav>
      </details>
      <div className="hud-actions"><SoundControl chapter={active}/>
        <a className="text-link" target="_blank" rel="noreferrer" href="/resume.pdf">Résumé</a>
        <a className="console-button compact" href="#contact">Contact</a>
      </div>
    </header>
    <SceneStage active={active} scenes={chapters}/>
    <main>
      <section id="home" tabIndex={-1} className="scene scene-home" data-active={active === 0} aria-labelledby="intro-title">
        <div className="opening">
          <h1 id="intro-title"><span className="opening-year">2027</span><span className="opening-name">A developer’s odyssey</span></h1>
          <p className="hero-identity"><strong className="blood-name"><span>Ritik Raj</span><i aria-hidden="true"/><i aria-hidden="true"/></strong><GlitchRotator/></p>
          <a className="console-button start" href="#about">Begin the journey <ArrowDown size={14}/></a>
        </div>
      </section>

      <Chapter index={1} active={active === 1} title="What I build">
        <p className="lead">I design and build scalable web applications and blockchain-powered products.</p>
        <p>{"// B.Tech Information Technology Student | Software Developer | Blockchain & AI/ML Enthusiast"}</p>
        <p>Manipal University Jaipur, Rajasthan, India<br/>B.Tech Information Technology · 2023–2027</p>
        <p className="stack">Full-stack development · Blockchain engineering · Open source</p>
        <details className="mission-stats"><summary>Mission stats <ChevronDown size={14}/></summary>
          <dl>{stats.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}{s.suffix}</dd><small>{s.description}</small></div>)}</dl>
        </details>
      </Chapter>
      <Chapter index={2} active={active === 2} title="Project archive"><ProjectArchive/></Chapter>
      <Chapter index={3} active={active === 3} title="Achievements"><Achievements/></Chapter>
      <Chapter index={4} active={active === 4} title="Internships"><RoleList records={internships}/></Chapter>
      <Chapter index={5} active={active === 5} title="Experience"><RoleList records={experiences}/></Chapter>
      <Chapter index={6} active={active === 6} title="Skills & credentials">
        <div className="skill-list">{skillCategories.map(group => <div key={group.title}><h3>{group.title}</h3><p>{group.skills.join(" · ")}</p></div>)}</div>
        <div id="certifications" className="credentials">
          <h3>Certifications <span>{certifications.length}</span></h3>
          <div className="records">{certifications.map(cert => <details key={cert.id} name="certificates">
            <summary><span><small>{cert.issuer} · {cert.date}</small><strong>{cert.title}</strong></span><ChevronDown size={16}/></summary>
            <div className="record-body"><p>{cert.description}</p><p className="stack">{cert.skills.join(" · ")}</p>
            {cert.link && <a className="inline-link" target="_blank" rel="noreferrer" href={cert.link}>View credential <ArrowUpRight size={15}/></a>}</div>
          </details>)}</div>
        </div>
      </Chapter>
      <Chapter index={7} active={active === 7} title="Get in touch">
        <p className="lead">Have a project in mind?</p>
        <p>I’m open to collaborations, freelance opportunities, and interesting conversations.</p>
        <a className="email" href={'mailto:' + email}>{email}</a>
        <div className="link-row"><button className="console-button" onClick={() => setContactOpen(true)}>Send a message</button>
        <a className="inline-link" download="Ritik_Raj_Resume.pdf" href="/resume.pdf">Download résumé <ArrowDown size={15}/></a></div>
        <div className="link-row social-list">{socials.map(([label,href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={14}/></a>)}</div>
      </Chapter>
    </main>
    <footer className="flight-footer" onClick={followChapter}><small>© 2027 Ritik Raj. All rights reserved.</small>
      <a className="next-scene" href={'#' + next.id} aria-label={'Go to ' + next.name} title={next.name}><span className="next-label">{active === chapters.length - 1 ? "Back to beginning" : next.name}</span>
        {active === chapters.length - 1 ? <ArrowUp size={18}/> : <ArrowDown size={18}/>}
      </a>
      <div><a href={'mailto:' + email}>Email</a>{socials.slice(0,2).map(([label,href]) =>
        <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>)}</div>
    </footer>
    {contactOpen && <ContactModal isOpen onClose={() => setContactOpen(false)}/>}
  </>;
}
