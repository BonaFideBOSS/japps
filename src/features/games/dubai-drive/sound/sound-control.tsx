"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useGameSound } from "@/lib/use-game-sound";
import type { MapIndex } from "../grid";
import type { Ambience, City } from "./ambience";
import { savedVolume, saveVolume, USUAL } from "./volume";

/** Volume and mute of the city, and the engine behind them. */
export function useCitySound(index: MapIndex | null) {
  const { enabled, setEnabled } = useGameSound();
  const [volume, setVolume] = useState(USUAL);
  /** Counts presses of M, each of which shows for a moment what it did. */
  const [note, setNote] = useState(0);
  const engine = useRef<Ambience | null>(null);
  const city = useRef<City | null>(null);
  const starting = useRef(false);
  const share = enabled ? volume : 0;
  const latest = useRef({ share, index });
  latest.current = { share, index };

  useEffect(() => setVolume(savedVolume()), []);
  useEffect(() => engine.current?.setVolume(share), [share]);

  /** Browsers allow sound from the first click or key on. */
  const start = useCallback(() => {
    if (engine.current || starting.current || !latest.current.share) return;
    const { index } = latest.current;
    if (!index || typeof AudioContext === "undefined") return;
    starting.current = true;
    const context = new AudioContext({ latencyHint: "playback" });
    void context.resume().catch(() => undefined);
    const phone = window.matchMedia("(pointer: coarse)").matches;
    import("./ambience").then(
      ({ Ambience }) => {
        if (!starting.current) {
          void context.close();
          return;
        }
        starting.current = false;
        const made = new Ambience(context, index, phone);
        made.city = city.current;
        made.setVolume(latest.current.share);
        engine.current = made;
      },
      () => {
        starting.current = false;
        void context.close();
      },
    );
  }, []);

  useEffect(() => {
    const stop = new AbortController();
    const wake = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest(".play-panel")
      )
        start();
    };
    for (const type of ["pointerup", "keydown", "click"] as const)
      window.addEventListener(type, wake, { signal: stop.signal });
    return () => {
      stop.abort();
      starting.current = false;
      engine.current?.dispose();
      engine.current = null;
    };
  }, [start]);

  /** Hands over the city that is seen now, or null while there is none. */
  const listenTo = useCallback((next: City | null) => {
    city.current = next;
    if (!engine.current) return;
    engine.current.city = next;
    engine.current.setVolume(latest.current.share);
  }, []);

  const change = useCallback(
    (next: number) => {
      setVolume(next);
      saveVolume(next);
      latest.current.share = next;
      if (next > 0) {
        setEnabled(true);
        start();
      }
    },
    [setEnabled, start],
  );
  const muted = share === 0;
  const toggle = useCallback(() => {
    if (!muted) setEnabled(false);
    else change(volume || USUAL);
  }, [muted, volume, change, setEnabled]);

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.code !== "KeyM" || event.repeat || event.defaultPrevented)
        return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const at = document.activeElement;
      if (at?.closest("input, textarea, [role=combobox], [role=listbox]"))
        return;
      toggle();
      setNote((n) => n + 1);
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [toggle]);

  return { volume, muted, note, change, toggle, listenTo };
}

export function SoundSlider({
  volume,
  muted,
  change,
  toggle,
}: {
  volume: number;
  muted: boolean;
  change: (volume: number) => void;
  toggle: () => void;
}) {
  const percent = muted ? 0 : Math.round(volume * 100);
  return (
    <div className="dubai-quality">
      <div>
        <span id="dubai-sound">Sound</span>
        <Button
          size="icon-xs"
          variant={muted ? "default" : "outline"}
          aria-label="Mute"
          aria-pressed={muted}
          aria-keyshortcuts="M"
          title={muted ? "Turn sound on (M)" : "Mute (M)"}
          onClick={toggle}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </Button>
      </div>
      <Slider
        aria-labelledby="dubai-sound"
        aria-valuetext={muted ? "Muted" : `${percent} percent`}
        value={[percent]}
        step={5}
        onValueChange={([next]) => change(next / 100)}
      />
    </div>
  );
}
