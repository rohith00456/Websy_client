"use client";

import { useEffect, useRef } from "react";
import { ShieldCheck } from "lucide-react";
import { HERO_EDITABLE_CONTENT } from "@/data/siteContent";
import ContourBackdrop from "@/components/ContourBackdrop";
import SpringText from "@/components/SpringText";
import ChamferButton from "@/components/ChamferButton";
import { SPRINGS, subscribeTicker, useInViewGate } from "@/lib/motion";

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

export default function HumanHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgWordRef = useRef<HTMLDivElement | null>(null);
  const athleteRef = useRef<HTMLDivElement | null>(null);
  const relightRef = useRef<HTMLDivElement | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInViewGate(sectionRef, { threshold: 0, once: true });

  useEffect(() => {
    const section = sectionRef.current;
    const trailCanvas = trailCanvasRef.current;
    if (!section || !trailCanvas) return;

    const coarse = window.matchMedia(
      "(hover: none) and (pointer: coarse)"
    ).matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const pointer = { x: 0, y: 0, seen: false };
    const smoothed = { x: 0, y: 0 };
    const last = { x: 0, y: 0 };
    let pace = 0;

    const TRAIL_COUNT = coarse ? 18 : 36;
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

    const unsub = subscribeTicker(
      () => {
        if (reduced) return;
        smoothed.x += (pointer.x - smoothed.x) * 0.17;
        smoothed.y += (pointer.y - smoothed.y) * 0.17;

        const step = Math.hypot(smoothed.x - last.x, smoothed.y - last.y);
        const targetPace = pointer.seen ? Math.min(1, step / 0.029) : 0;
        pace +=
          (targetPace - pace) * (targetPace > pace ? 0.09 : 0.205);
        last.x = smoothed.x;
        last.y = smoothed.y;

        if (athleteRef.current) {
          const tx = smoothed.x * 14;
          const ty = smoothed.y * 10;
          const rotY = smoothed.x * 2.1;
          const rotX = -smoothed.y * 2.5;
          athleteRef.current.style.transform = `perspective(1100px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        }
        if (bgWordRef.current) {
          bgWordRef.current.style.transform = `translate3d(${(-smoothed.x * 22).toFixed(2)}px, ${(-smoothed.y * 12).toFixed(2)}px, 0)`;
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

          if (pace > 0.04) {
            ctx.save();
            for (let i = 0; i < trail.length - 1; i++) {
              const weight = Math.pow(1 - i / trail.length, 1.8);
              const r = (12 + 30 * pace) * weight;
              if (r < 1) break;
              ctx.strokeStyle = `rgba(212, 163, 115, ${(0.22 * pace * weight).toFixed(3)})`;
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
      window.removeEventListener("pointermove", onPointerMove);
      unsub();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#FEFAE0] pt-24 pb-14 lg:py-0"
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
        <span className="font-display text-[26vw] leading-none tracking-[-0.03em] bg-gradient-to-b from-[#CCD5AE]/70 via-[#E9EDC9]/40 to-transparent bg-clip-text text-transparent lg:text-[22vw]">
          WELFIT
        </span>
      </div>

      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-6 lg:min-h-screen lg:grid-cols-12 lg:gap-0 lg:px-10">
        {/* Left-side Editorial Content */}
        <div className="relative z-20 flex flex-col items-start lg:col-span-6 lg:py-24">
          <div className="mb-5 inline-flex items-center gap-2.5 border border-[#CCD5AE] bg-[#E9EDC9] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A373]" />
            <SpringText
              text={HERO_EDITABLE_CONTENT.eyebrow}
              by="letter"
              stagger={16}
              delay={60}
              config={SPRINGS.TYPE}
              active={inView}
              mode="once"
              gapEm={0.16}
              className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#1F241B] sm:text-[11px]"
            />
          </div>

          <h2 className="font-display text-[3.25rem] uppercase leading-[0.92] tracking-tight text-[#1F241B] sm:text-7xl xl:text-[5.5rem]">
            <SpringText
              text={HERO_EDITABLE_CONTENT.headingLine1}
              by="word"
              stagger={90}
              delay={120}
              config={SPRINGS.REVEAL}
              active={inView}
              mode="once"
              as="span"
            />
            <SpringText
              text={HERO_EDITABLE_CONTENT.headingLine2}
              by="word"
              stagger={90}
              delay={280}
              config={SPRINGS.REVEAL}
              active={inView}
              mode="once"
              as="span"
              className="text-[#9C6B3B]"
            />
          </h2>

          <SpringText
            text={HERO_EDITABLE_CONTENT.description}
            by="word"
            stagger={24}
            delay={420}
            config={SPRINGS.COPY_FAST}
            active={inView}
            mode="once"
            gapEm={0.22}
            as="p"
            className="mt-5 max-w-md text-sm leading-relaxed text-[#1F241B]/75 sm:mt-6 sm:text-lg"
          />

          <div className="mt-7 flex flex-wrap items-center gap-5 sm:mt-8 sm:gap-6">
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

        {/* Center-Right Human Model + Responsive Cards */}
        <div className="relative flex flex-col items-center gap-5 lg:col-span-6 lg:min-h-screen lg:justify-end">
          {/* Athlete Studio Arch — sized cleanly for mobile and desktop */}
          <div
            ref={athleteRef}
            className="relative flex w-full items-end justify-center will-change-transform lg:h-full lg:justify-center"
          >
            <div className="relative h-[380px] w-full max-w-[360px] overflow-hidden rounded-t-[200px] border border-[#D4A373]/40 bg-[#141712] shadow-[0_32px_64px_-16px_rgba(31,36,27,0.22)] sm:h-[460px] sm:max-w-[420px] lg:h-[82vh] lg:max-w-[460px]">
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

          {/* Mobile & Tablet (< lg): clean side-by-side / stacked flow below arch so 100% of every card is visible without clipping or overlapping the face */}
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
            <div className="glass-light relative p-5 shadow-lg">
              <BracketCorners />
              <div className="flex items-center -space-x-2.5">
                {HERO_EDITABLE_CONTENT.avatars.map((src, idx) => (
                  <div
                    key={src}
                    className="h-9 w-9 overflow-hidden rounded-full border-2 border-[#FEFAE0] bg-[#E9EDC9]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`WELFIT athlete profile ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FEFAE0] bg-[#D4A373] text-[10px] font-extrabold text-[#1F241B]">
                  WF
                </span>
              </div>

              <div className="mt-4">
                <SpringText
                  text={HERO_EDITABLE_CONTENT.communityCounterPlaceholder}
                  by="letter"
                  stagger={26}
                  delay={300}
                  config={SPRINGS.FIGURE}
                  active={inView}
                  mode="once"
                  gapEm={0.02}
                  className="font-display text-3xl tracking-tight text-[#1F241B]"
                />
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1F241B]/75">
                  {HERO_EDITABLE_CONTENT.communityLabel}
                </p>
                <p className="mt-1.5 text-[9px] uppercase tracking-[0.18em] text-[#1F241B]/45">
                  {HERO_EDITABLE_CONTENT.communityNote}
                </p>
              </div>
            </div>

            <div className="glass-light relative flex flex-col justify-center border-l-2 border-l-[#D4A373] p-5 shadow-lg">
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
            </div>
          </div>

          {/* Desktop (lg+): Floating Bracket Cards positioned cleanly off the athlete's face */}
          <div className="glass-light animate-float-slow absolute right-0 top-24 z-30 hidden max-w-[235px] p-5 shadow-xl lg:block xl:-right-2">
            <BracketCorners />
            <div className="flex items-center -space-x-2.5">
              {HERO_EDITABLE_CONTENT.avatars.map((src, idx) => (
                <div
                  key={src}
                  className="h-9 w-9 overflow-hidden rounded-full border-2 border-[#FEFAE0] bg-[#E9EDC9]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`WELFIT athlete profile ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FEFAE0] bg-[#D4A373] text-[10px] font-extrabold text-[#1F241B]">
                WF
              </span>
            </div>

            <div className="mt-4">
              <SpringText
                text={HERO_EDITABLE_CONTENT.communityCounterPlaceholder}
                by="letter"
                stagger={26}
                delay={360}
                config={SPRINGS.FIGURE}
                active={inView}
                mode="once"
                gapEm={0.02}
                className="font-display text-3xl tracking-tight text-[#1F241B]"
              />
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1F241B]/75">
                {HERO_EDITABLE_CONTENT.communityLabel}
              </p>
              <p className="mt-1.5 text-[9px] uppercase tracking-[0.18em] text-[#1F241B]/45">
                {HERO_EDITABLE_CONTENT.communityNote}
              </p>
            </div>
          </div>

          <div className="glass-light absolute -left-14 bottom-12 z-30 hidden max-w-[265px] border-l-2 border-l-[#D4A373] p-4 shadow-xl lg:block">
            <BracketCorners />
            <div className="mb-2 flex items-center gap-2 text-[#9C6B3B]">
              <ShieldCheck className="h-4 w-4" />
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
    </section>
  );
}
