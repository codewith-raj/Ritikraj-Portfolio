"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, VolumeX } from "lucide-react";


const scores = [
  [55, 82.41, 164.81], [65.41, 98, 146.83], [55, 110, 146.83],
  [73.42, 110, 146.83],
  [49, 73.42, 123.47], [61.74, 92.5, 138.59], [65.41, 82.41, 130.81],
  [55, 82.41, 110],
];
type Ambience = { context: AudioContext; master: GainNode; voices: OscillatorNode[] };

export function SoundControl({ chapter }: { chapter: number }) {
  const audio = useRef<Ambience | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    function visibilityChanged() {
      const context = audio.current?.context;
      if (context) void (document.hidden ? context.suspend() : context.resume()).catch(() => {});
    }
    document.addEventListener("visibilitychange", visibilityChanged);
    return () => {
      document.removeEventListener("visibilitychange", visibilityChanged);
      void audio.current?.context.close();
      audio.current = null;
    };
  }, []);

  useEffect(() => {
    const rig = audio.current;
    if (!rig) return;
    const cue = rig.context.createOscillator();
    const envelope = rig.context.createGain();
    const now = rig.context.currentTime;
    cue.frequency.value = 270 + chapter * 25;
    envelope.gain.setValueAtTime(.12, now);
    envelope.gain.exponentialRampToValueAtTime(.001, now + .13);
    cue.connect(envelope).connect(rig.master);
    cue.onended = () => { cue.disconnect(); envelope.disconnect(); };
    cue.start(now); cue.stop(now + .14);
    rig.voices.forEach((voice, i) => {
      voice.frequency.setTargetAtTime(scores[chapter][i], rig.context.currentTime, .45);
    });
  }, [chapter, on]);

  async function toggleSound() {
    const rig = audio.current;
    if (rig) {
      audio.current = null;
      setOn(false);
      rig.master.gain.setTargetAtTime(0, rig.context.currentTime, .035);
      window.setTimeout(() => void rig.context.close(), 180);
      return;
    }
    if (!window.AudioContext) return;
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    const voices = scores[chapter].map((pitch, i) => {
      const voice = context.createOscillator();
      const gain = context.createGain();
      gain.gain.value = [1, .42, .19][i];
      voice.frequency.value = pitch;
      voice.connect(gain).connect(master);
      voice.start();
      return voice;
    });
    audio.current = { context, master, voices };
    try {
      await context.resume();
      if (audio.current?.context !== context) return;
      master.gain.setTargetAtTime(.034, context.currentTime, .5);
      setOn(true);
    } catch {
      if (audio.current?.context === context) {
        audio.current = null;
        await context.close();
      }
    }
  }

  return <button type="button" className="hud-icon" aria-label="Ambient sound" aria-pressed={on}
    title={on ? "Mute ambient sound" : "Play ambient sound"} onClick={toggleSound}>
    {on ? <AudioLines size={18} /> : <VolumeX size={18} />}
  </button>;
}
