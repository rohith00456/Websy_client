"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { EQUIPMENT_DATA } from "@/data/siteContent";
import HalftoneReticle from "@/components/HalftoneReticle";
import SpringText from "@/components/SpringText";
import { SPRINGS, useInViewGate } from "@/lib/motion";

export default function Equipment() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inView = useInViewGate(sectionRef, { threshold: 0.15, once: false });
  const current = EQUIPMENT_DATA[selectedIndex];

  return (
    <section
      id="equipment"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#1F241B]/10 bg-[#E9EDC9] py-24 sm:py-32"
    >
      {/* Warm Sage-to-Sand gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(115deg, #E9EDC9 0%, #FEFAE0 45%, #FAEDCD 100%)",
        }}
      />

      {/* Interactive Halftone Dot Lattice & Reticle */}
      <HalftoneReticle dotColor="#A5B285" accentColor="#D4A373" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Product-Editorial Content */}
          <div className="lg:col-span-5">
            <span className="mb-4 inline-block border border-[#CCD5AE] bg-[#FEFAE0] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.3em] text-[#9C6B3B]">
              FACILITIES &amp; HARDWARE
            </span>

            <h2 className="font-display text-5xl uppercase leading-[0.92] tracking-tight text-[#1F241B] sm:text-6xl">
              <SpringText
                text="EQUIPPED FOR"
                by="word"
                stagger={100}
                delay={0}
                config={SPRINGS.REVEAL}
                active={inView}
                mode="forward"
                as="span"
              />
              <SpringText
                text="YOUR NEXT LEVEL."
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

            <p className="mt-5 text-sm leading-relaxed text-[#1F241B]/75 sm:text-base">
              Every zone inside WELFIT GYM is outfitted with competition-grade
              iron, precision biomechanics, and commercial conditioning fleets.
            </p>

            {/* Interactive Equipment Tabs */}
            <div className="mt-8 divide-y divide-[#1F241B]/12 border-y border-[#1F241B]/12">
              {EQUIPMENT_DATA.map((item, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`flex w-full items-center justify-between py-4 text-left transition ${
                      isActive
                        ? "text-[#9C6B3B]"
                        : "text-[#1F241B]/70 hover:text-[#1F241B]"
                    }`}
                  >
                    <span className="flex items-center gap-4">
                      <span className="font-condensed text-lg tracking-wider text-[#1F241B]/35">
                        0{idx + 1}
                      </span>
                      <span className="font-condensed text-2xl tracking-[0.08em]">
                        {item.name}
                      </span>
                    </span>
                    <span
                      className={`h-[2px] transition-all ${
                        isActive ? "w-10 bg-[#D4A373]" : "w-4 bg-[#1F241B]/20"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Large Product-Editorial Photograph + Active Spec Panel */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-[#1F241B]/12 bg-[#FEFAE0] shadow-xl">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={current.image}
                  src={current.image}
                  alt={current.name}
                  className="h-full w-full object-cover object-center transition duration-500"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F241B]/60 via-transparent to-transparent"
                />
              </div>

              <div className="border-t border-[#1F241B]/10 bg-[#FEFAE0] p-6 sm:p-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#9C6B3B]">
                  {current.subtitle}
                </span>
                <h3 className="mt-1 font-display text-3xl uppercase text-[#1F241B]">
                  {current.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#1F241B]/75">
                  {current.details}
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {current.specs.map((spec) => (
                    <li
                      key={spec}
                      className="flex items-center gap-2 text-xs text-[#1F241B]/80"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#D4A373]" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
