"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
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

  // Trigger reveal reliably as soon as section enters or approaches viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (rect.top < vh * 0.94 && rect.bottom > 0) {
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
      { rootMargin: "0px 0px 8% 0px", threshold: 0.01 }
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
    const duration = 1100;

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

  // Desktop pointer parallax & trail (mobile cards use dedicated Framer Motion GPU transitions)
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

    const TRAIL_COUNT = 32;
    const trail = Array.from({ length: TRAIL_COUNT }, () => ({ x: 0, y: 0 }));

    let width = section.clientWidth;
    let height = section.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = section.clientWidth;
      height = section.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
        if (reduced || coarse) return;
        if (!inView && tail <= 0) return;
        if (!inView) tail -= 1;

        const dtSec = Math.min(0.05, Math.max(0.001, dt / 1000));
        const t = (now - startTime) / 1000;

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
          const tx = smoothed.x * 13;
          const ty = smoothed.y * 9;
          const rotY = smoothed.x * 2.2;
          const rotX = -smoothed.y * 2.2;
          athleteRef.current.style.transform = `perspective(1200px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        }

        if (cardTopRef.current) {
          const floatY = Math.sin(t * 1.15) * 6;
          const tx = smoothed.x * 22;
          const ty = smoothed.y * 14 + floatY;
          cardTopRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        }
        if (cardBottomRef.current) {
          const floatY = Math.cos(t * 1.05 + 0.8) * 5.5;
          const tx = smoothed.x * 18;
          const ty = smoothed.y * 12 + floatY;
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

        if (ctx && pointer.seen) {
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
      () => 0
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
      className="relative flex min-h-screen w-full items-center overflow-hidden border-t border-[#1F241B]/10 bg-[#FEFAE0] pt-20 pb-14 lg:py-0"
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

      {/* Liquid cursor trail canvas (desktop) */}
      <canvas
        ref={trailCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full lg:block"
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

      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 sm:px-6 lg:min-h-screen lg:grid-cols-12 lg:gap-0 lg:px-10">
        {/* Left-side Editorial Content */}
        <div className="relative z-20 flex flex-col items-start lg:col-span-6 lg:py-24">
          <div
            className={`mb-4 inline-flex items-center gap-2 border border-[#CCD5AE] bg-[#E9EDC9] px-3 py-1 sm:mb-5 sm:gap-2.5 sm:px-3.5 sm:py-1.5 ${ease} ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A373]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1F241B] sm:text-[11px] sm:tracking-[0.22em]">
              {HERO_EDITABLE_CONTENT.eyebrow}
            </span>
          </div>

          <h2
            className={`font-display text-[3rem] uppercase leading-[0.9] tracking-tight text-[#1F241B] sm:text-7xl xl:text-[5.5rem] ${ease} delay-100 ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-7 opacity-0"
            }`}
          >
            <span className="block">{HERO_EDITABLE_CONTENT.headingLine1}</span>
            <span className="block text-[#9C6B3B]">
              {HERO_EDITABLE_CONTENT.headingLine2}
            </span>
          </h2>

          <p
            className={`mt-4 max-w-md text-sm leading-relaxed text-[#1F241B]/75 sm:mt-6 sm:text-lg ${ease} delay-200 ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            {HERO_EDITABLE_CONTENT.description}
          </p>

          <div
            className={`mt-6 flex flex-wrap items-center gap-5 sm:mt-8 sm:gap-6 ${ease} delay-300 ${
              revealed ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            <ChamferButton href="#membership" accent="bronze">
              {HERO_EDITABLE_CONTENT.ctaLabel}
            </ChamferButton>

            <a
              href="#programs"
              className="inline-flex items-center gap-2 border-b border-[#1F241B]/30 pb-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#1F241B]/80 transition hover:border-[#D4A373] hover:text-[#9C6B3B]"
            >
              Explore Programs
            </a>
          </div>
        </div>

        {/* Center-Right Human Model + Cards */}
        <div className="relative flex flex-col items-center gap-5 lg:col-span-6 lg:min-h-screen lg:justify-end">
          {/* Athlete Studio Arch */}
          <div
            className={`relative flex w-full items-end justify-center lg:h-full lg:justify-center ${ease} delay-150 ${
              revealed
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-8 scale-[0.96] opacity-0"
            }`}
          >
            <div ref={athleteRef} className="w-full max-w-[330px] will-change-transform sm:max-w-[400px] lg:max-w-[460px]">
              <div className="relative h-[370px] w-full overflow-hidden rounded-t-[180px] border border-[#D4A373]/40 bg-[#141712] shadow-[0_32px_64px_-16px_rgba(31,36,27,0.22)] sm:h-[450px] sm:rounded-t-[200px] lg:h-[82vh]">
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
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#141712] via-[#141712]/55 to-transparent"
                />
              </div>
            </div>
          </div>

          {/* MOBILE ONLY (< lg): Smooth Framer Motion staggered card deck below arch (no face overlap, no rAF conflict) */}
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
            <motion.article
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileTap={{ scale: 0.985 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              className="glass-light relative p-5 shadow-lg will-change-transform"
            >
              <BracketCorners />
              <div className="flex items-center -space-x-2.5">
                {HERO_EDITABLE_CONTENT.avatars.map((src, idx) => (
                  <motion.div
                    key={src}
                    initial={{ opacity: 0, scale: 0.7 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.45,
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.18 + idx * 0.07,
                    }}
                    className="h-9 w-9 overflow-hidden rounded-full border-2 border-[#FEFAE0] bg-[#E9EDC9]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`WELFIT athlete profile ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                ))}
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FEFAE0] bg-[#D4A373] text-[10px] font-extrabold text-[#1F241B]">
                  WF
                </span>
              </div>

              <div className="mt-4">
                <p className="font-display text-3xl tracking-tight text-[#1F241B] tabular-nums">
                  +{counterVal}K
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1F241B]/75">
                  {HERO_EDITABLE_CONTENT.communityLabel}
                </p>
                <p className="mt-1.5 text-[9px] uppercase tracking-[0.18em] text-[#1F241B]/45">
                  {HERO_EDITABLE_CONTENT.communityNote}
                </p>
              </div>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileTap={{ scale: 0.985 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.16 }}
              className="glass-light relative flex flex-col justify-center border-l-2 border-l-[#D4A373] p-5 shadow-lg will-change-transform"
            >
              <BracketCorners />
              <div className="mb-2 flex items-center gap-2 text-[#9C6B3B]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-[0.24em]">
                  PERFORMANCE STANDARD
                </span>
              </div>
              <p className="font-condensed text-xl tracking-[0.08em] text-[#1F241B]">
                {HERO_EDITABLE_CONTENT.strategyHeading}
              </p>
              <p className="mt-1 text-xs leading-relaxed tracking-wide text-[#1F241B]/70">
                {HERO_EDITABLE_CONTENT.strategyBody}
              </p>
            </motion.article>
          </div>

          {/* DESKTOP (lg+): Unchanged floating multi-depth parallax bracket cards */}
          <div
            className={`absolute right-0 top-24 z-30 hidden max-w-[238px] lg:block xl:-right-2 ${ease} delay-300 ${
              revealed
                ? "translate-x-0 translate-y-0 scale-100 opacity-100"
                : "translate-x-8 -translate-y-4 scale-95 opacity-0"
            }`}
          >
            <div
              ref={cardTopRef}
              className="glass-light group relative p-5 shadow-xl transition-[box-shadow,border-color] duration-500 will-change-transform hover:border-[#D4A373] hover:shadow-[0_24px_48px_-12px_rgba(31,36,27,0.2)]"
            >
              <BracketCorners />
              <div className="flex items-center -space-x-2.5">
                {HERO_EDITABLE_CONTENT.avatars.map((src, idx) => (
                  <div
                    key={src}
                    style={{ transitionDelay: `${340 + idx * 70}ms` }}
                    className={`h-9 w-9 overflow-hidden rounded-full border-2 border-[#FEFAE0] bg-[#E9EDC9] transition-transform duration-500 group-hover:scale-105 ${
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
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FEFAE0] bg-[#D4A373] text-[10px] font-extrabold text-[#1F241B] transition-transform duration-500 group-hover:scale-105">
                  WF
                </span>
              </div>

              <div className="mt-4">
                <p className="font-display text-3xl tracking-tight text-[#1F241B] tabular-nums">
                  +{counterVal}K
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1F241B]/75">
                  {HERO_EDITABLE_CONTENT.communityLabel}
                </p>
                <p className="mt-1.5 text-[9px] uppercase tracking-[0.18em] text-[#1F241B]/45">
                  {HERO_EDITABLE_CONTENT.communityNote}
                </p>
              </div>
            </div>
          </div>

          <div
            className={`absolute -left-14 bottom-12 z-30 hidden max-w-[265px] lg:block ${ease} delay-[420ms] ${
              revealed
                ? "translate-x-0 translate-y-0 scale-100 opacity-100"
                : "-translate-x-8 translate-y-4 scale-95 opacity-0"
            }`}
          >
            <div
              ref={cardBottomRef}
              className="glass-light group relative border-l-2 border-l-[#D4A373] p-4 shadow-xl transition-[box-shadow,border-color] duration-500 will-change-transform hover:border-[#D4A373] hover:shadow-[0_24px_48px_-12px_rgba(31,36,27,0.2)]"
            >
              <BracketCorners />
              <div className="mb-2 flex items-center gap-2 text-[#9C6B3B]">
                <ShieldCheck className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                <span className="text-[10px] font-bold uppercase tracking-[0.24em]">
                  PERFORMANCE STANDARD
                </span>
              </div>
              <p className="font-condensed text-lg tracking-[0.08em] text-[#1F241B]">
                {HERO_EDITABLE_CONTENT.strategyHeading}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed tracking-wide text-[#1F241B]/70">
                {HERO_EDITABLE_CONTENT.strategyBody}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
