"use client";

import { useRef } from "react";
import ContourBackdrop from "@/components/ContourBackdrop";
import SpringText from "@/components/SpringText";
import ChamferButton from "@/components/ChamferButton";
import { SPRINGS, useInViewGate, useScrollProgress } from "@/lib/motion";

export default function FinalCTA() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgFigureRef = useRef<HTMLImageElement | null>(null);
  const inView = useInViewGate(sectionRef, { threshold: 0.2, once: false });

  useScrollProgress(
    sectionRef,
    "top_bottom",
    "bottom_bottom",
    SPRINGS.TRIGGER,
    (p) => {
      if (bgFigureRef.current) {
        const yShift = (1 - p) * 44;
        bgFigureRef.current.style.transform = `translateY(${yShift.toFixed(1)}px) scale(${(1.04 - p * 0.04).toFixed(4)})`;
      }
    }
  );

  return (
    <section ref={sectionRef} className="relative bg-[#CCD5AE] p-3 sm:p-4">
      {/* Inset warm sand/ivory panel inside 16px sage edge */}
      <div className="relative flex min-h-[76vh] w-full items-center overflow-hidden bg-[#FAEDCD] py-28 sm:py-36">
        <ContourBackdrop
          lineColor="rgba(31, 36, 27, 0.09)"
          lineWidth={1.1}
          levels={3}
          speed={0.45}
          scale={3.4}
        />

        {/* Softly blended arena photography */}
        <div className="absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={bgFigureRef}
            src="/images/cta-arena.jpg"
            alt="Athlete preparing inside WELFIT GYM arena"
            className="h-full w-full object-cover object-center opacity-28 mix-blend-multiply will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(254,250,224,0.96) 0%, rgba(250,237,205,0.86) 52%, rgba(233,237,201,0.55) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[2px] w-10 bg-[#D4A373]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#9C6B3B]">
                FINAL CALL
              </span>
            </div>

            <h2 className="font-display text-6xl uppercase leading-[0.9] tracking-tight text-[#1F241B] sm:text-7xl lg:text-[5.5rem]">
              <SpringText
                text="YOUR NEXT LEVEL"
                by="word"
                stagger={95}
                delay={0}
                config={SPRINGS.REVEAL}
                active={inView}
                mode="forward"
                as="span"
              />
              <SpringText
                text="STARTS NOW."
                by="word"
                stagger={95}
                delay={200}
                config={SPRINGS.REVEAL}
                active={inView}
                mode="forward"
                as="span"
                className="text-[#9C6B3B]"
              />
            </h2>

            <SpringText
              text="Stop waiting. Start training. Become stronger with WELFIT GYM."
              by="word"
              stagger={28}
              delay={340}
              config={SPRINGS.COPY_FAST}
              active={inView}
              mode="forward"
              gapEm={0.22}
              as="p"
              className="mt-6 max-w-lg text-base leading-relaxed text-[#1F241B]/75 sm:text-lg"
            />

            <div className="mt-10 flex flex-wrap items-center gap-5">
              <ChamferButton href="#membership" accent="bronze" size="lg">
                JOIN WELFIT TODAY.
              </ChamferButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
