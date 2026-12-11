"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface ReviewCard {
  id: string;
  pillarNumber: string;
  pillarLine1: string;
  pillarLine2: string;
  quote: string;
  author: string;
  meta: string;
  cardBg: string;
  textColor: string;
  mutedColor: string;
  dividerColor: string;
  btnBg: string;
  btnText: string;
}

const REVIEWS: ReviewCard[] = [
  {
    id: "review-1",
    pillarNumber: "01",
    pillarLine1: "ELITE",
    pillarLine2: "COACHING",
    quote:
      "\"Every session is structured around real progression. The coaching attention and form feedback completely changed how I train.\"",
    author: "Member 01",
    meta: "Strength & Conditioning • 6 Months",
    cardBg: "#D4A373",
    textColor: "#1F241B",
    mutedColor: "rgba(31,36,27,0.75)",
    dividerColor: "rgba(31,36,27,0.18)",
    btnBg: "#1F241B",
    btnText: "#FEFAE0",
  },
  {
    id: "review-2",
    pillarNumber: "02",
    pillarLine1: "PRO-GRADE",
    pillarLine2: "EQUIPMENT",
    quote:
      "\"Calibrated plates, dedicated turf lanes, and zero compromises on floor space. It feels like training inside a private performance lab.\"",
    author: "Member 02",
    meta: "Hypertrophy Block • 9 Months",
    cardBg: "#CCD5AE",
    textColor: "#1F241B",
    mutedColor: "rgba(31,36,27,0.72)",
    dividerColor: "rgba(31,36,27,0.16)",
    btnBg: "#1F241B",
    btnText: "#FEFAE0",
  },
  {
    id: "review-3",
    pillarNumber: "03",
    pillarLine1: "REAL",
    pillarLine2: "RESULTS",
    quote:
      "\"The atmosphere pushes you to show up even on hard days. My strength numbers and conditioning are the best they have ever been.\"",
    author: "Member 03",
    meta: "Personal Training • 1 Year",
    cardBg: "#FAEDCD",
    textColor: "#1F241B",
    mutedColor: "rgba(31,36,27,0.7)",
    dividerColor: "rgba(31,36,27,0.14)",
    btnBg: "#1F241B",
    btnText: "#FEFAE0",
  },
  {
    id: "review-4",
    pillarNumber: "04",
    pillarLine1: "PURE",
    pillarLine2: "DISCIPLINE",
    quote:
      "\"From early morning turf conditioning to late evening barbell work, the standard at WELFIT GYM never drops.\"",
    author: "Member 04",
    meta: "Athletic Conditioning • 8 Months",
    cardBg: "#E9EDC9",
    textColor: "#1F241B",
    mutedColor: "rgba(31,36,27,0.7)",
    dividerColor: "rgba(31,36,27,0.14)",
    btnBg: "#1F241B",
    btnText: "#FEFAE0",
  },
];

const STACK_OFFSETS = [
  { rotate: -1.8, x: 0, y: 0, scale: 1 },
  { rotate: 3.5, x: 8, y: 10, scale: 0.96 },
  { rotate: -4.2, x: -6, y: 18, scale: 0.92 },
  { rotate: 2.2, x: 5, y: 24, scale: 0.88 },
];

export default function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % REVIEWS.length);
  };

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden border-t border-[#1F241B]/10 bg-[#FEFAE0] py-24 text-[#1F241B] sm:py-32"
    >
      {/* Giant faint background watermark "REVIEWS" */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden"
      >
        <span className="font-display text-[22vw] leading-none tracking-[0.04em] text-[#CCD5AE]/35 lg:text-[18vw]">
          REVIEWS
        </span>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12 lg:gap-8 lg:px-10">
        {/* Left Column */}
        <div className="flex flex-col items-start lg:col-span-4">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-[1px] w-6 bg-[#D4A373]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9C6B3B]">
              TESTIMONIALS
            </span>
          </div>

          <h2 className="font-sans text-5xl font-extrabold uppercase leading-[0.94] tracking-tight text-[#1F241B] sm:text-6xl">
            WHAT
            <br />
            THEY
            <br />
            SAY
          </h2>

          <p className="mt-6 max-w-xs text-sm leading-relaxed text-[#1F241B]/70">
            Athletes and members across the floor are raising their standards
            with WELFIT GYM. Here&apos;s what they say about their journey.
          </p>

          <a
            href="#membership"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#1F241B] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#FEFAE0] transition hover:bg-[#D4A373] hover:text-[#1F241B]"
          >
            <span>JOIN WELFIT</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Center Column: Interactive Stacked Review Card Deck */}
        <div className="flex items-center justify-center px-2 py-6 lg:col-span-4 lg:px-0">
          <div className="relative h-[370px] w-full max-w-[295px] sm:h-[420px] sm:max-w-[330px]">
            {REVIEWS.map((review, index) => {
              const offsetPos =
                (index - activeIndex + REVIEWS.length) % REVIEWS.length;
              const pose = STACK_OFFSETS[offsetPos];
              const isFront = offsetPos === 0;

              return (
                <motion.article
                  key={review.id}
                  onClick={isFront ? handleNext : () => setActiveIndex(index)}
                  animate={{
                    rotate: pose.rotate,
                    x: pose.x,
                    y: pose.y,
                    scale: pose.scale,
                    zIndex: REVIEWS.length - offsetPos,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 240,
                    damping: 24,
                    mass: 0.9,
                  }}
                  style={{
                    backgroundColor: review.cardBg,
                    color: review.textColor,
                  }}
                  className="absolute inset-0 flex cursor-pointer select-none flex-col justify-between rounded-2xl border border-[#1F241B]/10 p-8 shadow-[0_24px_48px_-14px_rgba(31,36,27,0.16)]"
                >
                  <p className="mt-4 text-lg font-medium leading-relaxed sm:text-[1.18rem]">
                    {review.quote}
                  </p>

                  <div>
                    <div
                      className="mb-5 h-[1px] w-full"
                      style={{ backgroundColor: review.dividerColor }}
                    />

                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold tracking-tight">
                          {review.author}
                        </p>
                        <p
                          className="mt-0.5 text-xs"
                          style={{ color: review.mutedColor }}
                        >
                          {review.meta}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNext();
                        }}
                        aria-label="Next review card"
                        style={{
                          backgroundColor: review.btnBg,
                          color: review.btnText,
                        }}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* Right Column: Interactive Numbered Pillars (01 - 04) */}
        <div className="flex flex-col items-start space-y-6 lg:col-span-4 lg:items-end">
          {REVIEWS.map((review, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={review.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`group flex items-start gap-3 text-left transition-all duration-300 lg:text-right ${
                  isActive ? "opacity-100" : "opacity-25 hover:opacity-60"
                }`}
              >
                <span className="pt-1 text-xs font-semibold tracking-widest text-[#9C6B3B]">
                  {review.pillarNumber}
                </span>
                <span className="font-sans text-2xl font-extrabold uppercase leading-[1.05] tracking-tight text-[#1F241B] sm:text-3xl">
                  {review.pillarLine1}
                  <br />
                  {review.pillarLine2}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
