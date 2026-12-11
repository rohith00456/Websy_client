"use client";

import { useEffect, useRef } from "react";
import { subscribeTicker } from "@/lib/motion";

interface HalftoneReticleProps {
  dotColor?: string;
  accentColor?: string;
  className?: string;
}

/**
 * Instrument-panel halftone dot lattice with offscreen resting-field cache,
 * cursor reticle (two crosshair arms along the cursor's lattice row & column),
 * and a 6s one-shot perimeter trace on arrival.
 */
export default function HalftoneReticle({
  dotColor = "#4D4D4D",
  accentColor = "#E0202D",
  className = "",
}: HalftoneReticleProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d");

    const coarse = window.matchMedia(
      "(hover: none) and (pointer: coarse)"
    ).matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let inView = false;
    let tail = 10;
    let traceStartedAt: number | null = null;
    let heat = 1;
    let reticleArmed = false;

    const pitch = 22;
    const dotRadius = 1.6;
    const reticleRadius = 155;

    const pointer = { x: -1, y: -1, active: false };
    const smoothed = { x: -1, y: -1 };

    const bakeRestingDots = () => {
      if (!offCtx || width === 0 || height === 0) return;
      offscreen.width = Math.max(1, Math.floor(width * dpr));
      offscreen.height = Math.max(1, Math.floor(height * dpr));
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      offCtx.clearRect(0, 0, width, height);
      offCtx.fillStyle = dotColor;
      offCtx.globalAlpha = 0.38;

      const cols = Math.ceil(width / pitch);
      const rows = Math.ceil(height / pitch);
      offCtx.beginPath();
      for (let r = 0; r <= rows; r++) {
        const cy = r * pitch + pitch * 0.5;
        for (let c = 0; c <= cols; c++) {
          const cx = c * pitch + pitch * 0.5;
          offCtx.moveTo(cx + dotRadius, cy);
          offCtx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
        }
      }
      offCtx.fill();
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      bakeRestingDots();
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
          tail = 10;
          if (entry.isIntersecting && traceStartedAt === null) {
            traceStartedAt = performance.now();
          }
        }
      },
      { threshold: 0.25 }
    );
    io.observe(canvas);

    const onMove = (e: PointerEvent) => {
      if (coarse || reduced || !reticleArmed) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        if (!pointer.active) {
          smoothed.x = x;
          smoothed.y = y;
        }
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    const unsub = subscribeTicker(
      (time) => {
        if (!inView && tail <= 0) return;
        if (!inView) tail -= 1;
        if (width === 0 || height === 0) return;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(offscreen, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (pointer.active) {
          smoothed.x += (pointer.x - smoothed.x) * 0.22;
          smoothed.y += (pointer.y - smoothed.y) * 0.22;

          if (reticleArmed) {
            const cols = Math.ceil(width / pitch);
            const rows = Math.ceil(height / pitch);
            const pCol = Math.round(smoothed.x / pitch);
            const pRow = Math.round(smoothed.y / pitch);

            const minR = Math.max(0, Math.floor((smoothed.y - reticleRadius * 1.45) / pitch));
            const maxR = Math.min(rows, Math.ceil((smoothed.y + reticleRadius * 1.45) / pitch));
            const minC = Math.max(0, Math.floor((smoothed.x - reticleRadius * 1.45) / pitch));
            const maxC = Math.min(cols, Math.ceil((smoothed.x + reticleRadius * 1.45) / pitch));

            // Only touch dots near the reticle or along its crosshair arms
            const drawLitCell = (r: number, c: number, light: number) => {
              if (light <= 0.34 || (r + c) % 2 !== 0) return;
              const cx = c * pitch + pitch * 0.5;
              const cy = r * pitch + pitch * 0.5;
              const size = (0.52 + 0.34 * light) * (pitch * 0.45);
              ctx.fillStyle = accentColor;
              ctx.globalAlpha = 0.3 + 0.55 * light;
              ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
            };

            for (let r = minR; r <= maxR; r++) {
              for (let c = minC; c <= maxC; c++) {
                const cx = c * pitch + pitch * 0.5;
                const cy = r * pitch + pitch * 0.5;
                let light = 0;
                const dist = Math.hypot(cx - smoothed.x, cy - smoothed.y);
                if (dist < reticleRadius) {
                  light = 1 - dist / reticleRadius;
                }
                if (r === pRow || c === pCol) {
                  const armDist =
                    r === pRow
                      ? Math.abs(cx - smoothed.x)
                      : Math.abs(cy - smoothed.y);
                  if (armDist < reticleRadius * 1.45) {
                    light = Math.max(
                      light,
                      0.55 * (1 - armDist / (reticleRadius * 1.45))
                    );
                  }
                }
                drawLitCell(r, c, light);
              }
            }
            ctx.globalAlpha = 1;
          }
        }

        // 6-second clockwise perimeter trace on first arrival, cooling to reticle arm
        if (traceStartedAt !== null && !reduced) {
          const elapsed = time - traceStartedAt;
          const lapT = Math.min(1, elapsed / 6000);
          const easedLap = 0.5 - 0.5 * Math.cos(Math.PI * lapT);

          if (lapT >= 1) {
            const coolT = Math.min(1, (elapsed - 6000) / 800);
            heat = 1 - Math.pow(coolT, 3);
            if (coolT >= 1) reticleArmed = true;
          }

          const pad = 20;
          const rw = Math.max(10, width - pad * 2);
          const rh = Math.max(10, height - pad * 2);
          const perim = 2 * (rw + rh);
          const drawLen = easedLap * perim;

          ctx.save();
          ctx.lineWidth = 2;
          ctx.strokeStyle = accentColor;
          ctx.globalAlpha = 0.35 + 0.5 * heat;
          ctx.beginPath();
          ctx.moveTo(pad, pad);
          let rem = drawLen;
          let tipX = pad;
          let tipY = pad;

          const topSeg = Math.min(rem, rw);
          ctx.lineTo(pad + topSeg, pad);
          tipX = pad + topSeg;
          rem -= topSeg;

          if (rem > 0) {
            const rightSeg = Math.min(rem, rh);
            ctx.lineTo(pad + rw, pad + rightSeg);
            tipX = pad + rw;
            tipY = pad + rightSeg;
            rem -= rightSeg;
          }
          if (rem > 0) {
            const botSeg = Math.min(rem, rw);
            ctx.lineTo(pad + rw - botSeg, pad + rh);
            tipX = pad + rw - botSeg;
            tipY = pad + rh;
            rem -= botSeg;
          }
          if (rem > 0) {
            const leftSeg = Math.min(rem, rh);
            ctx.lineTo(pad, pad + rh - leftSeg);
            tipX = pad;
            tipY = pad + rh - leftSeg;
          }
          ctx.stroke();

          if (heat > 0.02) {
            ctx.globalCompositeOperation = "lighter";
            const grad = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 22);
            grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * heat})`);
            grad.addColorStop(0.4, `rgba(224, 32, 45, ${0.55 * heat})`);
            grad.addColorStop(1, "rgba(224, 32, 45, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(tipX, tipY, 22, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (reduced) {
          reticleArmed = true;
        }
      },
      () => (coarse ? 1000 / 30 - 2 : 0)
    );

    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      unsub();
    };
  }, [dotColor, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
