"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ChequeredDissolve from "@/components/ChequeredDissolve";
import HalftoneReticle from "@/components/HalftoneReticle";
import SpringText from "@/components/SpringText";
import { SPRINGS, useInViewGate } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export default function MoveLimits() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const inView = useInViewGate(sectionRef, { threshold: 0.2, once: false });

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (imageRef.current) {
        gsap.fromTo(
          imageRef.current,
          { yPercent: -6 },
          {
            yPercent: 6,
            force3D: true,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden border-t border-[#1F241B]/10 bg-[#E9EDC9] py-24 sm:py-32 lg:py-40"
    >
      {/* Light-mode Halftone Lattice + Cursor Reticle */}
      <HalftoneReticle dotColor="#9BA77B" accentColor="#D4A373" />

      {/* Chequered dissolve seam carrying #FEFAE0 hero ground into #E9EDC9 sage */}
      <ChequeredDissolve
        surfaceColor="#FEFAE0"
        accentColor="#D4A373"
        className="z-20"
      />

      {/* Warm bronze & sand ambient washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-[520px] w-[520px] rounded-full opacity-55 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(212,163,115,0.42) 0%, rgba(250,237,205,0.28) 45%, rgba(233,237,201,0) 75%)",
        }}
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:px-10">
        {/* Left Oversized Editorial Typography + Vertical Scroll Indicator */}
        <div className="relative flex flex-col justify-between lg:col-span-6">
          <div className="mb-8 flex items-center gap-3">
            <span className="h-[2px] w-10 bg-[#D4A373]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.34em] text-[#9C6B3B]">
              EDITORIAL CHAPTER 01
            </span>
          </div>

          <h2 className="font-display text-[20vw] uppercase leading-[0.86] tracking-[-0.02em] text-[#1F241B] sm:text-[14vw] lg:text-[9.2rem] xl:text-[10.5rem]">
            <SpringText
              text="MOVE"
              by="letter"
              stagger={32}
              delay={0}
              config={SPRINGS.REVEAL}
              active={inView}
              mode="forward"
              gapEm={0}
              as="span"
            />
            <SpringText
              text="YOUR"
              by="letter"
              stagger={32}
              delay={140}
              config={SPRINGS.REVEAL}
              active={inView}
              mode="forward"
              gapEm={0}
              as="span"
              unitClassName="text-stroke-dark"
            />
            <SpringText
              text="LIMITS."
              by="letter"
              stagger={32}
              delay={280}
              config={SPRINGS.REVEAL}
              active={inView}
              mode="forward"
              gapEm={0}
              as="span"
              className="text-[#9C6B3B]"
            />
          </h2>

          {/* Vertical scroll indicator */}
          <div className="mt-12 flex items-center gap-5">
            <div className="flex flex-col items-center gap-2">
              <span className="h-14 w-[1px] bg-gradient-to-b from-[#D4A373] via-[#1F241B]/50 to-transparent" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4A373]" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#1F241B]/70">
                SCROLL TO EXPLORE
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#1F241B]/55">
                Iron, discipline, and kinetic precision inside WELFIT GYM.
              </p>
            </div>
          </div>
        </div>

        {/* Right Athlete Lifting Photo */}
        <div className="relative lg:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#1F241B]/10 bg-[#FAEDCD] shadow-xl">
            <div ref={imageRef} className="h-[112%] w-full -translate-y-[6%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/move-limits-dark.jpg"
                alt="Muscular athlete lifting overhead barbell"
                className="h-full w-full object-cover object-center contrast-105"
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(155deg, rgba(212,163,115,0.22) 0%, rgba(31,36,27,0.18) 52%, rgba(31,36,27,0.78) 100%)",
              }}
            />

            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FAEDCD]/80">
                  BARBELL PERFORMANCE
                </span>
                <span className="mt-1 block font-condensed text-2xl tracking-[0.1em] text-[#FEFAE0]">
                  RAW POWER &amp; CONTROL
                </span>
              </div>
              <span className="font-display text-4xl text-[#D4A373]">01</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
