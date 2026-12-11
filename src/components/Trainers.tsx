"use client";

import { useRef, useState } from "react";
import { TRAINER_SLOTS } from "@/data/siteContent";
import SpringText from "@/components/SpringText";
import { SPRINGS, useInViewGate } from "@/lib/motion";

export default function Trainers() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const inView = useInViewGate(sectionRef, { threshold: 0.15, once: false });

  return (
    <section
      id="trainers"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#1F241B]/10 bg-[#FAEDCD] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Editorial Header */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-[#1F241B]/12 pb-10 md:flex-row md:items-end">
          <div>
            <span className="mb-3 block text-[11px] font-bold uppercase tracking-[0.32em] text-[#9C6B3B]">
              COACHING ROSTER
            </span>
            <h2 className="font-display text-5xl uppercase leading-[0.92] tracking-tight text-[#1F241B] sm:text-6xl lg:text-7xl">
              <SpringText
                text="TRAIN WITH"
                by="word"
                stagger={100}
                delay={0}
                config={SPRINGS.REVEAL}
                active={inView}
                mode="forward"
                as="span"
              />
              <SpringText
                text="THE BEST."
                by="word"
                stagger={100}
                delay={180}
                config={SPRINGS.REVEAL}
                active={inView}
                mode="forward"
                as="span"
                className="text-[#9C6B3B]"
              />
            </h2>
          </div>

          <p className="max-w-xs text-xs uppercase leading-relaxed tracking-[0.2em] text-[#1F241B]/60">
            Dedicated strength, hypertrophy, and conditioning specialists.
          </p>
        </div>

        {/* Large Portrait Showcase */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {TRAINER_SLOTS.map((trainer, index) => {
            const isDimmed = hoveredId !== null && hoveredId !== trainer.id;
            return (
              <article
                key={trainer.id}
                onMouseEnter={() => setHoveredId(trainer.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`group relative flex flex-col border border-[#1F241B]/12 bg-[#FEFAE0] shadow-sm transition-opacity duration-300 ${
                  index === 1 ? "md:translate-y-8" : ""
                } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                style={{
                  clipPath:
                    "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
                }}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E9EDC9]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={trainer.image}
                    alt={trainer.namePlaceholder}
                    className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F241B]/55 via-transparent to-transparent"
                  />

                  <div className="absolute left-5 top-5 border border-[#FEFAE0]/35 bg-[#FEFAE0]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#1F241B] backdrop-blur-sm">
                    {trainer.slotCode}
                  </div>
                </div>

                <div className="border-t border-[#1F241B]/10 p-6 sm:p-7">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-sans text-xl font-semibold uppercase tracking-[0.08em] text-[#1F241B]">
                      {trainer.namePlaceholder}
                    </h3>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9C6B3B]">
                      {trainer.experiencePlaceholder}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4A373]">
                    {trainer.specializationPlaceholder}
                  </p>

                  <p className="mt-3 text-sm font-normal leading-relaxed text-[#1F241B]/70">
                    {trainer.bioPlaceholder}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
