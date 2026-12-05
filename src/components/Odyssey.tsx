"use client";

import dynamic from "next/dynamic";
import { PortfolioSearch } from "./ui/PortfolioSearch";
import type { Destination } from "@/data/directory";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Move,
  Orbit,
} from "lucide-react";
import { chapters, folio, profile } from "@/data/content";
import { GlitchRotator } from "./GlitchRotator";
import { ContactModal } from "./ui/ContactModal";
import { ChamberContent } from "./ui/ChamberContent";
import { ChamberIndex, DeckNav, Header, Location } from "./ui/FlightHUD";
import { useLaunchReady } from "./PortfolioIntro";
import { useFlight } from "@/hooks/useFlight";

const FlightScene = dynamic(() => import("@/scene/FlightScene"), {
  ssr: false,
});

class SceneBoundary extends Component<
  { fail: () => void; children: ReactNode },
  { broken: boolean }
> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

export default function Odyssey() {
  const {
    state: { index, mode, classic, failed, enhanced, record, visit },
    reduced,
    go,
    view,
    ready,
    arrive,
    fail,
    dispatch,
  } = useFlight();
  const launchReady = useLaunchReady();
  const [searchOpen, setSearchOpen] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const wheelTime = useRef(0);
  const previous = useRef("flight:0:0");
  const current = chapters[index];
  const close = () => {
    setMessage(false);
    dispatch({ type: "close" });
  };
  const chooseProject = (id: string, replace = false) => go(2, id, replace);
  const contact = () => {
    setMessage(true);
    dispatch({ type: "detail" });
  };
  const navigate = useCallback(
    (i: number) => {
      setMessage(false);
      go(i);
    },
    [go],
  );
  const selectDestination = (item: Destination) => {
    setSearchOpen(false);
    setMessage(false);
    go(item.chapter, item.record);
    if (classic && !item.record)
      requestAnimationFrame(() =>
        document
          .getElementById(chapters[item.chapter].id)
          ?.scrollIntoView({ behavior: "instant" }),
      );
  };
  useEffect(() => {
    const openSearch = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !e.altKey &&
        !document.querySelector(".intro-overlay,dialog[open]")
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, []);
  const toggle = () => {
    if (classic) {
      setProgress(0);
      window.scrollTo(0, 0);
    }
    view(!classic);
    if (!classic)
      requestAnimationFrame(() =>
        document.getElementById(chapters[index].id)?.scrollIntoView(),
      );
  };
  useEffect(() => {
    if (!enhanced || (!classic && mode !== "chamber" && mode !== "orbit"))
      return;
    const key = (classic ? "classic:" : "flight:") + index + ":" + visit;
    if (previous.current === key) return;
    const sameGallery =
      !classic && index === 2 && previous.current.startsWith("flight:2:");
    previous.current = key;
    if (sameGallery || (!classic && index === 2 && record)) return;
    const target = record
      ? document.getElementById(current.id + "/" + record)
      : null;
    if (target instanceof HTMLDetailsElement) target.open = true;
    const focusTarget =
      target instanceof HTMLDetailsElement
        ? target.querySelector("summary")
        : target;
    if (target) {
      target.scrollIntoView({ block: "nearest", behavior: "instant" });
      focusTarget?.focus({ preventScroll: true });
    } else if (!classic) {
      title.current?.focus({ preventScroll: true });
      if (panel.current) panel.current.scrollTop = 0;
    }
    if (location.hash === "#certifications")
      document
        .getElementById("certifications")
        ?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [index, classic, mode, visit, record, enhanced, current.id]);
  useEffect(() => {
    if (classic || mode === "detail" || searchOpen) return;
    const step = (d: number) => navigate(Math.min(7, Math.max(0, index + d)));
    const key = (e: KeyboardEvent) => {
      if (
        document.querySelector(
          ".intro-overlay, dialog[open], .chamber-picker[data-open=true]",
        ) ||
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target instanceof Element &&
          e.target.closest("input,select,textarea,[role=tab],dialog"))
      )
        return;
      if (e.key === "Escape") {
        navigate(0);
        return;
      }
      if (
        (e.key === "ArrowDown" || e.key === "ArrowUp") &&
        panel.current?.contains(e.target as Node)
      )
        return;
      if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        step(["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : -1);
      }
    };
    const wheel = (e: WheelEvent) => {
      if (
        document.querySelector("dialog[open], .chamber-picker[data-open=true]")
      )
        return;
      if (
        e.ctrlKey ||
        Math.abs(e.deltaY) < 7 ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        (e.target instanceof Element && e.target.closest("nav,#work,select"))
      )
        return;
      if (!index && e.target instanceof HTMLCanvasElement) return;
      const el = panel.current;
      if (
        el &&
        el.contains(e.target as Node) &&
        ((e.deltaY > 0 &&
          el.scrollTop + el.clientHeight < el.scrollHeight - 3) ||
          (e.deltaY < 0 && el.scrollTop > 2))
      )
        return;
      e.preventDefault();
      const now = performance.now(),
        last = wheelTime.current;
      wheelTime.current = now;
      if (now - last < 180 || mode === "transit") return;
      step(Math.sign(e.deltaY));
    };
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", wheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("wheel", wheel);
    };
  }, [index, classic, mode, navigate, searchOpen]);

  const content = (i: number, flat = false) => (
    <ChamberContent
      key={i !== 2 && i === index ? i + "-" + visit : i}
      index={i}
      record={i === index ? record : ""}
      classic={flat}
      chooseProject={chooseProject}
      arrived={mode === "chamber"}
      contact={contact}
    />
  );
  return (
    <div
      className={"odyssey " + (classic ? "classic" : "flight")}
      data-mode={mode}
    >
      <a
        className="skip"
        href="#work"
        onClick={(e) => {
          if (!classic) {
            e.preventDefault();
            navigate(2);
          }
        }}
      >
        Skip to projects
      </a>
      <Header
        index={index}
        classic={classic}
        failed={failed}
        changeView={toggle}
        search={enhanced ? () => setSearchOpen(true) : undefined}
        home={() => navigate(0)}
      />
      <main className="viewport">
        <div className="world">
          {launchReady && !classic && (
            <SceneBoundary fail={fail}>
              <FlightScene
                index={index}
                preview={preview}
                reduced={reduced}
                onReady={ready}
                onArrive={arrive}
                onNavigate={navigate}
                onFail={fail}
                onProgress={setProgress}
              />
            </SceneBoundary>
          )}
        </div>
        <div className="optics" aria-hidden="true" />
        {(classic || index === 0) && (
          <section className="introduction" id="home">
            <div className="callsign">
              <span /> Portfolio <i /> {profile.year}
            </div>
            <h1
              ref={title}
              tabIndex={-1}
              aria-label={profile.name + " · " + profile.title}
            >
              <span>{profile.title}</span>
              <strong>{profile.name}</strong>
              <b>.</b>
            </h1>
            <GlitchRotator />
            <div className="hero-actions">
              <a
                className="action"
                href="#about"
                onClick={(e) => {
                  if (!classic) {
                    e.preventDefault();
                    navigate(1);
                  }
                }}
              >
                Begin the journey <ArrowRight size={18} />
              </a>
              <a
                className="project-shortcut"
                href="#work"
                onClick={(e) => {
                  if (!classic && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                    e.preventDefault();
                    navigate(2);
                  }
                }}
              >
                Explore projects <ArrowUpRight size={15} />
              </a>
            </div>
          </section>
        )}
        {!classic && index > 0 && mode !== "loading" && (
          <section
            className="sheet"
            ref={panel}
            key={index}
            id={current.id}
            aria-labelledby="room-heading"
          >
            {index !== 2 && (
              <div className="sheet-kicker">
                <span /> Log {folio(index)} / 07 <i /> {current.room}
              </div>
            )}
            <h2 id="room-heading" ref={title} tabIndex={-1}>
              {current.title}
            </h2>
            {content(index)}
            <div className="sheet-nav">
              <button onClick={() => navigate(index - 1)}>
                <ChevronLeft />
                Previous
              </button>
              <button onClick={() => navigate(index === 7 ? 0 : index + 1)}>
                {index === 7 ? "Launch Deck" : chapters[index + 1].room}
                <ChevronRight />
              </button>
            </div>
          </section>
        )}
        {classic ? (
          <div className="classic-chapters">
            {failed && (
              <p className="fallback-note" role="status">
                Classic view · 3D rendering is unavailable on this device.
              </p>
            )}
            <DeckNav index={index} go={navigate} classic />
            {chapters.slice(1).map((ch, i) => (
              <section id={ch.id} key={ch.id}>
                <small>
                  Log {folio(i + 1)} / 07 · {ch.room}
                </small>
                <h2>{ch.title}</h2>
                {content(i + 1, true)}
              </section>
            ))}
          </div>
        ) : (
          <>
            <div className="flight-reading">
              <Location index={index} />
              {index > 0 && (
                <button className="exit" onClick={() => navigate(0)}>
                  <ArrowLeft size={14} /> Exit to deck
                </button>
              )}
            </div>
            {index === 0 && (
              <div className="orbit-help">
                <Move size={14} />
                <span>Drag to orbit</span>
                <i />
                <span>Scroll to zoom</span>
              </div>
            )}
            <ChamberIndex index={index} go={navigate} preview={setPreview} />
            {mode === "loading" && (
              <div className="boot" role="status">
                <Orbit size={20} />
                <span>Systems online</span>
                <progress value={progress} max={100} />
                <span>{progress}%</span>
              </div>
            )}
          </>
        )}
      </main>
      <footer>
        <span>© {profile.year} Ritik Raj. All rights reserved.</span>
        <div>
          <a href={"mailto:" + profile.email}>
            Email <ArrowUpRight />
          </a>
          {profile.socials.slice(0, 2).map(([n, h]) => (
            <a key={n} href={h} target="_blank" rel="noreferrer">
              {n}
              <ArrowUpRight />
            </a>
          ))}
        </div>
        {classic && (
          <a href="#home">
            Launch Deck <ArrowDown size={12} />
          </a>
        )}
      </footer>
      {searchOpen && (
        <PortfolioSearch
          select={selectDestination}
          dismiss={() => setSearchOpen(false)}
        />
      )}
      {mode === "detail" && message && <ContactModal isOpen onClose={close} />}{" "}
      {enhanced && !classic && (
        <span className="sr-only" role="status">
          {mode === "transit" ? "Entering " : ""}
          {current.room}
        </span>
      )}
    </div>
  );
}
