"use client";

import { useEffect, useRef } from "react";
import { dieRollDuration, drawDie, rollRotation, settledRotation } from "./die";

export function DieVisual({
  value,
  rolling,
}: {
  value: number;
  rolling: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rotation = useRef(settledRotation(value));

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startRotation = rotation.current;
    const finalRotation = settledRotation(value);
    let frame = 0;
    function paint() {
      if (surface) drawDie(surface, rotation.current);
    }
    const observer = new ResizeObserver(paint);
    observer.observe(surface);

    if (rolling && !motion.matches) {
      const start = performance.now();
      function animate(now: number) {
        const progress = Math.min(1, (now - start) / dieRollDuration);
        rotation.current =
          motion.matches || progress === 1
            ? finalRotation
            : rollRotation(startRotation, value, progress);
        paint();
        if (!motion.matches && progress < 1)
          frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    } else {
      rotation.current = finalRotation;
      paint();
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [value, rolling]);

  return <canvas ref={canvas} className="ludo-die-render" />;
}
