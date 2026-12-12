"use client";

import { useEffect, useRef, useState } from "react";

interface HeroLoadingVeilProps {
  loadProgress: number;
  sceneReady: boolean;
  onLifted: () => void;
}

export default function HeroLoadingVeil({
  loadProgress,
  sceneReady,
  onLifted,
}: HeroLoadingVeilProps) {
  const clipRectRef = useRef<SVGRectElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  const loadProgressRef = useRef(loadProgress);
  loadProgressRef.current = loadProgress;
  const sceneReadyRef = useRef(sceneReady);
  sceneReadyRef.current = sceneReady;
  const onLiftedRef = useRef(onLifted);
  onLiftedRef.current = onLifted;

  const [lifting, setLifting] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;
    let current = 0;
    let lastShownPct = -1;
    let lastTime = performance.now();
    let liftTriggered = false;
    let t1: number | undefined;
    let t2: number | undefined;

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const cap = sceneReadyRef.current ? 100 : Math.min(92, loadProgressRef.current);
      if (current < cap) {
        const rate = 1 - Math.pow(0.004, dtSec);
        current = Math.min(cap, current + Math.max(0.45, (cap - current) * rate));
      }

      if (clipRectRef.current) {
        clipRectRef.current.setAttribute("height", ((180 * current) / 100).toFixed(2));
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${(current / 100).toFixed(4)})`;
      }
      const rounded = Math.round(current);
      if (pctRef.current && rounded !== lastShownPct) {
        lastShownPct = rounded;
        pctRef.current.textContent = `${rounded}%`;
      }

      if (sceneReadyRef.current && current >= 99.4 && !liftTriggered) {
        liftTriggered = true;
        t1 = window.setTimeout(() => {
          setLifting(true);
          onLiftedRef.current();
        }, 120);
        t2 = window.setTimeout(() => {
          setGone(true);
        }, 780);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (t1 !== undefined) window.clearTimeout(t1);
      if (t2 !== undefined) window.clearTimeout(t2);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden={lifting}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F4F4F0] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] ${
        lifting
          ? "pointer-events-none -translate-y-4 opacity-0"
          : "opacity-100"
      }`}
    >
      {/* Silhouette filling smoothly from the top */}
      <div className="relative flex flex-col items-center">
        <svg
          viewBox="0 0 180 180"
          className="h-32 w-32 sm:h-36 sm:w-36"
          fill="none"
        >
          <defs>
            <clipPath id="helmet-fill-top">
              <rect ref={clipRectRef} x="0" y="0" width="180" height="0" />
            </clipPath>
          </defs>

          {/* Outer Athlete Crest Silhouette Path */}
          <path
            d="M90 18C77 18 67 28 67 41C67 51 73 59 82 63L54 74C42 79 34 91 34 104V148C34 156 41 162 49 162H131C139 162 146 156 146 148V104C146 91 138 79 126 74L98 63C107 59 113 51 113 41C113 28 103 18 90 18Z"
            stroke="#1F241B"
            strokeOpacity="0.18"
            strokeWidth="2"
          />

          {/* Top-down filling silhouette */}
          <g clipPath="url(#helmet-fill-top)">
            <path
              d="M90 18C77 18 67 28 67 41C67 51 73 59 82 63L54 74C42 79 34 91 34 104V148C34 156 41 162 49 162H131C139 162 146 156 146 148V104C146 91 138 79 126 74L98 63C107 59 113 51 113 41C113 28 103 18 90 18Z"
              fill="#1F241B"
            />
            <path
              d="M58 96L90 112L122 96"
              stroke="#D4A373"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M66 134H114"
              stroke="#22D3EE"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <div className="mt-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#1F241B]/65">
          <span>WELFIT 01 // COMPILING SCENE</span>
          <span ref={pctRef} className="tabular-nums text-[#1F241B]">
            0%
          </span>
        </div>
      </div>

      {/* 4px GPU-composited meter along the foot */}
      <div className="absolute inset-x-0 bottom-0 h-[4px] overflow-hidden bg-[#1F241B]/10">
        <div
          ref={barRef}
          className="relative h-full w-full origin-left bg-[#1F241B] will-change-transform"
          style={{ transform: "scaleX(0)" }}
        >
          <span className="absolute right-0 top-0 h-full w-10 bg-gradient-to-r from-transparent to-[#22D3EE]" />
        </div>
      </div>
    </div>
  );
}
