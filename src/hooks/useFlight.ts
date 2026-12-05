"use client";

import {
  useCallback,
  useEffect,
  useReducer,
  useSyncExternalStore,
} from "react";
import { chapters } from "@/data/content";

import { directory } from "@/data/directory";

export type Mode = "loading" | "orbit" | "transit" | "chamber" | "detail";
type State = {
  mode: Mode;
  record: string;
  visit: number;
  index: number;
  classic: boolean;
  failed: boolean;
  enhanced: boolean;
};
type Action =
  | { type: "start" | "fail" | "classic" | "ready" | "detail" | "close" }
  | { type: "go"; index: number; record: string }
  | { type: "arrive"; index: number };
const initial: State = {
  record: "",
  visit: 0,
  mode: "loading",
  index: 0,
  classic: true,
  failed: false,
  enhanced: false,
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "start":
      return { ...s, classic: false, enhanced: true, mode: "loading" };
    case "classic":
      return { ...s, classic: true, enhanced: true };
    case "fail":
      return { ...s, classic: true, enhanced: true, failed: true };
    case "ready":
      return { ...s, mode: s.index ? "transit" : "orbit" };
    case "go":
      if (s.index === a.index && s.record === a.record && !a.record) return s;
      return {
        ...s,
        index: a.index,
        record: a.record,
        visit: s.visit + 1,
        mode: s.index === a.index || s.mode === "loading" ? s.mode : "transit",
      };
    case "arrive":
      return a.index === s.index
        ? { ...s, mode: s.index ? "chamber" : "orbit" }
        : s;
    case "detail":
      return { ...s, mode: "detail" };
    case "close":
      return { ...s, mode: s.index ? "chamber" : "orbit" };
  }
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribe(fn: () => void) {
  const query = matchMedia(motionQuery);
  query.addEventListener("change", fn);
  return () => query.removeEventListener("change", fn);
}
function readDestination() {
  const [section, record = ""] = location.hash.slice(1).split("/");
  const index =
    section === "certifications"
      ? 6
      : Math.max(
          0,
          chapters.findIndex((s) => s.id === section),
        );
  const valid = directory.some(
    (d) => d.chapter === index && d.record === record,
  );
  return { index, record: valid ? record : "" };
}
export function useFlight() {
  const [state, dispatch] = useReducer(reducer, initial);
  const reduced = useSyncExternalStore(
    subscribe,
    () => matchMedia(motionQuery).matches,
    () => true,
  );
  useEffect(() => {
    let classic = false;
    try {
      classic = localStorage.getItem("odyssey-view") === "classic";
    } catch {}
    dispatch({ type: classic ? "classic" : "start" });
    const sync = () => dispatch({ type: "go", ...readDestination() });
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const go = useCallback((index: number, record = "", replace = false) => {
    if (!chapters[index]) return;
    const hash = "#" + chapters[index].id + (record ? "/" + record : "");
    if (location.hash !== hash) {
      if (replace) history.replaceState(history.state, "", hash);
      else
        history.pushState(
          { fromGallery: location.hash === "#work" && index === 2 && !!record },
          "",
          hash,
        );
    }
    dispatch({ type: "go", index, record });
  }, []);
  const view = (classic: boolean) => {
    try {
      localStorage.setItem("odyssey-view", classic ? "classic" : "flight");
    } catch {}
    dispatch({ type: classic ? "classic" : "start" });
  };
  const ready = useCallback(() => dispatch({ type: "ready" }), []);
  const arrive = useCallback(
    (index: number) => dispatch({ type: "arrive", index }),
    [],
  );
  const fail = useCallback(() => dispatch({ type: "fail" }), []);
  return { state, reduced, go, view, ready, arrive, fail, dispatch };
}
