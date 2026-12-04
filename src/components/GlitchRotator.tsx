"use client";

import { useEffect, useState } from "react";

const TRANSITION_MS = 600;
const HOLD_MS = 2400;
const FRAME_MS = 1000 / 60;
const SYMBOLS = "!<>-_\\/[]{}=+*^?#01";
const PHRASES = [
  "Software Developer",
  "Blockchain & AI/ML Enthusiast",
  "Hackathon Enthusiast",
  "Full Stack Developer",
  "Open Source Contributor",
];

export function GlitchRotator() {
  const [display, setDisplay] = useState({
    phrase: PHRASES[0],
    text: PHRASES[0],
    cycle: 0,
  });

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let index = 0;
    let cycle = 0;
    let frameId = 0;
    let timeoutId: ReturnType<typeof setTimeout>;
    let disposed = false;

    function show(text: string) {
      if (!disposed) setDisplay({ phrase: PHRASES[index], text, cycle });
    }

    function nextPhrase() {
      const previous = PHRASES[index];
      index = (index + 1) % PHRASES.length;
      cycle++;
      const next = PHRASES[index];
      if (preference.matches) {
        show(next);
        timeoutId = setTimeout(nextPhrase, TRANSITION_MS + HOLD_MS);
        return;
      }

      const totalFrames = Math.round(TRANSITION_MS / FRAME_MS);
      const characters = Array.from({ length: Math.max(previous.length, next.length) }, (_, i) => ({
        from: previous[i] ?? "",
        to: next[i] ?? "",
        start: Math.floor(Math.random() * totalFrames / 3),
        end: Math.floor(totalFrames / 2 + Math.random() * totalFrames / 2),
        symbol: "",
      }));
      const started = performance.now();

      function decode(now: number) {
        if (disposed) return;
        const elapsed = now - started;
        const frame = Math.floor(elapsed / FRAME_MS);
        if (elapsed >= TRANSITION_MS) {
          show(next);
          timeoutId = setTimeout(nextPhrase, HOLD_MS);
          return;
        }
        const text = characters.map(character => {
          if (frame >= character.end) return character.to;
          if (frame < character.start) return character.from;
          if (!character.symbol || Math.random() < .28) {
            character.symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
          }
          return character.symbol;
        }).join("");
        show(text);
        frameId = requestAnimationFrame(decode);
      }
      frameId = requestAnimationFrame(decode);
    }

    function updatePreference() {
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      show(PHRASES[index]);
      timeoutId = setTimeout(nextPhrase, TRANSITION_MS + HOLD_MS);
    }

    timeoutId = setTimeout(nextPhrase, TRANSITION_MS + HOLD_MS);
    preference.addEventListener("change", updatePreference);
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      preference.removeEventListener("change", updatePreference);
    };
  }, []);

  return <span className="glitch-rotator" role="group" aria-label={display.phrase}>
    <span className="glitch-prompt" aria-hidden="true">&gt;</span>
    <span key={display.cycle} className="glitch-text" data-glitch={display.cycle > 0}
      data-text={display.text} aria-hidden="true">{display.text}</span>
    <span className="glitch-cursor" aria-hidden="true"/>
  </span>;
}
