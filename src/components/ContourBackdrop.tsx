"use client";

import { useEffect, useRef } from "react";
import { subscribeTicker } from "@/lib/motion";

interface ContourBackdropProps {
  lineColor?: string;
  lineWidth?: number;
  levels?: number;
  speed?: number;
  scale?: number;
  className?: string;
}

/**
 * Marching-squares animated topographic contour backdrop using the exact
 * four-sine analytic field from the design spec. Automatically pauses when
 * offscreen (with a 10-frame tail) and freezes on reduced motion.
 */
export default function ContourBackdrop({
  lineColor = "rgba(255, 255, 255, 0.08)",
  lineWidth = 1.2,
  levels = 3,
  speed = 0.45,
  scale = 3.2,
  className = "",
}: ContourBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let inView = false;
    let tail = 10;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
          tail = 10;
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const field = (px: number, py: number, t: number): number => {
      const qx = px + Math.sin(py * 0.8 + t * 0.7) * 0.37;
      const qy = py + Math.cos(px * 0.7 - t * 0.6) * 0.37;
      let f = Math.sin(qx * 1.0 + t * 0.6) * 0.5;
      f += Math.sin(qy * 0.85 - t * 0.45) * 0.45;
      f += Math.sin((qx + qy) * 0.65 + t * 0.35) * 0.35;
      f += Math.sin((qx - qy) * 0.95 - t * 0.55) * 0.25;
      return f * 0.5 + 0.5;
    };

    const drawFrame = (tSec: number) => {
      if (width === 0 || height === 0) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cols = Math.max(20, Math.min(42, Math.round(width / 34)));
      const rows = Math.max(14, Math.min(30, Math.round(height / 34)));
      const cellW = width / cols;
      const cellH = height / rows;
      const aspect = width / Math.max(1, height);

      const grid = new Float32Array((cols + 1) * (rows + 1));
      for (let j = 0; j <= rows; j++) {
        const ny = (j / rows) * 2 - 1;
        for (let i = 0; i <= cols; i++) {
          const nx = ((i / cols) * 2 - 1) * aspect;
          grid[j * (cols + 1) + i] = field(nx * scale, ny * scale, tSec);
        }
      }

      ctx.strokeStyle = lineColor;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();

      for (let lvl = 1; lvl <= levels; lvl++) {
        const iso = lvl / (levels + 1);
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const idx = j * (cols + 1) + i;
            const a = grid[idx];
            const b = grid[idx + 1];
            const c = grid[idx + cols + 2];
            const d = grid[idx + cols + 1];

            const state =
              (a >= iso ? 8 : 0) |
              (b >= iso ? 4 : 0) |
              (c >= iso ? 2 : 0) |
              (d >= iso ? 1 : 0);

            if (state === 0 || state === 15) continue;

            const x0 = i * cellW;
            const y0 = j * cellH;
            const interp = (v1: number, v2: number) =>
              Math.abs(v2 - v1) < 1e-5 ? 0.5 : (iso - v1) / (v2 - v1);

            const top: [number, number] = [x0 + interp(a, b) * cellW, y0];
            const right: [number, number] = [
              x0 + cellW,
              y0 + interp(b, c) * cellH,
            ];
            const bottom: [number, number] = [
              x0 + interp(d, c) * cellW,
              y0 + cellH,
            ];
            const left: [number, number] = [x0, y0 + interp(a, d) * cellH];

            const seg = (p1: [number, number], p2: [number, number]) => {
              ctx.moveTo(p1[0], p1[1]);
              ctx.lineTo(p2[0], p2[1]);
            };

            switch (state) {
              case 1:
              case 14:
                seg(left, bottom);
                break;
              case 2:
              case 13:
                seg(bottom, right);
                break;
              case 3:
              case 12:
                seg(left, right);
                break;
              case 4:
              case 11:
                seg(top, right);
                break;
              case 5:
                seg(left, top);
                seg(bottom, right);
                break;
              case 6:
              case 9:
                seg(top, bottom);
                break;
              case 7:
              case 8:
                seg(left, top);
                break;
              case 10:
                seg(left, bottom);
                seg(top, right);
                break;
            }
          }
        }
      }
      ctx.stroke();
    };

    if (reduced) {
      drawFrame(0);
      return () => {
        ro.disconnect();
        io.disconnect();
      };
    }

    let start: number | null = null;
    const unsub = subscribeTicker(
      (time) => {
        if (!inView && tail <= 0) return;
        if (!inView) tail -= 1;
        if (start === null) start = time;
        drawFrame(((time - start) / 1000) * speed);
      },
      () => 0
    );

    return () => {
      ro.disconnect();
      io.disconnect();
      unsub();
    };
  }, [lineColor, lineWidth, levels, speed, scale]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
