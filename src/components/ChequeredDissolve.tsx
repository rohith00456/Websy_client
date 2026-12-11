"use client";

import { useCallback, useEffect, useRef } from "react";
import { useScrollProgress, SPRINGS } from "@/lib/motion";

interface ChequeredDissolveProps {
  /** Color of the previous block carrying into this block */
  surfaceColor?: string;
  /** Accent square flash color */
  accentColor?: string;
  className?: string;
}

const CELL = 24;
const SOLID_UNTIL = 0.16;
const LIFT = 2;
const ACCENT_SHARE = 0.06;

function noise(x: number, y: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export default function ChequeredDissolve({
  surfaceColor = "#050505",
  accentColor = "#FFC928",
  className = "",
}: ChequeredDissolveProps) {
  const bandRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);

  const render = useCallback(
    (progress: number) => {
      const canvas = canvasRef.current;
      const band = bandRef.current;
      if (!canvas || !band) return;

      const width = band.clientWidth;
      const height = band.clientHeight;
      if (width === 0 || height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(width * dpr);
      const targetH = Math.floor(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const columns = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);
      const lift = progress * LIFT;

      for (let y = 0; y < rows; y += 1) {
        const depth = y / Math.max(1, rows - 1) + lift;
        if (depth > 1) break;
        const solid = depth <= SOLID_UNTIL;
        const fade = clamp01(1 - (depth - SOLID_UNTIL) / (1 - SOLID_UNTIL));
        if (!solid && fade <= 0) break;

        for (let x = 0; x < columns; x += 1) {
          if (!solid) {
            if ((x + y) % 2 !== 0) continue;
            if (noise(x, y) > fade) continue;
          }
          ctx.fillStyle =
            !solid && noise(x + 101, y + 57) < ACCENT_SHARE
              ? accentColor
              : surfaceColor;
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    },
    [accentColor, surfaceColor]
  );

  useScrollProgress(
    bandRef,
    "top_bottom",
    "top_top",
    SPRINGS.TRIGGER,
    (p) => {
      progressRef.current = p;
      render(p);
    }
  );

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    render(progressRef.current);

    const observer = new ResizeObserver(() => {
      render(progressRef.current);
    });
    observer.observe(band);
    return () => observer.disconnect();
  }, [render]);

  return (
    <div
      ref={bandRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 h-[28svh] sm:h-[32svh] ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
