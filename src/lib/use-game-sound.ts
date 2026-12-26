"use client";

import { useSyncExternalStore } from "react";

type Sound = "move" | "merge" | "win" | "reset" | "lose" | "dice" | "step";
const storageKey = "japps:sound";
const preferenceEvent = "japps:sound-changed";
let fallbackEnabled = true;
let context: AudioContext | undefined;

const melodies: Record<Exclude<Sound, "dice" | "step">, number[]> = {
  move: [440],
  merge: [523, 659],
  win: [523, 659, 784, 1047],
  reset: [330, 440],
  lose: [392, 294],
};

function getEnabled() {
  try {
    const preference = localStorage.getItem(storageKey);
    return preference === null ? fallbackEnabled : preference !== "off";
  } catch {
    return fallbackEnabled;
  }
}

function subscribe(listener: () => void) {
  window.addEventListener(preferenceEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(preferenceEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

// Short bursts of filtered noise and a wooden-sounding impact simulate a
// die bouncing on the board and a token dropping onto a square.
function playBoardImpact(audio: AudioContext, sound: "dice" | "step") {
  const buffer = audio.createBuffer(
    1,
    Math.floor(audio.sampleRate * 0.055),
    audio.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.random() * 2 - 1;
  }
  const impacts = sound === "dice" ? [0, 0.1, 0.22, 0.38, 0.55, 0.7] : [0];
  for (const [index, delay] of impacts.entries()) {
    const start = audio.currentTime + delay;
    const noise = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    noise.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = sound === "dice" ? 1650 - index * 85 : 1050;
    filter.Q.value = 0.75;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(
      sound === "dice" ? 0.12 : 0.072,
      start + 0.004,
    );
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.055);
    noise.connect(filter).connect(gain).connect(audio.destination);
    noise.start(start);

    const impact = audio.createOscillator();
    const impactGain = audio.createGain();
    impact.type = "triangle";
    impact.frequency.setValueAtTime(
      sound === "dice" ? 225 - index * 9 : 175,
      start,
    );
    impact.frequency.exponentialRampToValueAtTime(85, start + 0.04);
    impactGain.gain.setValueAtTime(sound === "dice" ? 0.045 : 0.028, start);
    impactGain.gain.exponentialRampToValueAtTime(0.001, start + 0.055);
    impact.connect(impactGain).connect(audio.destination);
    impact.start(start);
    impact.stop(start + 0.06);
  }
}

function playSound(sound: Sound) {
  if (!getEnabled()) return;
  try {
    context ??= new AudioContext();
    const audio = context;
    void audio.resume().catch(() => undefined);
    if (sound === "dice" || sound === "step") {
      playBoardImpact(audio, sound);
      return;
    }
    melodies[sound].forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.09;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.15);
    });
  } catch {
    // Audio can be unavailable or blocked. Gameplay remains available.
  }
}

function setEnabled(next: boolean) {
  if (next === getEnabled()) return;
  fallbackEnabled = next;
  try {
    localStorage.setItem(storageKey, next ? "on" : "off");
  } catch {
    // The preference still works for this session.
  }
  window.dispatchEvent(new Event(preferenceEvent));
}

export function useGameSound() {
  const enabled = useSyncExternalStore(subscribe, getEnabled, () => true);
  function toggle() {
    const next = !getEnabled();
    setEnabled(next);
    if (next) playSound("move");
  }
  return { enabled, setEnabled, toggle, play: playSound };
}
