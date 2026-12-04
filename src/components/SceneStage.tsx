"use client";

import { useEffect, useRef } from "react";

type Scene = { id: string; name: string };

// The star layers are painted once. Their drift and the camera move on separate planes.
function paintStars(canvas: HTMLCanvasElement, seed: number, count: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < count; i++) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = 0.3 + random() ** 3 * 1.1;
    ctx.fillStyle = `rgba(204,226,244,${0.22 + random() * 0.64})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function SceneStage({ scenes, active }: { scenes: Scene[]; active: number }) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const plates = [...root.querySelectorAll<HTMLElement>(".plate")];
    const sections = scenes.map(scene => document.getElementById(scene.id)!);
    const course = document.querySelector<HTMLElement>(".orbit-strip");
    const transit = root.querySelector<HTMLCanvasElement>(".transit-field")!;
    const ctx = transit.getContext("2d");
    const dust = Array.from({ length: 160 }, (_, i) => {
      const angle = i * 2.399963;
      const radius = .15 + (i * .618034) % 1;
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, z: (i * .754878) % 1 };
    });
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const pointer = matchMedia("(pointer: fine)");
    let tops: number[] = [];
    let frame = 0;
    let visible: number[] = [];

    root.querySelectorAll<HTMLCanvasElement>(".eclipse-sky canvas").forEach((canvas, i) => paintStars(canvas, 92 + i, i === 0 ? 1300 : 330));

    function drawTransit(position: number, strength: number) {
      if (!ctx) return;
      const { width, height } = transit;
      ctx.clearRect(0, 0, width, height);
      if (strength < .015) return;
      const focal = Math.max(width, height) * .49;
      ctx.strokeStyle = `rgba(194,221,234,${strength * .46})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const star of dust) {
        const depth = .13 + ((star.z - position * .8) % 1 + 1) % 1;
        const head = focal / depth;
        const tail = focal / (depth + .018 * strength);
        ctx.moveTo(width * .52 + star.x * tail, height * .43 + star.y * tail);
        ctx.lineTo(width * .52 + star.x * head, height * .43 + star.y * head);
      }
      ctx.stroke();
    }

    function update() {
      frame = 0;
      if (!root || !motion.matches) return;
      const y = window.scrollY;
      // Blend during the trip between chapters. Long records stay still while being read.
      let from = 0;
      while (from + 1 < tops.length && tops[from + 1] <= y) from++;
      const to = Math.min(from + 1, tops.length - 1);
      const distance = Math.max(1, Math.min(innerHeight, tops[to] - tops[from]));
      const t = from === to ? 0 : Math.min(1, Math.max(0, 1 - (tops[to] - y) / distance));
      const blend = t * t * (3 - 2 * t);
      const progress = from + blend;
      course?.style.setProperty("--course-x", `${100 * (progress + .5) / scenes.length}%`);
      course?.style.setProperty("--course-rise", `${-3 * Math.sin(Math.PI * progress / (scenes.length - 1))}px`);
      root.style.setProperty("--departure", String(from === 0 ? blend : 1));
      drawTransit(progress, Math.sin(Math.PI * blend) ** 2);
      const nextVisible = from === to || t === 0 ? [from] : [from, to];
      for (const i of visible) {
        if (!nextVisible.includes(i)) {
          plates[i].style.removeProperty("--exposure");
          sections[i].style.removeProperty("--passage");
        }
      }
      plates[from].style.setProperty("--exposure", String(1 - blend));
      plates[from].style.setProperty("--zoom", String(1 + .22 * blend));
      sections[from].style.setProperty("--passage", String(blend));
      if (to !== from && t > 0) {
        plates[to].style.setProperty("--exposure", String(blend));
        plates[to].style.setProperty("--zoom", String(1.14 - .14 * blend));
        sections[to].style.setProperty("--passage", String(blend - 1));
      }

      root.dataset.camera = "on";
      visible = nextVisible;
    }
    function schedule() {
      if (!frame && motion.matches) frame = requestAnimationFrame(update);
    }
    function measure() {
      tops = sections.map(el => el.getBoundingClientRect().top + scrollY);
      if (transit.width !== innerWidth) transit.width = innerWidth;
      if (transit.height !== innerHeight) transit.height = innerHeight;
      schedule();
    }
    function move(event: PointerEvent) {
      if (!root || !motion.matches || !pointer.matches || event.pointerType !== "mouse") return;
      root.style.setProperty("--camera-x", ((.5 - event.clientX / innerWidth) * 16) + "px");
      root.style.setProperty("--camera-y", ((.5 - event.clientY / innerHeight) * 10) + "px");
    }
    function preferenceChanged() {
      if (root) delete root.dataset.camera;
      measure();
    }
    const observer = new ResizeObserver(measure);
    sections.forEach(section => observer.observe(section));
    measure();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    motion.addEventListener("change", preferenceChanged);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      motion.removeEventListener("change", preferenceChanged);
    };
  }, [scenes]);

  return <div className="scenery" ref={stage} aria-hidden="true">
    {scenes.map(({ id }, i) => <div className={"plate plate-" + id} key={id} data-active={active === i}>
      {id === "home" && <><div className="eclipse-frame">
        <div className="eclipse-sky"><canvas width="1680" height="620"/><canvas width="1680" height="620"/></div>
        <div className="sunlight"/>
      </div><div className="orbiter-track"><div className="orbiter"/></div></>}
    </div>)}
    <canvas className="transit-field"/>
  </div>;
}
