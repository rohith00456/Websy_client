"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Dumbbell, Flame, MapPin, Menu, X } from "lucide-react";
import ContourBackdrop from "@/components/ContourBackdrop";
import HeroWebGLScene from "@/components/HeroWebGLScene";
import HeroLoadingVeil from "@/components/HeroLoadingVeil";
import { ensureLenis } from "@/lib/motion";

const MASTHEAD_LINKS = [
  { label: "ATHLETE", href: "#hero" },
  { label: "PROGRAMS", href: "#programs" },
  { label: "EQUIPMENT", href: "#equipment" },
  { label: "TRAINERS", href: "#trainers" },
  { label: "MEMBERSHIP", href: "#membership" },
];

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
          className={`pointer-events-none absolute h-2.5 w-2.5 text-[#1F241B]/60 ${pos}`}
          fill="none"
        >
          <path d="M0 0.5H10V10.5" stroke="currentColor" strokeWidth="1" />
        </svg>
      ))}
    </>
  );
}

export default function HumanHero() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [veilLifted, setVeilLifted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    ensureLenis();
  }, []);

  const handleLoadProgress = useCallback((pct: number) => {
    setLoadProgress(pct);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleVeilLifted = useCallback(() => {
    setVeilLifted(true);
  }, []);

  const smoothIn =
    "transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]";

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#F4F4F0] text-[#1F241B] lg:h-screen lg:min-h-[720px]"
    >
      {/* Opening Loading Veil — silhouette filling from top + 4px meter along foot */}
      <HeroLoadingVeil
        loadProgress={loadProgress}
        sceneReady={sceneReady}
        onLifted={handleVeilLifted}
      />

      {/* Animated contour lines rolling across the whole block behind everything */}
      <ContourBackdrop
        lineColor="rgba(31, 36, 27, 0.085)"
        lineWidth={1.1}
        levels={4}
        speed={0.48}
        scale={3.3}
      />

      {/* Full-bleed WebGL Scene: depth-parallax portrait, normal-map relighting,
          female athlete reveal, top-to-bottom cyan burn, liquid cursor/touch reveal,
          striped backdrop shadow, and 3.1s wireframe scan */}
      <HeroWebGLScene
        onLoadProgress={handleLoadProgress}
        onSceneReady={handleSceneReady}
        veilLifted={veilLifted}
      />

      {/* Subtle top/bottom studio legibility scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#F4F4F0]/85 to-transparent lg:h-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-56 bg-gradient-to-t from-[#F4F4F0] via-[#F4F4F0]/85 to-transparent lg:h-28 lg:via-[#F4F4F0]/40"
      />

      {/* 1) MASTHEAD */}
      <header
        className={`relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 pt-4 sm:px-8 sm:pt-5 lg:px-12 lg:pt-6 ${smoothIn} ${
          veilLifted ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
        }`}
      >
        <a href="#hero" className="group flex flex-col leading-none focus:outline-none">
          <span className="font-display text-lg uppercase tracking-[0.04em] text-[#1F241B] sm:text-xl">
            WELFIT<span className="text-[#9C6B3B]">01</span>
          </span>
          <span className="mt-0.5 text-[7px] font-semibold uppercase tracking-[0.24em] text-[#1F241B]/55 sm:text-[8px] sm:tracking-[0.26em]">
            PERFORMANCE SYSTEMS
          </span>
        </a>

        <nav
          className="hidden items-center gap-8 md:flex lg:gap-11"
          aria-label="Hero Primary Navigation"
        >
          {MASTHEAD_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1F241B]/75 transition-colors hover:text-[#1F241B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="#membership"
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1F241B] transition-colors hover:text-[#0891B2] sm:gap-1.5 sm:text-[11px] sm:tracking-[0.18em]"
          >
            <span>[</span>
            <span>JOIN NOW</span>
            <ArrowRight className="h-3 w-3" />
            <span>]</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-8 w-8 items-center justify-center border border-[#1F241B]/20 bg-[#F4F4F0]/85 text-[#1F241B] backdrop-blur-sm md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Masthead Drawer */}
      {mobileMenuOpen && (
        <div className="absolute inset-x-4 top-14 z-40 border border-[#1F241B]/15 bg-[#F4F4F0]/95 p-4 shadow-xl backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-2.5">
            {MASTHEAD_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="border-b border-[#1F241B]/10 pb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#1F241B]/80"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#membership"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 inline-flex items-center justify-center bg-[#1F241B] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#F4F4F0]"
            >
              [ JOIN NOW → ]
            </a>
          </nav>
        </div>
      )}

      {/* 2) CENTER STAGE OVERLAY: 96PX NAME + META ROWS + TWO BRACKET-CORNERED PANELS */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-4 pb-3 pt-[38svh] sm:px-8 sm:pb-6 sm:pt-[42svh] lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-0">
        {/* Left Side: Athlete tag + 96px Name + Meta Rows */}
        <div
          className={`relative max-w-md lg:mt-6 ${smoothIn} delay-100 ${
            veilLifted ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          {/* Micro tag near portrait shoulder */}
          <div className="mb-1.5 flex items-center gap-2 lg:mb-2 lg:pl-[56%]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0891B2]" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#1F241B]/60 sm:text-[10px]">
              ATHLETE_012
            </span>
          </div>

          <h1 className="font-display text-[44px] uppercase leading-[0.86] tracking-[-0.02em] text-[#141712] sm:text-[68px] lg:text-[96px]">
            <span className="block">WELFIT</span>
            <span className="block">ATHLETE</span>
          </h1>

          {/* Meta Rows */}
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#1F241B]/80 sm:mt-5 sm:block sm:space-y-2 sm:text-[11px] sm:tracking-[0.16em]">
            <li className="flex items-center gap-1.5 sm:gap-2.5">
              <MapPin className="h-3 w-3 shrink-0 text-[#9C6B3B] sm:h-3.5 sm:w-3.5" />
              <span>FLAGSHIP ARENA • STUDIO 01</span>
            </li>
            <li className="flex items-center gap-1.5 sm:gap-2.5">
              <Flame className="h-3 w-3 shrink-0 text-[#0891B2] sm:h-3.5 sm:w-3.5" />
              <span>STRENGTH SEASON_2026</span>
            </li>
            <li className="flex items-center gap-1.5 sm:gap-2.5">
              <Dumbbell className="h-3 w-3 shrink-0 text-[#1F241B]/70 sm:h-3.5 sm:w-3.5" />
              <span>WELFIT PERFORMANCE LAB</span>
            </li>
          </ul>
        </div>

        {/* Right Side: Two Bracket-Cornered Panels (side-by-side on mobile, stacked on desktop) */}
        <div
          className={`mt-3.5 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-4 lg:mt-4 lg:flex lg:w-[244px] lg:flex-col lg:gap-6 ${smoothIn} delay-200 ${
            veilLifted ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          {/* Panel 1: NEXT SESSION */}
          <div className="relative bg-[#F4F4F0]/82 p-3 backdrop-blur-md transition-colors duration-300 hover:bg-[#F4F4F0]/95 sm:p-5">
            <BracketCorners />
            <div className="flex items-center justify-between">
              <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#0891B2] sm:text-[9px] sm:tracking-[0.22em]">
                NEXT SESSION
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#0891B2]" />
            </div>

            <p className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#141712] sm:mt-2.5 sm:text-xs">
              STRENGTH LAB
            </p>
            <p className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.1em] text-[#1F241B]/65 sm:text-[10px] sm:tracking-[0.12em]">
              HYPERTROPHY &amp; POWER
            </p>
            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#1F241B]/80 sm:text-[10px] sm:tracking-[0.14em]">
              DAILY 05:00 – 23:00
            </p>

            {/* Minimalist vector arena floor circuit outline */}
            <svg
              viewBox="0 0 120 46"
              className="mt-2 h-7 w-16 text-[#1F241B]/80 sm:mt-3.5 sm:h-10 sm:w-24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 36L28 14L54 10L74 22L98 11L110 24L88 38L52 34L30 40Z"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              <circle cx="28" cy="14" r="2" fill="#0891B2" />
              <circle cx="98" cy="11" r="2" fill="#D4A373" />
            </svg>
          </div>

          {/* Panel 2: SEASON / CLUB STATS */}
          <div className="relative flex flex-col justify-between bg-[#F4F4F0]/82 p-3 backdrop-blur-md transition-colors duration-300 hover:bg-[#F4F4F0]/95 sm:p-5">
            <BracketCorners />
            <span className="block text-[8px] font-bold uppercase tracking-[0.2em] text-[#0891B2] sm:text-[9px] sm:tracking-[0.22em]">
              CLUB STATS
            </span>

            <div className="mt-2 grid grid-cols-3 gap-1.5 border-t border-[#1F241B]/10 pt-2.5 sm:mt-3 sm:gap-2 sm:pt-3">
              <div>
                <span className="block text-[7px] font-semibold uppercase tracking-[0.12em] text-[#1F241B]/55 sm:text-[8px] sm:tracking-[0.16em]">
                  COACHES
                </span>
                <span className="mt-0.5 block font-display text-lg leading-none text-[#141712] sm:mt-1 sm:text-2xl">
                  03
                </span>
              </div>
              <div>
                <span className="block text-[7px] font-semibold uppercase tracking-[0.12em] text-[#1F241B]/55 sm:text-[8px] sm:tracking-[0.16em]">
                  PROGRAMS
                </span>
                <span className="mt-0.5 block font-display text-lg leading-none text-[#141712] sm:mt-1 sm:text-2xl">
                  04
                </span>
              </div>
              <div>
                <span className="block text-[7px] font-semibold uppercase tracking-[0.12em] text-[#1F241B]/55 sm:text-[8px] sm:tracking-[0.16em]">
                  MEMBERS
                </span>
                <span className="mt-0.5 block font-display text-lg leading-none text-[#141712] sm:mt-1 sm:text-2xl">
                  50K
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3) FOOTER ROW */}
      <footer
        className={`relative z-30 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 border-t border-[#1F241B]/10 px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#1F241B]/65 sm:px-8 sm:py-3.5 sm:text-[10px] sm:tracking-[0.2em] lg:px-12 ${smoothIn} delay-300 ${
          veilLifted ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D4A373]" />
          <span className="hidden sm:inline">01 // TRAIN SMARTER. LIVE STRONGER.</span>
          <span className="sm:hidden">TOUCH &amp; DRAG TO REVEAL</span>
        </div>

        <div className="hidden items-center gap-2 text-[#1F241B]/55 md:flex">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#0891B2]" />
          <span>MOVE CURSOR TO REVEAL FEMALE ATHLETE</span>
        </div>

        <a
          href="#showcase"
          className="inline-flex items-center gap-1.5 text-[#1F241B] transition-colors hover:text-[#0891B2]"
        >
          <span>SCROLL FLOOR</span>
          <ArrowDown className="h-3 w-3" />
        </a>
      </footer>
    </section>
  );
}
