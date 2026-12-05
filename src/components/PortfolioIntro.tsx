"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { profile } from "@/data/content";

const Preloader = dynamic(() => import("./ui/saffron-gaze-preloader"), {
  ssr: false,
});

const LaunchContext = createContext(false);
export const useLaunchReady = () => useContext(LaunchContext);

export function PortfolioIntro({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"pending" | "intro" | "ready">("pending");
  const show = phase === "intro";
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let seen = false;
    try {
      seen = sessionStorage.getItem("odyssey-intro") === "seen";
    } catch {}
    const frame = requestAnimationFrame(() =>
      setPhase(!motion.matches && !seen && !location.hash ? "intro" : "ready"),
    );
    const change = () => {
      if (motion.matches) setPhase("ready");
    };
    motion.addEventListener("change", change);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", change);
    };
  }, []);
  const finish = useCallback(() => {
    setPhase("ready");
    try {
      sessionStorage.setItem("odyssey-intro", "seen");
    } catch {}
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(".introduction h1, .sheet h2")
        ?.focus({ preventScroll: true }),
    );
  }, []);
  useEffect(() => {
    if (!show) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", key);
    };
  }, [show, finish]);
  return (
    <>
      <LaunchContext.Provider value={phase === "ready"}>
        <div inert={show}>{children}</div>
      </LaunchContext.Provider>
      {show && (
        <div
          className="intro-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio introduction"
        >
          <Preloader
            title={profile.name}
            subtitle={profile.title}
            kicker="Portfolio"
            kickerSub={profile.year}
            monogram="RR"
            credit={null}
            loadingLabel="Opening portfolio"
            loadingSub=""
            enterLabel="Enter portfolio"
            enterSub=""
            durationMs={1600}
            holdMs={500}
            onComplete={finish}
          />
          <button className="skip-intro" onClick={finish} autoFocus>
            Skip intro ↗
          </button>
        </div>
      )}
    </>
  );
}
