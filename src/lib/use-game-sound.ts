"use client";

import { useSyncExternalStore } from "react";

type Sound = "move" | "merge" | "win" | "reset" | "lose";
const storageKey = "japps:sound";
const preferenceEvent = "japps:sound-changed";
let fallbackEnabled = true;
let context: AudioContext | undefined;

const melodies: Record<Sound, number[]> = {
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

function playSound(sound: Sound) {
  if (!getEnabled()) return;
  try {
    context ??= new AudioContext();
    const audio = context;
    void audio.resume().catch(() => undefined);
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

export function useGameSound() {
  const enabled = useSyncExternalStore(subscribe, getEnabled, () => true);
  function toggle() {
    const next = !getEnabled();
    fallbackEnabled = next;
    try {
      localStorage.setItem(storageKey, next ? "on" : "off");
    } catch {
      // The preference still works for this session.
    }
    window.dispatchEvent(new Event(preferenceEvent));
    if (next) playSound("move");
  }
  return { enabled, toggle, play: playSound };
}
