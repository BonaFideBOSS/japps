"use client";

import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

export function GameControls({
  sound,
  onReset,
  resetLabel = "New game",
  resetDisabled = false,
}: {
  sound: { enabled: boolean; toggle: () => void };
  onReset: () => void;
  resetLabel?: string;
  resetDisabled?: boolean;
}) {
  return (
    <div className="game-controls">
      <Button
        variant="outline"
        size="icon"
        onClick={sound.toggle}
        aria-label={sound.enabled ? "Mute sound" : "Enable sound"}
        title={sound.enabled ? "Mute sound" : "Enable sound"}
        aria-pressed={!sound.enabled}
      >
        {sound.enabled ? <Volume2 /> : <VolumeX />}
      </Button>
      <Button onClick={onReset} className="game-reset" disabled={resetDisabled}>
        <RotateCcw /> {resetLabel}
      </Button>
    </div>
  );
}
