"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { PROGRAMS_DATA, type ProgramItem } from "@/data/siteContent";
import SpringText from "@/components/SpringText";
import { SPRINGS, useInViewGate, useScrollProgress } from "@/lib/motion";

function ProgramBlock({
  program,
  aspectClass,
  accentSand = false,
  dimmed = false,
  onHover,
  onLeave,
  onSelect,
}: {
  program: ProgramItem;
  aspectClass: string;
  accentSand?: boolean;
  dimmed?: boolean;
  onHover: (id: string) => void;
  onLeave: () => void;
  onSelect: (program: ProgramItem) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const inView = useInViewGate(cardRef, {
    rootMargin: "0px 0px -18% 0px",
    once: false,
  });

  return (
    <article
      ref={cardRef}
      onMouseEnter={() => onHover(program.id)}
      onMouseLeave={onLeave}
      className={`group relative overflow-hidden border border-[#1F241B]/12 transition-opacity duration-300 ${
        accentSand ? "bg-[#FAEDCD]" : "bg-[#E9EDC9]"
      } ${dimmed ? "opacity-45" : "opacity-100"}`}
      style={{
        clipPath:
          "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
      }}
    >
      <div className={`relative w-full overflow-hidden ${aspectClass}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={program.image}
          alt={`${program.title} training at WELFIT GYM`}
          className="h-full w-full object-cover object-center transition duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F241B]/90 via-[#1F241B]/40 to-transparent"
        />

        {/* Top index badge */}
        <div className="absolute left-6 top-6 flex items-center gap-3">
          <SpringText
            text={program.index}
            by="letter"
            stagger={28}
            delay={40}
            config={SPRINGS.YEAR}
            active={inView}
            mode="forward"
            gapEm={0}
            className="font-display text-2xl text-[#FEFAE0]"
          />
          <span className="h-[1px] w-6 bg-[#D4A373]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#FAEDCD]">
            {program.tag}
          </span>
        </div>

        {/* Bottom editorial content */}
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          <h3 className="font-display text-3xl uppercase leading-none tracking-tight text-[#FEFAE0] sm:text-4xl">
            {program.title}
          </h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#FAEDCD]/90">
            {program.description}
          </p>

          <button
            type="button"
            onClick={() => onSelect(program)}
            className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#D4A373] transition group-hover:text-[#FEFAE0]"
          >
            <span>Explore</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Programs() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const railThreadRef = useRef<HTMLDivElement | null>(null);
  const railSquareRef = useRef<HTMLDivElement | null>(null);
  const [activeProgram, setActiveProgram] = useState<ProgramItem | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const headerInView = useInViewGate(sectionRef, { threshold: 0.1, once: false });

  useScrollProgress(
    sectionRef,
    "top_center",
    "bottom_center",
    SPRINGS.TRIGGER,
    (p) => {
      if (railThreadRef.current) {
        railThreadRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
      }
      if (railSquareRef.current) {
        railSquareRef.current.style.top = `${(p * 100).toFixed(2)}%`;
        railSquareRef.current.style.transform = `translate(-50%, -50%) rotate(${(p * 1800).toFixed(1)}deg)`;
      }
    }
  );

  const [strength, personal, weightLoss, muscle, functional, cardio] =
    PROGRAMS_DATA;

  return (
    <section
      id="programs"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#FEFAE0] py-24 sm:py-32"
    >
      {/* Vertical Scroll Rail + Rotating Square Marker */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-24 left-4 z-10 hidden w-[1px] bg-[#CCD5AE] xl:left-8 xl:block"
      >
        <div
          ref={railThreadRef}
          className="h-full w-full origin-top bg-[#1F241B]"
          style={{ transform: "scaleY(0)" }}
        />
        <div
          ref={railSquareRef}
          className="absolute left-1/2 top-0 h-3 w-3 border border-[#D4A373] bg-[#FEFAE0]"
          style={{ transform: "translate(-50%, -50%) rotate(0deg)" }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Header */}
        <div className="mb-14 grid grid-cols-1 items-end gap-8 border-b border-[#1F241B]/12 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="mb-3 block text-[11px] font-bold uppercase tracking-[0.32em] text-[#9C6B3B]">
              TRAINING DISCIPLINES
            </span>
            <h2 className="font-display text-5xl uppercase leading-[0.92] tracking-tight text-[#1F241B] sm:text-6xl lg:text-7xl">
              <SpringText
                text="EVERY GOAL NEEDS"
                by="word"
                stagger={95}
                delay={0}
                config={SPRINGS.REVEAL}
                active={headerInView}
                mode="forward"
                as="span"
              />
              <span className="flex flex-wrap gap-x-[0.26em]">
                <SpringText
                  text="THE RIGHT"
                  by="word"
                  stagger={95}
                  delay={180}
                  config={SPRINGS.REVEAL}
                  active={headerInView}
                  mode="forward"
                  as="span"
                  unitClassName="text-stroke-dark"
                />
                <SpringText
                  text="TRAINING."
                  by="word"
                  stagger={95}
                  delay={320}
                  config={SPRINGS.REVEAL}
                  active={headerInView}
                  mode="forward"
                  as="span"
                  className="text-[#9C6B3B]"
                />
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <p className="text-sm leading-relaxed text-[#1F241B]/70">
              Six specialized pathways engineered for measurable strength,
              recomposition, conditioning, and longevity.
            </p>
          </div>
        </div>

        {/* Asymmetrical Editorial Magazine Layout */}
        <div className="space-y-6 lg:space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <ProgramBlock
                program={strength}
                aspectClass="aspect-[4/3] lg:aspect-[16/12]"
                dimmed={hoveredId !== null && hoveredId !== strength.id}
                onHover={setHoveredId}
                onLeave={() => setHoveredId(null)}
                onSelect={setActiveProgram}
              />
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <ProgramBlock
                program={personal}
                aspectClass="aspect-[4/3] lg:aspect-[16/11]"
                accentSand
                dimmed={hoveredId !== null && hoveredId !== personal.id}
                onHover={setHoveredId}
                onLeave={() => setHoveredId(null)}
                onSelect={setActiveProgram}
              />

              <div className="flex items-center justify-between border border-[#CCD5AE] bg-[#E9EDC9] p-6">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.28em] text-[#9C6B3B]">
                    COACHING ARCHITECTURE
                  </span>
                  <p className="mt-1.5 font-condensed text-2xl tracking-[0.06em] text-[#1F241B]">
                    BUILT FOR MEASURABLE PROGRESSION.
                  </p>
                </div>
                <span className="font-display text-4xl text-[#1F241B]/20">06</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
            <div className="lg:col-span-5">
              <ProgramBlock
                program={weightLoss}
                aspectClass="aspect-[4/4.2]"
                dimmed={hoveredId !== null && hoveredId !== weightLoss.id}
                onHover={setHoveredId}
                onLeave={() => setHoveredId(null)}
                onSelect={setActiveProgram}
              />
            </div>

            <div className="lg:col-span-4 lg:pt-12">
              <ProgramBlock
                program={muscle}
                aspectClass="aspect-[4/4.5]"
                dimmed={hoveredId !== null && hoveredId !== muscle.id}
                onHover={setHoveredId}
                onLeave={() => setHoveredId(null)}
                onSelect={setActiveProgram}
              />
            </div>

            <div className="flex flex-col justify-between border border-[#D4A373]/40 bg-[#FAEDCD] p-8 lg:col-span-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#9C6B3B]">
                METHODOLOGY
              </span>
              <div className="my-8">
                <p className="font-display text-4xl uppercase leading-[0.95] text-[#1F241B]">
                  NO GUESSWORK.
                  <br />
                  JUST RESULTS.
                </p>
                <p className="mt-4 text-xs leading-relaxed text-[#1F241B]/75">
                  Every discipline blends progressive overload, recovery pacing,
                  and elite floor equipment.
                </p>
              </div>
              <a
                href="#membership"
                className="inline-flex items-center justify-between border-t border-[#1F241B]/15 pt-4 text-xs font-bold uppercase tracking-[0.22em] text-[#1F241B] transition hover:text-[#9C6B3B]"
              >
                <span>Start Training</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <ProgramBlock
                program={functional}
                aspectClass="aspect-[16/10]"
                dimmed={hoveredId !== null && hoveredId !== functional.id}
                onHover={setHoveredId}
                onLeave={() => setHoveredId(null)}
                onSelect={setActiveProgram}
              />
            </div>

            <div className="lg:col-span-5">
              <ProgramBlock
                program={cardio}
                aspectClass="aspect-[16/10] lg:aspect-[4/3.6]"
                dimmed={hoveredId !== null && hoveredId !== cardio.id}
                onHover={setHoveredId}
                onLeave={() => setHoveredId(null)}
                onSelect={setActiveProgram}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Program Detail Modal */}
      {activeProgram && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="program-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F241B]/70 p-4 backdrop-blur-md"
          onClick={() => setActiveProgram(null)}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden border border-[#CCD5AE] bg-[#FEFAE0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveProgram(null)}
              aria-label="Close program details"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center bg-[#FEFAE0]/90 text-[#1F241B] transition hover:bg-[#D4A373]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="aspect-[16/9] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeProgram.image}
                alt={activeProgram.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-8">
              <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#9C6B3B]">
                {activeProgram.index} — {activeProgram.tag}
              </span>
              <h3
                id="program-modal-title"
                className="mt-2 font-display text-4xl uppercase text-[#1F241B]"
              >
                {activeProgram.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#1F241B]/75">
                {activeProgram.description}
              </p>
              <div className="mt-5 border-t border-[#1F241B]/12 pt-4 text-xs uppercase tracking-[0.2em] text-[#9C6B3B]">
                Focus: {activeProgram.focus}
              </div>

              <div className="mt-6 flex items-center justify-end gap-4">
                <a
                  href="#membership"
                  onClick={() => setActiveProgram(null)}
                  className="inline-flex items-center gap-2 bg-[#D4A373] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.22em] text-[#1F241B] transition hover:bg-[#1F241B] hover:text-[#FEFAE0]"
                >
                  <span>Join This Program</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
