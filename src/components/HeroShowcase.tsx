"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { HERO_EDITABLE_CONTENT } from "@/data/siteContent";
import ContourBackdrop from "@/components/ContourBackdrop";
import ChamferButton from "@/components/ChamferButton";
import { subscribeTicker } from "@/lib/motion";

function BracketCorners() {
  const corners = [
    "right-0 top-0",
    "left-0 top-0 -scale-x-100",
    "left-0 bottom-0 -scale-100",
    "right-0 bottom-0 -scale-y-100",
  ];
  return (
    <>
      {corners.map((pos, idx) => (
        <svg
          key={idx}
          viewBox="0 0 10.5 10.5"
          aria-hidden="true"
          className={`pointer-events-none absolute h-2.5 w-2.5 text-[#1F241B]/70 ${pos}`}
          fill="none"
        >
          <path d="M0 0.5H10V10.5" stroke="currentColor" strokeWidth="1" />
        </svg>
      ))}
    </>
  );
}

export default function HeroShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgWordRef = useRef<HTMLDivElement | null>(null);
  const athleteRef = useRef<HTMLDivElement | null>(null);
  const cardTopRef = useRef<HTMLDivElement | null>(null);
  const cardBottomRef = useRef<HTMLDivElement | null>(null);
  const relightRef = useRef<HTMLDivElement | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [revealed, setRevealed] = useState(false);
  const [counterVal, setCounterVal] = useState(0);

  // Trigger smooth reveal when section approaches or enters viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (rect.top < vh * 0.88 && rect.bottom > 0) {
        setRevealed(true);
      }
    };

    checkVisible();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.02 }
    );
    io.observe(el);
    window.addEventListener("scroll", checkVisible, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", checkVisible);
    };
  }, []);

  // Smooth count-up for +50K community stat once revealed
  useEffect(() => {
    if (!revealed) return;
    let rafId: number | null = null;
    const start = performance.now();
    const duration = 1150;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setCounterVal(Math.round(eased * 50));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [revealed]);

  // Smooth frame-rate-independent pointer parallax, floating card breath (desktop + mobile), and trail
  useEffect(() => {
    const section = sectionRef.current;
    const trailCanvas = trailCanvasRef.current;
    if (!section || !trailCanvas) return;

    const coarse = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const pointer = { x: 0, y: 0, seen: false };
    const smoothed = { x: 0, y: 0 };
    const last = { x: 0, y: 0 };
    let pace = 0;

    const TRAIL_COUNT = coarse ? 14 : 32;
    const trail = Array.from({ length: TRAIL_COUNT }, () => ({ x: 0, y: 0 }));

    let width = section.clientWidth;
    let height = section.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);

    const resize = () => {
      width = section.clientWidth;
      height = section.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);
      trailCanvas.width = Math.max(1, Math.floor(width * dpr));
      trailCanvas.height = Math.max(1, Math.floor(height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    const onPointerMove = (e: PointerEvent) => {
      if (coarse || reduced) return;
      const rect = section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));
      if (!pointer.seen) {
        pointer.seen = true;
        smoothed.x = pointer.x;
        smoothed.y = pointer.y;
        last.x = pointer.x;
        last.y = pointer.y;
        for (const p of trail) {
          p.x = e.clientX - rect.left;
          p.y = e.clientY - rect.top;
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    const ctx = trailCanvas.getContext("2d");

    let inView = false;
    let tail = 10;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
          tail = 10;
        }
      },
      { threshold: 0 }
    );
    io.observe(section);

    const startTime = performance.now();
    const unsub = subscribeTicker(
      (now, dt) => {
        if (reduced) return;
        if (!inView && tail <= 0) return;
        if (!inView) tail -= 1;
        const dtSec = Math.min(0.05, Math.max(0.001, dt / 1000));
        const t = (now - startTime) / 1000;

        // Gentle ambient float on mobile/idle; crisp cursor follow on desktop
        const targetX = pointer.seen ? pointer.x : Math.sin(t * 0.55) * 0.16;
        const targetY = pointer.seen ? pointer.y : Math.cos(t * 0.45) * 0.12;
        const follow = 1 - Math.pow(0.0015, dtSec);
        smoothed.x += (targetX - smoothed.x) * follow;
        smoothed.y += (targetY - smoothed.y) * follow;

        const step = Math.hypot(smoothed.x - last.x, smoothed.y - last.y);
        const targetPace = pointer.seen ? Math.min(1, step / 0.025) : 0;
        const paceRate = 1 - Math.pow(targetPace > pace ? 0.04 : 0.002, dtSec);
        pace += (targetPace - pace) * paceRate;
        last.x = smoothed.x;
        last.y = smoothed.y;

        if (athleteRef.current) {
          const tx = smoothed.x * (coarse ? 5 : 13);
          const ty = smoothed.y * (coarse ? 4 : 9);
          const rotY = smoothed.x * (coarse ? 1.1 : 2.2);
          const rotX = -smoothed.y * (coarse ? 1.1 : 2.2);
          athleteRef.current.style.transform = `perspective(1200px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        }

        // Foreground bracket cards float on staggered multi-depth planes (desktop & mobile)
        if (cardTopRef.current) {
          const floatY = Math.sin(t * 1.15) * (coarse ? 4.5 : 6);
          const tx = smoothed.x * (coarse ? 7 : 22);
          const ty = smoothed.y * (coarse ? 5 : 14) + floatY;
          cardTopRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        }
        if (cardBottomRef.current) {
          const floatY = Math.cos(t * 1.05 + 0.8) * (coarse ? 4 : 5.5);
          const tx = smoothed.x * (coarse ? 6 : 18);
          const ty = smoothed.y * (coarse ? 4 : 12) + floatY;
          cardBottomRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        }

        if (bgWordRef.current) {
          bgWordRef.current.style.transform = `translate3d(${(-smoothed.x * 22).toFixed(2)}px, ${(-smoothed.y * 10).toFixed(2)}px, 0)`;
        }
        if (relightRef.current) {
          const lx = 58 + smoothed.x * 18;
          const ly = 44 + smoothed.y * 16;
          relightRef.current.style.background = `radial-gradient(circle at ${lx.toFixed(1)}% ${ly.toFixed(1)}%, rgba(212,163,115,0.28) 0%, rgba(204,213,174,0.22) 34%, rgba(254,250,224,0) 70%)`;
        }

        if (ctx && !coarse && pointer.seen) {
          const px = (smoothed.x * 0.5 + 0.5) * width;
          const py = (smoothed.y * 0.5 + 0.5) * height;
          trail.pop();
          trail.unshift({ x: px, y: py });

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, width, height);

          if (pace > 0.03) {
            ctx.save();
            for (let i = 0; i < trail.length - 1; i++) {
              const weight = Math.pow(1 - i / trail.length, 1.8);
              const r = (10 + 26 * pace) * weight;
              if (r < 1) break;
              ctx.strokeStyle = `rgba(212, 163, 115, ${(0.2 * pace * weight).toFixed(3)})`;
              ctx.lineWidth = r;
              ctx.lineCap = "round";
              ctx.beginPath();
              ctx.moveTo(trail[i].x, trail[i].y);
              ctx.lineTo(trail[i + 1].x, trail[i + 1].y);
              ctx.stroke();
            }
            ctx.restore();
          }
        }
      },
      () => (coarse ? 1000 / 30 - 2 : 0)
    );

    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      unsub();
    };
  }, []);

  const ease = "transition-[transform,opacity] duration-[950ms] ease-[cubic-bezier(0.16,1,0.3,1)]";

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden border-t border-[#1F241B]/10 bg-[#FEFAE0] pt-16 pb-10 sm:pt-20 sm:pb-14 lg:py-0"
    >
      {/* Animated Marching-Squares Contour Backdrop */}
      <ContourBackdrop
        lineColor="rgba(31, 36, 27, 0.075)"
        lineWidth={1.15}
        levels={3}
        speed={0.52}
        scale={3.6}
      />

      {/* Pointer-driven warm bronze/sage ambient relight */}
      <div
        ref={relightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(circle at 60% 45%, rgba(212,163,115,0.22) 0%, rgba(233,237,201,0.35) 36%, rgba(254,250,224,0) 70%)",
        }}
      />

      {/* Liquid cursor trail canvas */}
      <canvas
        ref={trailCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Oversized low-opacity background typography behind human model */}
      <div
        ref={bgWordRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden will-change-transform"
      >
        <span className="bg-gradient-to-b from-[#CCD5AE]/70 via-[#E9EDC9]/40 to-transparent bg-clip-text font-display text-[28vw] leading-none tracking-[-0.03em] text-transparent lg:text-[22vw]">
          WELFIT
        </span>
      </div>

      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:min-h-screen lg:grid-cols-12 lg:gap-0 lg:px-10">
        {/* Left-side Editorial Content */}
        <div className="relative z-20 flex flex-col items-start lg:col-span-6 lg:py-24">
          <div
            className={`mb-3.5 inline-flex items-center gap-2 border border-[#CCD5AE] bg-[#E9EDC9] px-3 py-1 sm:mb-5 sm:gap-2.5 sm:px-3.5 sm:py-1.5 ${ease} ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A373]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#1F241B] sm:text-[11px] sm:tracking-[0.22em]">
              {HERO_EDITABLE_CONTENT.eyebrow}
            </span>
          </div>

          <h2
            className={`font-display text-[2.75rem] uppercase leading-[0.9] tracking-tight text-[#1F241B] sm:text-7xl xl:text-[5.5rem] ${ease} delay-100 ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-7 opacity-0"
            }`}
          >
            <span className="block">{HERO_EDITABLE_CONTENT.headingLine1}</span>
            <span className="block text-[#9C6B3B]">
              {HERO_EDITABLE_CONTENT.headingLine2}
            </span>
          </h2>

          <p
            className={`mt-3.5 max-w-md text-xs leading-relaxed text-[#1F241B]/75 sm:mt-6 sm:text-lg ${ease} delay-200 ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            {HERO_EDITABLE_CONTENT.description}
          </p>

          <div
            className={`mt-5 flex flex-wrap items-center gap-4 sm:mt-8 sm:gap-6 ${ease} delay-300 ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            <ChamferButton href="#membership" accent="bronze">
              {HERO_EDITABLE_CONTENT.ctaLabel}
            </ChamferButton>

            <a
              href="#programs"
              className="inline-flex items-center gap-2 border-b border-[#1F241B]/30 pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1F241B]/80 transition hover:border-[#D4A373] hover:text-[#9C6B3B] sm:text-xs sm:tracking-[0.22em]"
            >
              Explore Programs
            </a>
          </div>
        </div>

        {/* Center-Right Human Model + Floating Bracket Cards (Unified on Mobile & Desktop!) */}
        <div className="relative flex flex-col items-center lg:col-span-6 lg:min-h-screen lg:justify-end">
          <div className="relative mx-auto w-full max-w-[360px] sm:max-w-[440px] lg:flex lg:h-full lg:max-w-none lg:items-end lg:justify-center">
            {/* Athlete Studio Arch (shifted slightly left on narrow phones so right card frames beside the arch cleanly) */}
            <div
              className={`relative ml-2 mr-auto w-[250px] sm:mx-auto sm:w-[360px] lg:flex lg:h-full lg:w-full lg:items-end lg:justify-center ${ease} delay-150 ${
                revealed
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-10 scale-[0.96] opacity-0"
              }`}
            >
              <div ref={athleteRef} className="will-change-transform">
                <div className="relative h-[340px] w-full overflow-hidden rounded-t-[160px] border border-[#D4A373]/40 bg-[#141712] shadow-[0_32px_64px_-16px_rgba(31,36,27,0.22)] sm:h-[450px] sm:rounded-t-[200px] lg:h-[82vh] lg:w-[440px] xl:w-[460px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/hero-athlete.jpg"
                    alt="WELFIT GYM muscular athlete wearing a dark gym vest"
                    className="h-full w-full object-cover object-top contrast-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 20%, rgba(212,163,115,0.16) 0%, transparent 55%)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#141712] via-[#141712]/55 to-transparent sm:h-28"
                  />
                </div>
              </div>
            </div>

            {/* Top-Right Floating Bracket Card (+50K Avatars) — visible on mobile & desktop */}
            <div
              className={`absolute -top-4 right-0 z-30 w-[158px] sm:top-6 sm:w-[215px] lg:right-0 lg:top-24 lg:w-[238px] xl:-right-2 ${ease} delay-300 ${
                revealed
                  ? "translate-x-0 translate-y-0 scale-100 opacity-100"
                  : "translate-x-6 -translate-y-3 scale-95 opacity-0"
              }`}
            >
              <div
                ref={cardTopRef}
                className="glass-light group relative p-3 shadow-xl transition-[box-shadow,border-color] duration-500 will-change-transform hover:border-[#D4A373] hover:shadow-[0_24px_48px_-12px_rgba(31,36,27,0.2)] sm:p-5"
              >
                <BracketCorners />
                <div className="flex items-center -space-x-2">
                  {HERO_EDITABLE_CONTENT.avatars.map((src, idx) => (
                    <div
                      key={src}
                      style={{ transitionDelay: `${340 + idx * 70}ms` }}
                      className={`h-7 w-7 overflow-hidden rounded-full border-2 border-[#FEFAE0] bg-[#E9EDC9] transition-transform duration-500 group-hover:scale-105 sm:h-9 sm:w-9 ${
                        revealed ? "scale-100" : "scale-75"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`WELFIT athlete profile ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FEFAE0] bg-[#D4A373] text-[9px] font-extrabold text-[#1F241B] transition-transform duration-500 group-hover:scale-105 sm:h-9 sm:w-9 sm:text-[10px]">
                    WF
                  </span>
                </div>

                <div className="mt-2.5 sm:mt-4">
                  <p className="font-display text-2xl tracking-tight text-[#1F241B] tabular-nums sm:text-3xl">
                    +{counterVal}K
                  </p>
                  <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#1F241B]/75 sm:mt-1 sm:text-[10px] sm:tracking-[0.2em]">
                    {HERO_EDITABLE_CONTENT.communityLabel}
                  </p>
                  <p className="mt-1 hidden text-[9px] uppercase tracking-[0.18em] text-[#1F241B]/45 sm:block">
                    {HERO_EDITABLE_CONTENT.communityNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom-Left Floating Bracket Card (PERFORMANCE STANDARD) — visible on mobile & desktop */}
            <div
              className={`absolute bottom-3 left-0 z-30 w-[185px] sm:bottom-6 sm:w-[235px] lg:-left-14 lg:bottom-12 lg:w-[265px] ${ease} delay-[420ms] ${
                revealed
                  ? "translate-x-0 translate-y-0 scale-100 opacity-100"
                  : "-translate-x-6 translate-y-3 scale-95 opacity-0"
              }`}
            >
              <div
                ref={cardBottomRef}
                className="glass-light group relative border-l-2 border-l-[#D4A373] p-3 shadow-xl transition-[box-shadow,border-color] duration-500 will-change-transform hover:border-[#D4A373] hover:shadow-[0_24px_48px_-12px_rgba(31,36,27,0.2)] sm:p-4"
              >
                <BracketCorners />
                <div className="mb-1 flex items-center gap-1.5 text-[#9C6B3B] sm:mb-2 sm:gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:scale-110 sm:h-4 sm:w-4" />
                  <span className="text-[8px] font-bold uppercase tracking-[0.18em] sm:text-[10px] sm:tracking-[0.24em]">
                    PERFORMANCE STANDARD
                  </span>
                </div>
                <p className="font-condensed text-sm tracking-[0.06em] text-[#1F241B] sm:text-lg sm:tracking-[0.08em]">
                  {HERO_EDITABLE_CONTENT.strategyHeading}
                </p>
                <p className="mt-0.5 text-[9px] leading-snug tracking-wide text-[#1F241B]/70 sm:mt-1 sm:text-[11px] sm:leading-relaxed">
                  {HERO_EDITABLE_CONTENT.strategyBody}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
