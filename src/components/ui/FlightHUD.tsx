import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Crosshair,
  Radar,
  Search,
  Orbit,
  Compass,
  Layers3,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  Award,
  BriefcaseBusiness,
  Network,
  Boxes,
  Radio,
} from "lucide-react";
import { chapters, folio, profile } from "@/data/content";
import { SoundControl } from "@/components/SoundControl";

export function Insignia() {
  return (
    <svg
      className="insignia"
      width="36"
      height="36"
      viewBox="0 0 42 42"
      fill="none"
      aria-hidden="true"
    >
      <path d="m4 27 17-23 17 23-10-4-7-10-7 10z" fill="currentColor" />
      <path d="m9 29 12-7 12 7-12 9z" fill="currentColor" />
      <path d="m17 29 4-2 4 2-4 3z" fill="#111819" />
    </svg>
  );
}

export function Header({
  index,
  classic,
  failed,
  changeView,
  search,
  home,
}: {
  index: number;
  classic: boolean;
  failed: boolean;
  changeView: () => void;
  search?: () => void;
  home: () => void;
}) {
  return (
    <header className="mast">
      <a
        className="brand"
        href="#home"
        onClick={(e) => {
          if (!classic) {
            e.preventDefault();
            home();
          }
        }}
      >
        <Insignia />
        <span>
          {profile.ship}
          <small>Ritik Raj / Portfolio</small>
        </span>
      </a>
      <div className="mast-actions">
        {search && (
          <button
            className="directory-trigger"
            onClick={search}
            aria-label="Search portfolio"
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+k Meta+k"
          >
            <Search size={16} />
            <span>Search</span>
          </button>
        )}
        <SoundControl chapter={index} />
        {!failed && (
          <button
            className="view-switch"
            aria-label={classic ? "3D view" : "Classic view"}
            title={classic ? "3D view" : "Classic view"}
            onClick={changeView}
          >
            {classic ? <Radar /> : <BookOpen />}
            <span>{classic ? "3D view" : "Classic view"}</span>
          </button>
        )}
        <a
          className="resume"
          href={profile.resume}
          target="_blank"
          rel="noreferrer"
        >
          Résumé <ArrowUpRight size={15} />
        </a>
      </div>
    </header>
  );
}

export function ShipMap({ index }: { index: number }) {
  return (
    <div className="ship-map" aria-label={"Ship map, " + chapters[index].room}>
      <svg viewBox="0 0 128 56" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth=".85">
          <path d="m8 28 18-10 69-1 25 11-25 10-69-1z M21 28h86 M36 17v21 M73 16v23 M34 14h51 M34 42h51" />
          {[36, 64, 90].map((x) => (
            <g key={x}>
              <circle cx={x} cy="11" r="6" />
              <circle cx={x} cy="45" r="6" />
            </g>
          ))}
        </g>
        <circle
          cx={index ? 98 - (index - 1) * 12 : 109}
          cy="28"
          r="3"
          fill="#ff9b50"
        />
      </svg>
    </div>
  );
}

const symbols = [
  Orbit,
  Compass,
  Layers3,
  Award,
  BriefcaseBusiness,
  Network,
  Boxes,
  Radio,
];

export function DeckNav({
  index,
  go,
  classic,
  preview,
}: {
  index: number;
  go: (i: number) => void;
  preview?: (i: number | null) => void;
  classic: boolean;
}) {
  return (
    <nav
      className="deck-nav"
      aria-label="Chambers"
      id={classic ? "classic-index" : "flight-index"}
    >
      {chapters.map((ch, i) => {
        const Icon = symbols[i];
        return (
          <a
            key={ch.id}
            onPointerEnter={() => preview?.(i)}
            onPointerLeave={() => preview?.(null)}
            onFocus={() => preview?.(i)}
            onBlur={() => preview?.(null)}
            href={"#" + ch.id}
            aria-current={index === i ? "location" : undefined}
            aria-label={ch.name + ", " + ch.room}
            onClick={(e) => {
              if (
                !classic &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.shiftKey &&
                !e.altKey
              ) {
                e.preventDefault();
                go(i);
              }
            }}
          >
            <span className="station-icon">
              <Icon size={16} strokeWidth={1.5} />
            </span>
            <span className="station-label">
              {ch.name}
              <small>{ch.room}</small>
            </span>
          </a>
        );
      })}
    </nav>
  );
}

export function ChamberIndex({
  index,
  go,
  preview,
}: {
  index: number;
  go: (i: number) => void;
  preview: (i: number | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const select = (i: number) => {
    setOpen(false);
    preview(null);
    if (open && i === index) trigger.current?.focus();
    go(i);
  };
  useEffect(() => {
    if (!open) return;
    root.current
      ?.querySelector<HTMLAnchorElement>("nav a[aria-current]")
      ?.focus({ preventScroll: true });
    const close = () => {
      setOpen(false);
      preview(null);
    };
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Node && !root.current?.contains(e.target))
        close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        trigger.current?.focus();
      }
    };
    const resize = () => {
      if (!matchMedia("(max-width: 979px), (max-height: 550px)").matches)
        close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", resize);
    };
  }, [open, preview]);
  return (
    <div
      className="chamber-picker"
      ref={root}
      data-open={open}
      onBlur={(e) => {
        if (
          e.relatedTarget instanceof Node &&
          !e.currentTarget.contains(e.relatedTarget)
        ) {
          setOpen(false);
          preview(null);
        }
      }}
    >
      <div className="index-heading">
        <span>
          <LayoutGrid size={13} /> Chamber index
        </span>
        <i />
        <small>
          {folio(index + 1)} / {folio(chapters.length)}
        </small>
      </div>
      <div className="index-dock">
        <button
          className="index-step"
          onClick={() => select(index - 1)}
          disabled={index === 0}
          aria-label="Previous chamber"
        >
          <ChevronLeft size={19} />
        </button>
        <button
          ref={trigger}
          className="index-toggle"
          aria-expanded={open}
          aria-controls="flight-index"
          onClick={() => setOpen((o) => !o)}
        >
          <LayoutGrid size={17} />
          <span>
            <small>Chamber index</small>
            {chapters[index].name}
          </span>
          <ChevronDown size={15} />
        </button>
        <button
          className="index-step"
          onClick={() => select(index + 1)}
          disabled={index === chapters.length - 1}
          aria-label="Next chamber"
        >
          <ChevronRight size={19} />
        </button>
      </div>
      <DeckNav index={index} go={select} classic={false} preview={preview} />
    </div>
  );
}

export function Location({ index }: { index: number }) {
  return (
    <div className="location">
      <ShipMap index={index} />
      <div>
        <small>
          <Crosshair size={11} /> Log {folio(index)} / 07
        </small>
        <strong>{chapters[index].room}</strong>
      </div>
    </div>
  );
}
