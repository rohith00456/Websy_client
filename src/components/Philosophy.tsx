"use client";

import { useRef } from "react";
import ChequeredDissolve from "@/components/ChequeredDissolve";
import ContourBackdrop from "@/components/ContourBackdrop";
import SpringText from "@/components/SpringText";
import ChamferButton from "@/components/ChamferButton";
import { SPRINGS, useInViewGate } from "@/lib/motion";

export default function Philosophy() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInViewGate(sectionRef, { threshold: 0.2, once: false });

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-[#FAEDCD] py-20 sm:py-28 lg:py-32"
    >
      {/* Animated marching-squares contour backdrop in soft olive ink */}
      <ContourBackdrop
        lineColor="rgba(31, 36, 27, 0.065)"
        lineWidth={1.1}
        levels={3}
        speed={0.42}
        scale={3.0}
      />

      {/* Chequered dissolve seam from #E9EDC9 sage into #FAEDCD sand */}
      <ChequeredDissolve
        surfaceColor="#E9EDC9"
        accentColor="#D4A373"
        className="z-20"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Wide Motion Image */}
          <div className="relative lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#1F241B]/10 bg-[#1F241B] shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/philosophy-motion.jpg"
                alt="Athlete performing dynamic battle rope conditioning"
                className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#1F241B]/55 via-transparent to-[#D4A373]/25"
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] uppercase tracking-[0.26em] text-[#1F241B]/60">
              <span>FITNESS PHILOSOPHY</span>
              <span className="font-semibold text-[#9C6B3B]">
                MIND • STRENGTH • DISCIPLINE
              </span>
            </div>
          </div>

          {/* Right Split Typography */}
          <div className="flex flex-col items-start lg:col-span-5">
            <span className="mb-4 inline-block border border-[#CCD5AE] bg-[#E9EDC9] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.3em] text-[#1F241B]">
              THE WELFIT CODE
            </span>

            <h2 className="font-display text-5xl uppercase leading-[0.94] tracking-tight text-[#1F241B] sm:text-6xl">
              <SpringText
                text="DISCOVER YOUR"
                by="word"
                stagger={100}
                delay={0}
                config={SPRINGS.REVEAL}
                active={inView}
                mode="forward"
                as="span"
              />
              <SpringText
                text="POWER IN MOTION."
                by="word"
                stagger={100}
                delay={200}
                config={SPRINGS.REVEAL}
                active={inView}
                mode="forward"
                as="span"
                className="text-[#9C6B3B]"
              />
            </h2>

            <SpringText
              text="Build your body and mind. Develop strength, discipline and confidence through consistent training."
              by="word"
              stagger={28}
              delay={340}
              config={SPRINGS.COPY_FAST}
              active={inView}
              mode="forward"
              gapEm={0.22}
              as="p"
              className="mt-6 text-base leading-relaxed text-[#1F241B]/75 sm:text-lg"
            />

            <div className="mt-8 flex items-center gap-6">
              <ChamferButton href="#programs" accent="bronze">
                EXPLORE WELFIT
              </ChamferButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
